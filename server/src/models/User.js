/**
 * Modèle User (Utilisateur)
 *
 * Représente un utilisateur de l'application.
 * Chaque utilisateur a un rôle (ADMIN ou MEMBER) et appartient à un groupe.
 * - ADMIN (parent) : peut valider/refuser les produits proposés
 * - MEMBER (enfant/proche) : peut proposer des produits
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcrypt');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('ADMIN', 'MEMBER', 'SUPEROUF'),
    defaultValue: 'MEMBER',
  },
  // groupId est ajouté automatiquement par l'association belongsTo
}, {
  timestamps: true,
  hooks: {
    // Hasher le mot de passe avant de sauvegarder en base
    beforeCreate: async (user) => {
      user.password = await bcrypt.hash(user.password, 10);
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        user.password = await bcrypt.hash(user.password, 10);
      }
    },
  },
});

/**
 * Vérifie si le mot de passe fourni correspond au hash en base.
 */
User.prototype.checkPassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

/**
 * Retourne l'utilisateur sans le mot de passe (pour les réponses API).
 */
User.prototype.toSafeJSON = function () {
  const { password, ...safe } = this.toJSON();
  return safe;
};

module.exports = User;
