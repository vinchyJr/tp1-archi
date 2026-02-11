/**
 * Point d'entrée du serveur SUPER OUF.
 *
 * Ce fichier :
 * 1. Configure Express et les middlewares
 * 2. Monte les routes API
 * 3. Initialise Socket.IO pour le temps réel
 * 4. Synchronise la base de données
 * 5. Démarre le serveur HTTP
 */
const express = require('express');
const cors = require('cors');
const http = require('http');
require('dotenv').config();

// Import des modèles (initialise les associations)
const { sequelize } = require('./models');

// Import des routes
const authRoutes = require('./routes/auth');
const groupRoutes = require('./routes/groups');
const listRoutes = require('./routes/lists');
const productRoutes = require('./routes/products');
const superoufRoutes = require('./routes/superouf');

// Import du service Socket.IO
const { initSocket } = require('./services/socketService');

const app = express();
const server = http.createServer(app);

// --- Middlewares ---
app.use(cors({
  origin: 'http://localhost:5173', // URL du client Vite en développement
  credentials: true,
}));
app.use(express.json());

// --- Routes API ---
app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/products', productRoutes);
app.use('/api/superouf', superoufRoutes);

// Route de santé pour vérifier que le serveur fonctionne
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'SUPER OUF API is running' });
});

// --- Initialisation Socket.IO ---
initSocket(server);

// --- Démarrage ---
const PORT = process.env.PORT || 3001;

async function start() {
  try {
    // Synchroniser la base de données (crée les tables si elles n'existent pas)
await sequelize.sync({ force: true });
      console.log('Base de données synchronisée');

    server.listen(PORT, () => {
      console.log(`\n🛒 SUPER OUF API démarrée sur http://localhost:${PORT}`);
      console.log(`📡 Socket.IO prêt pour les connexions temps réel\n`);
    });
  } catch (error) {
    console.error('Erreur de démarrage:', error);
    process.exit(1);
  }
}

start();
