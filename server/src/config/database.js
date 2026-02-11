/**
 * Configuration de la base de données SQLite avec Sequelize.
 * SQLite est utilisé car il ne nécessite aucune installation de serveur :
 * la base est un simple fichier, idéal pour un projet étudiant.
 */
const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

const dbPath = path.resolve(__dirname, '../../', process.env.DB_PATH || './database.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false, // Passer à console.log pour débugger les requêtes SQL
});

module.exports = sequelize;
