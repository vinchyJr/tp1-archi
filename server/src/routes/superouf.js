/**
 * Routes pour le rôle Super OUF (enseigne).
 * Permet de consulter les données anonymisées de tous les groupes.
 *
 * GET /api/superouf/trends     - Tendances globales des produits
 * GET /api/superouf/stats      - Statistiques générales
 * GET /api/superouf/categories - Répartition par catégorie
 */
const express = require('express');
const { Product, ShoppingList, User, Group } = require('../models');
const { authenticate, requireRole } = require('../middleware/auth');
const sequelize = require('../config/database');

const router = express.Router();

// Toutes les routes nécessitent le rôle SUPEROUF
router.use(authenticate);
router.use(requireRole('SUPEROUF'));

/**
 * GET /api/superouf/trends
 * Retourne les produits les plus demandés globalement.
 * Données anonymisées : aucun nom d'utilisateur ou de groupe.
 */
router.get('/trends', async (req, res) => {
  try {
    const trends = await Product.findAll({
      attributes: [
        'name',
        'category',
        [sequelize.fn('COUNT', sequelize.col('Product.id')), 'totalDemands'],
        [sequelize.fn('SUM', sequelize.col('quantity')), 'totalQuantity'],
      ],
      group: ['name', 'category'],
      order: [[sequelize.fn('COUNT', sequelize.col('Product.id')), 'DESC']],
      limit: 50,
      raw: true,
    });

    res.json(trends);
  } catch (error) {
    console.error('Erreur tendances:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * GET /api/superouf/stats
 * Retourne des statistiques globales anonymisées.
 */
router.get('/stats', async (req, res) => {
  try {
    const totalGroups = await Group.count();
    const totalUsers = await User.count({ where: { role: { [require('sequelize').Op.ne]: 'SUPEROUF' } } });
    const totalLists = await ShoppingList.count();
    const totalProducts = await Product.count();
    const approvedProducts = await Product.count({ where: { status: 'APPROVED' } });
    const purchasedProducts = await Product.count({ where: { status: 'PURCHASED' } });

    res.json({
      totalGroups,
      totalUsers,
      totalLists,
      totalProducts,
      approvedProducts,
      purchasedProducts,
      approvalRate: totalProducts > 0
        ? Math.round((approvedProducts + purchasedProducts) / totalProducts * 100)
        : 0,
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * GET /api/superouf/categories
 * Répartition des produits par catégorie.
 */
router.get('/categories', async (req, res) => {
  try {
    const categories = await Product.findAll({
      attributes: [
        'category',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['category'],
      order: [[sequelize.fn('COUNT', sequelize.col('id')), 'DESC']],
      raw: true,
    });

    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
