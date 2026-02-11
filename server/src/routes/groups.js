/**
 * Routes de gestion des groupes (familles / autres).
 *
 * POST /api/groups/create       - Créer un nouveau groupe
 * POST /api/groups/join          - Rejoindre un groupe via code d'invitation
 * GET  /api/groups/mine          - Obtenir mon groupe
 * GET  /api/groups/members       - Lister les membres
 * POST /api/groups/invite        - Générer un nouveau code d'invitation
 * PUT  /api/groups/name          - Renommer le groupe
 * PUT  /api/groups/members/:id/role - Changer le rôle d'un membre (ADMIN)
 */
const express = require('express');
const { Group, User, UserGroup } = require('../models');
const { authenticate } = require('../middleware/auth');
const crypto = require('crypto');

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

/**
 * POST /api/groups/create
 * Crée un nouveau groupe. Le créateur devient ADMIN.
 * type : 'FAMILLE' ou 'AUTRE'
 */
router.post('/create', async (req, res) => {
  try {
    const { name, type } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Le nom du groupe est requis' });
    }

    const inviteCode = crypto.randomBytes(4).toString('hex');
    const group = await Group.create({
      name,
      type: type === 'AUTRE' ? 'AUTRE' : 'FAMILLE',
      inviteCode,
    });

    // Associer le créateur comme ADMIN dans la table de jointure
    await UserGroup.create({ userId: req.user.id, groupId: group.id, role: 'ADMIN' });

    const fullGroup = await Group.findByPk(group.id, {
      include: [{
        model: User,
        as: 'members',
        attributes: ['id', 'name', 'email', 'role'],
      }],
    });

    res.status(201).json(fullGroup);
  } catch (error) {
    console.error('Erreur création groupe:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * POST /api/groups/join
 * Rejoint un groupe existant via code d'invitation.
 * - Groupe FAMILLE → le nouveau membre est MEMBER (enfant)
 * - Groupe AUTRE → le nouveau membre est MEMBER (invité)
 */
router.post('/join', async (req, res) => {
  try {
    const { inviteCode } = req.body;

    if (!inviteCode) {
      return res.status(400).json({ error: 'Le code d\'invitation est requis' });
    }

    const group = await Group.findOne({ where: { inviteCode } });
    if (!group) {
      return res.status(400).json({ error: 'Code d\'invitation invalide' });
    }
    // Ne pas ré-ajouter si déjà membre
    const existing = await UserGroup.findOne({ where: { userId: req.user.id, groupId: group.id } });
    if (!existing) {
      await UserGroup.create({ userId: req.user.id, groupId: group.id, role: 'MEMBER' });
    }

    const fullGroup = await Group.findByPk(group.id, {
      include: [{
        model: User,
        as: 'members',
        attributes: ['id', 'name', 'email', 'role'],
      }],
    });

    res.json(fullGroup);
  } catch (error) {
    console.error('Erreur rejoindre groupe:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * GET /api/groups/mine
 * Retourne le groupe de l'utilisateur connecté.
 */
router.get('/mine', async (req, res) => {
  try {
    // Retourner tous les groupes de l'utilisateur
    const groups = await Group.findAll({ where: { id: req.userGroups }, include: [{ model: User, as: 'members', attributes: ['id', 'name', 'email', 'role'] }] });
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * GET /api/groups/members
 * Retourne les membres d'un groupe. Paramètre optionnel `groupId` (query).
 */
router.get('/members', async (req, res) => {
  try {
    const groupId = parseInt(req.query.groupId, 10) || req.userGroups[0];
    if (!groupId) return res.json([]);

    const group = await Group.findByPk(groupId, {
      include: [{ model: User, as: 'members', attributes: ['id', 'name', 'email', 'role'] }],
    });

    if (!group) return res.status(404).json({ error: 'Groupe non trouvé' });

    res.json(group.members || []);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * POST /api/groups/invite
 * Génère un nouveau code d'invitation (ADMIN uniquement).
 */
router.post('/invite', async (req, res) => {
  try {
    const groupId = req.body.groupId || req.query.groupId || req.userGroups[0];
    if (!groupId) return res.status(400).json({ error: 'groupId requis' });

    // Vérifier que l'utilisateur est admin du groupe (via jointure)
    const membership = await UserGroup.findOne({ where: { userId: req.user.id, groupId } });
    if (!membership || membership.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Seuls les admins peuvent générer un code d\'invitation' });
    }

    const group = await Group.findByPk(groupId);
    group.inviteCode = crypto.randomBytes(4).toString('hex');
    await group.save();

    res.json({ inviteCode: group.inviteCode });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * PUT /api/groups/name
 * Renomme le groupe (ADMIN uniquement).
 */
router.put('/name', async (req, res) => {
  try {
    const { name, groupId } = req.body;
    const gid = groupId || req.userGroups[0];
    if (!name || !gid) {
      return res.status(400).json({ error: 'Le nom et groupId sont requis' });
    }

    const membership = await UserGroup.findOne({ where: { userId: req.user.id, groupId: gid } });
    if (!membership || membership.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Seuls les admins peuvent renommer le groupe' });
    }

    const group = await Group.findByPk(gid);
    group.name = name;
    await group.save();

    res.json(group);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * PUT /api/groups/members/:id/role
 * Change le rôle d'un membre (ADMIN uniquement).
 * Permet à un parent/admin de promouvoir ou rétrograder un membre.
 */
router.put('/members/:id/role', async (req, res) => {
  try {
    const { role, groupId } = req.body;
    const memberId = parseInt(req.params.id, 10);
    const gid = groupId || req.userGroups[0];

    if (!['ADMIN', 'MEMBER'].includes(role)) {
      return res.status(400).json({ error: 'Rôle invalide (ADMIN ou MEMBER)' });
    }

    // On ne peut pas changer son propre rôle
    if (memberId === req.user.id) {
      return res.status(400).json({ error: 'Vous ne pouvez pas changer votre propre rôle' });
    }

    // Vérifier que le demandeur est admin du groupe
    const requesterMembership = await UserGroup.findOne({ where: { userId: req.user.id, groupId: gid } });
    if (!requesterMembership || requesterMembership.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Seuls les admins peuvent changer les rôles des membres' });
    }

    // Mettre à jour la relation dans UserGroup
    const memberMembership = await UserGroup.findOne({ where: { userId: memberId, groupId: gid } });
    if (!memberMembership) {
      return res.status(404).json({ error: 'Membre non trouvé dans votre groupe' });
    }

    memberMembership.role = role;
    await memberMembership.save();

    const member = await User.findByPk(memberId, { attributes: ['id', 'name', 'email', 'role'] });
    res.json({ id: member.id, name: member.name, email: member.email, role });
  } catch (error) {
    console.error('Erreur changement rôle:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
