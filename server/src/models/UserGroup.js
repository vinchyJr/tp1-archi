/**
 * Modèle de jointure UserGroup
 * Représente l'appartenance d'un utilisateur à un groupe.
 * Permet de stocker un rôle spécifique dans le groupe (ADMIN/MEMBER).
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserGroup = sequelize.define('UserGroup', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  role: {
    type: DataTypes.ENUM('ADMIN', 'MEMBER'),
    defaultValue: 'MEMBER',
  },
}, {
  timestamps: true,
});

module.exports = UserGroup;
