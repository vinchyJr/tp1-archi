/**
 * Routes de gestion des produits.
 *
 * POST   /api/products              - Proposer un produit
 * PUT    /api/products/:id          - Modifier un produit
 * DELETE /api/products/:id          - Supprimer un produit
 * PUT    /api/products/:id/approve  - Valider un produit (ADMIN)
 * PUT    /api/products/:id/reject   - Refuser un produit (ADMIN)
 * PUT    /api/products/:id/purchase - Marquer comme acheté
 * GET    /api/products/suggestions  - Obtenir des suggestions
 */
const express = require('express');
const { Product, ShoppingList, User } = require('../models');
const { authenticate } = require('../middleware/auth');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

const router = express.Router();

router.use(authenticate);

/**
 * POST /api/products
 * Propose un nouveau produit sur une liste.
 * Le produit commence avec le statut PROPOSED.
 * Si l'utilisateur est ADMIN, le produit est directement APPROVED.
 */
router.post('/', async (req, res) => {
  try {
    const { name, category, quantity, shoppingListId } = req.body;

    if (!name || !shoppingListId) {
      return res.status(400).json({ error: 'Le nom et l\'ID de la liste sont requis' });
    }

    // Vérifier que la liste existe
    const list = await ShoppingList.findByPk(shoppingListId);

    if (!list) {
      return res.status(404).json({ error: 'Liste non trouvée' });
    }

    // Vérifier que l'utilisateur appartient au groupe de la liste
    if (!req.userGroups.includes(list.groupId)) {
      return res.status(403).json({ error: 'Accès refusé : vous n\'êtes pas membre de ce groupe' });
    }

    // Les admins peuvent ajouter des produits directement approuvés
    const status = req.user.role === 'ADMIN' ? 'APPROVED' : 'PROPOSED';

    const product = await Product.create({
      name,
      category: category || 'Autre',
      quantity: quantity || 1,
      status,
      proposedBy: req.user.id,
      reviewedBy: req.user.role === 'ADMIN' ? req.user.id : null,
      shoppingListId,
    });

    // Recharger avec le proposer pour la réponse
    const fullProduct = await Product.findByPk(product.id, {
      include: [{ model: User, as: 'proposer', attributes: ['id', 'name'] }],
    });

    res.status(201).json(fullProduct);
  } catch (error) {
    console.error('Erreur ajout produit:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * PUT /api/products/:id
 * Modifie un produit (nom, catégorie, quantité).
 * Seul le proposeur ou un admin peut modifier.
 */
router.put('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{
        model: ShoppingList,
        as: 'shoppingList',
      }],
    });

    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    // Vérifier que l'utilisateur appartient au groupe de la liste
    if (!req.userGroups.includes(product.shoppingList.groupId)) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    // Seul le proposeur ou un admin (global ou dans ce groupe) peut modifier
    const membershipRole = req.userMemberships[product.shoppingList.groupId];
    const isGroupAdmin = membershipRole === 'ADMIN';
    if (product.proposedBy !== req.user.id && req.user.role !== 'ADMIN' && !isGroupAdmin) {
      return res.status(403).json({ error: 'Vous ne pouvez pas modifier ce produit' });
    }

    const { name, category, quantity } = req.body;
    if (name) product.name = name;
    if (category) product.category = category;
    if (quantity) product.quantity = quantity;
    await product.save();

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * DELETE /api/products/:id
 * Supprime un produit.
 */
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: ShoppingList, as: 'shoppingList' }],
    });

    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    if (!req.userGroups.includes(product.shoppingList.groupId)) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const membershipRoleDel = req.userMemberships[product.shoppingList.groupId];
    const isGroupAdminDel = membershipRoleDel === 'ADMIN';

    if (product.proposedBy !== req.user.id && req.user.role !== 'ADMIN' && !isGroupAdminDel) {
      return res.status(403).json({ error: 'Vous ne pouvez pas supprimer ce produit' });
    }

    await product.destroy();
    res.json({ message: 'Produit supprimé' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * PUT /api/products/:id/approve
 * ADMIN uniquement : valide un produit proposé.
 * Le produit passe de PROPOSED à APPROVED.
 */
router.put('/:id/approve', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: ShoppingList, as: 'shoppingList' }],
    });

    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    // Vérifier que le produit est dans un groupe auquel l'utilisateur appartient
    if (!req.userGroups.includes(product.shoppingList.groupId)) {
      return res.status(403).json({ error: 'Ce produit n\'est pas dans votre groupe' });
    }

    // Vérifier que l'utilisateur est admin pour ce groupe ou a un rôle global ADMIN
    const membershipRoleApp = req.userMemberships[product.shoppingList.groupId];
    const isGroupAdminApp = membershipRoleApp === 'ADMIN';
    if (req.user.role !== 'ADMIN' && !isGroupAdminApp) {
      return res.status(403).json({ error: 'Seuls les admins peuvent effectuer cette action' });
    }

    if (product.status !== 'PROPOSED') {
      return res.status(400).json({ error: 'Seuls les produits proposés peuvent être validés' });
    }

    product.status = 'APPROVED';
    product.reviewedBy = req.user.id;
    await product.save();

    const fullProduct = await Product.findByPk(product.id, {
      include: [{ model: User, as: 'proposer', attributes: ['id', 'name'] }],
    });

    res.json(fullProduct);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * PUT /api/products/:id/reject
 * ADMIN uniquement : refuse un produit proposé.
 */
router.put('/:id/reject', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: ShoppingList, as: 'shoppingList' }],
    });

    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    if (!req.userGroups.includes(product.shoppingList.groupId)) {
      return res.status(403).json({ error: 'Ce produit n\'est pas dans votre groupe' });
    }

    const membershipRoleRej = req.userMemberships[product.shoppingList.groupId];
    const isGroupAdminRej = membershipRoleRej === 'ADMIN';
    if (req.user.role !== 'ADMIN' && !isGroupAdminRej) {
      return res.status(403).json({ error: 'Seuls les admins peuvent effectuer cette action' });
    }

    if (product.status !== 'PROPOSED') {
      return res.status(400).json({ error: 'Seuls les produits proposés peuvent être refusés' });
    }

    product.status = 'REJECTED';
    product.reviewedBy = req.user.id;
    await product.save();

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * PUT /api/products/:id/purchase
 * Marque un produit comme acheté.
 * Seuls les produits APPROVED peuvent être achetés.
 */
router.put('/:id/purchase', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: ShoppingList, as: 'shoppingList' }],
    });

    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    if (!req.userGroups.includes(product.shoppingList.groupId)) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    if (product.status !== 'APPROVED') {
      return res.status(400).json({ error: 'Seuls les produits validés peuvent être marqués comme achetés' });
    }

    product.status = 'PURCHASED';
    await product.save();

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * PUT /api/products/:id/unpurchase
 * Décoche un produit acheté : le remet en statut APPROVED.
 */
router.put('/:id/unpurchase', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: ShoppingList, as: 'shoppingList' }],
    });

    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    if (!req.userGroups.includes(product.shoppingList.groupId)) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    if (product.status !== 'PURCHASED') {
      return res.status(400).json({ error: 'Seuls les produits achetés peuvent être décochés' });
    }

    product.status = 'APPROVED';
    await product.save();

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * GET /api/products/suggestions
 * Retourne des suggestions basées sur l'historique du groupe.
 */
router.get('/suggestions', async (req, res) => {
  try {
    // Suggestions basées sur l'historique : produits les plus fréquents du groupe
    const frequentProducts = await Product.findAll({
      attributes: [
        'name',
        'category',
        [sequelize.fn('COUNT', sequelize.col('Product.id')), 'frequency'],
      ],
      include: [{
        model: ShoppingList,
        as: 'shoppingList',
        where: { groupId: { [Op.in]: req.userGroups } },
        attributes: [],
      }],
      where: {
        status: { [Op.in]: ['APPROVED', 'PURCHASED'] },
      },
      group: ['name', 'category'],
      order: [[sequelize.fn('COUNT', sequelize.col('Product.id')), 'DESC']],
      limit: 10,
      raw: true,
    });

    // Suggestions génériques populaires
    const defaultSuggestions = [
      { name: 'Lait', category: 'Produits laitiers' },
      { name: 'Pain', category: 'Boulangerie' },
      { name: 'Pâtes', category: 'Féculents' },
      { name: 'Riz', category: 'Féculents' },
      { name: 'Fruits', category: 'Fruits et légumes' },
      { name: 'Légumes', category: 'Fruits et légumes' },
      { name: 'Oeufs', category: 'Produits laitiers' },
      { name: 'Beurre', category: 'Produits laitiers' },
    ];

    res.json({
      fromHistory: frequentProducts,
      popular: defaultSuggestions,
    });
  } catch (error) {
    console.error('Erreur suggestions:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
