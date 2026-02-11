/**
 * Modèle ShoppingList (Liste de courses)
 *
 * Chaque liste appartient à un groupe.
 * Une liste contient des produits avec différents statuts.
 * Les listes archivées servent à l'historique et aux suggestions.
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ShoppingList = sequelize.define('ShoppingList', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Ma liste de courses',
  },
  // Une liste peut être active ou archivée (historique)
  status: {
    type: DataTypes.ENUM('ACTIVE', 'ARCHIVED'),
    defaultValue: 'ACTIVE',
  },
  // groupId est ajouté automatiquement par l'association
}, {
  timestamps: true,
});

module.exports = ShoppingList;
