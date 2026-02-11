/**
 * Modèle Group (Groupe / Famille)
 *
 * Représente une famille ou un groupe de personnes partageant
 * des listes de courses. Un groupe contient plusieurs utilisateurs
 * et plusieurs listes de courses.
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Group = sequelize.define('Group', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  // Type de groupe : FAMILLE ou AUTRE
  // Détermine les labels de rôles (parent/enfant vs admin/invité)
  type: {
    type: DataTypes.ENUM('FAMILLE', 'AUTRE'),
    defaultValue: 'FAMILLE',
  },
  // Code d'invitation pour rejoindre le groupe
  inviteCode: {
    type: DataTypes.STRING,
    unique: true,
  },
}, {
  timestamps: true,
});

module.exports = Group;
