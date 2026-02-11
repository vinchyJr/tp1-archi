/**
 * Routes de gestion des listes de courses.
 *
 * GET    /api/lists          - Lister les listes de mon groupe
 * POST   /api/lists          - Créer une nouvelle liste
 * GET    /api/lists/:id      - Détail d'une liste avec ses produits
 * PUT    /api/lists/:id      - Modifier une liste
 * POST   /api/lists/:id/archive   - Archiver une liste
 * POST   /api/lists/:id/duplicate - Dupliquer une liste (réutilisation historique)
 * GET    /api/lists/history  - Historique des listes archivées
 */
const express = require('express');
const { ShoppingList, Product, User, Group } = require('../models');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

/**
 * GET /api/lists
 * Retourne toutes les listes actives du groupe de l'utilisateur.
 */
router.get('/', async (req, res) => {
  try {
    const groupId = req.query.groupId || req.userGroups[0];
    if (!groupId) return res.json([]);

    const lists = await ShoppingList.findAll({
      where: {
        groupId,
        status: 'ACTIVE',
      },
      include: [{
        model: Product,
        as: 'products',
        include: [{ model: User, as: 'proposer', attributes: ['id', 'name'] }],
      }],
      order: [['createdAt', 'DESC']],
    });

    res.json(lists);
  } catch (error) {
    console.error('Erreur récupération listes:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * GET /api/lists/history
 * Retourne les listes archivées du groupe (historique).
 */
router.get('/history', async (req, res) => {
  try {
    const groupId = req.query.groupId || req.userGroups[0];
    if (!groupId) return res.json([]);

    const lists = await ShoppingList.findAll({
      where: {
        groupId,
        status: 'ARCHIVED',
      },
      include: [{
        model: Product,
        as: 'products',
      }],
      order: [['updatedAt', 'DESC']],
    });

    res.json(lists);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * POST /api/lists
 * Crée une nouvelle liste de courses pour le groupe.
 */
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;

    const groupId = req.body.groupId || req.userGroups[0];
    if (!groupId) return res.status(400).json({ error: 'groupId requis' });

    const list = await ShoppingList.create({
      name: name || 'Ma liste de courses',
      groupId,
    });

    res.status(201).json(list);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * GET /api/lists/:id
 * Retourne une liste avec tous ses produits.
 * Vérifie que la liste appartient au groupe de l'utilisateur.
 */
router.get('/:id', async (req, res) => {
  try {
    const list = await ShoppingList.findByPk(req.params.id, {
      include: [{
        model: Product,
        as: 'products',
        include: [{ model: User, as: 'proposer', attributes: ['id', 'name'] }],
        order: [['createdAt', 'DESC']],
      }],
    });

    if (!list) {
      return res.status(404).json({ error: 'Liste non trouvée' });
    }

    if (!req.userGroups.includes(list.groupId)) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * PUT /api/lists/:id
 * Modifie le nom d'une liste.
 */
router.put('/:id', async (req, res) => {
  try {
    const list = await ShoppingList.findByPk(req.params.id);
    if (!list) return res.status(404).json({ error: 'Liste non trouvée' });
    if (!req.userGroups.includes(list.groupId)) return res.status(404).json({ error: 'Liste non trouvée' });

    if (req.body.name) list.name = req.body.name;
    await list.save();

    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * POST /api/lists/:id/archive
 * Archive une liste (passe en historique).
 */
router.post('/:id/archive', async (req, res) => {
  try {
    const list = await ShoppingList.findByPk(req.params.id);
    if (!list) return res.status(404).json({ error: 'Liste non trouvée' });
    if (!req.userGroups.includes(list.groupId)) return res.status(404).json({ error: 'Liste non trouvée' });

    list.status = 'ARCHIVED';
    await list.save();

    res.json({ message: 'Liste archivée', list });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * POST /api/lists/:id/duplicate
 * Duplique une liste archivée pour créer une nouvelle liste active.
 * Permet de réutiliser une liste passée.
 */
router.post('/:id/duplicate', async (req, res) => {
  try {
    const originalList = await ShoppingList.findByPk(req.params.id, { include: [{ model: Product, as: 'products' }] });

    if (!originalList) {
      return res.status(404).json({ error: 'Liste non trouvée' });
    }

    if (!req.userGroups.includes(originalList.groupId)) return res.status(404).json({ error: 'Liste non trouvée' });

    // Créer la nouvelle liste
    const newList = await ShoppingList.create({
      name: `${originalList.name} (copie)`,
      groupId: originalList.groupId,
    });

    // Copier les produits validés de la liste originale
    const approvedProducts = originalList.products.filter(p =>
      p.status === 'APPROVED' || p.status === 'PURCHASED'
    );

    for (const product of approvedProducts) {
      await Product.create({
        name: product.name,
        category: product.category,
        quantity: product.quantity,
        status: 'PROPOSED', // Repart en proposition
        proposedBy: req.user.id,
        shoppingListId: newList.id,
      });
    }

    // Recharger la liste avec ses produits
    const result = await ShoppingList.findByPk(newList.id, {
      include: [{ model: Product, as: 'products' }],
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
