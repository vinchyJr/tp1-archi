/**
 * Routes d'authentification : inscription et connexion.
 *
 * POST /api/auth/register - Créer un compte
 * POST /api/auth/login    - Se connecter
 * GET  /api/auth/me       - Obtenir le profil courant
 */
const express = require('express');
const jwt = require('jsonwebtoken');
const { User, Group } = require('../models');
const { authenticate } = require('../middleware/auth');
const crypto = require('crypto');

const router = express.Router();

/**
 * POST /api/auth/register
 * Crée un nouvel utilisateur.
 * Si un inviteCode est fourni, rejoint le groupe correspondant.
 * Sinon, crée un nouveau groupe (l'utilisateur devient ADMIN).
 */
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validation des champs obligatoires
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Tous les champs sont obligatoires (email, password, name)' });
    }

    // Vérifier que l'email n'est pas déjà utilisé
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Cet email est déjà utilisé' });
    }

    // L'inscription crée uniquement le compte, sans groupe.
    // L'utilisateur devra ensuite créer ou rejoindre un groupe.
    const user = await User.create({
      email,
      password,
      name,
      role: 'MEMBER',
    });

    // Générer le token JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    console.error('Erreur inscription:', error);
    res.status(500).json({ error: 'Erreur lors de l\'inscription' });
  }
});

/**
 * POST /api/auth/login
 * Connecte un utilisateur existant.
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const validPassword = await user.checkPassword(password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json({ error: 'Erreur lors de la connexion' });
  }
});

/**
 * GET /api/auth/me
 * Retourne le profil de l'utilisateur connecté.
 */
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{ model: Group, as: 'groups', through: { attributes: ['role'] } }],
    });

    const safe = user.toSafeJSON();
    safe.groups = (user.groups || []).map(g => ({ id: g.id, name: g.name, type: g.type, inviteCode: g.inviteCode, role: g.UserGroup ? g.UserGroup.role : 'MEMBER' }));

    res.json(safe);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
