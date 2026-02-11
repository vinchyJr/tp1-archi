/**
 * Modèle Product (Produit générique)
 *
 * Représente un produit dans une liste de courses.
 * Les produits sont génériques (pas de marque, pas de prix).
 *
 * Cycle de vie d'un produit :
 * 1. Un MEMBER propose un produit → statut PROPOSED
 * 2. Un ADMIN valide → statut APPROVED (visible dans la checklist)
 * 3. Un ADMIN refuse → statut REJECTED
 * 4. Quelqu'un achète le produit → statut PURCHASED
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Autre',
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1,
    },
  },
  // Statut de validation du produit
  status: {
    type: DataTypes.ENUM('PROPOSED', 'APPROVED', 'REJECTED', 'PURCHASED'),
    defaultValue: 'PROPOSED',
  },
  // ID de l'utilisateur qui a proposé le produit
  proposedBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  // ID de l'admin qui a validé/refusé (null si pas encore traité)
  reviewedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  // shoppingListId est ajouté automatiquement par l'association
}, {
  timestamps: true,
});

module.exports = Product;
