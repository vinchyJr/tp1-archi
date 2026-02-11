/**
 * Middleware d'authentification JWT.
 *
 * Vérifie que chaque requête protégée contient un token JWT valide.
 * Le token est envoyé dans le header Authorization : "Bearer <token>"
 */
const jwt = require('jsonwebtoken');
const { User, Group } = require('../models');
require('dotenv').config();

/**
 * Middleware principal : vérifie le token JWT et attache l'utilisateur à req.user
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token manquant' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Récupérer l'utilisateur complet depuis la base, avec ses groupes
    const user = await User.findByPk(decoded.id, {
      include: [{ model: Group, as: 'groups', through: { attributes: ['role'] } }],
    });
    if (!user) {
      return res.status(401).json({ error: 'Utilisateur non trouvé' });
    }

    // Préparer un tableau d'IDs de groupes auxquels l'utilisateur appartient
    req.user = user;
    req.userGroups = (user.groups || []).map(g => g.id);
    // Map groupId -> role (stocké dans la table de jointure)
    req.userMemberships = {};
    (user.groups || []).forEach((g) => {
      if (g.UserGroup && g.UserGroup.role) {
        req.userMemberships[g.id] = g.UserGroup.role;
      } else {
        req.userMemberships[g.id] = 'MEMBER';
      }
    });
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token invalide' });
  }
};

/**
 * Middleware de rôle : vérifie que l'utilisateur a le rôle requis.
 * Utilisation : requireRole('ADMIN') ou requireRole('SUPEROUF')
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Accès refusé : rôle insuffisant' });
    }

    next();
  };
};

/**
 * Middleware : vérifie que l'utilisateur est admin du même groupe.
 * Utilisé pour la validation des produits.
 */
const requireGroupAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Non authentifié' });
  }

  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Seuls les admins peuvent effectuer cette action' });
  }

  next();
};

module.exports = { authenticate, requireRole, requireGroupAdmin };
