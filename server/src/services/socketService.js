/**
 * Service Socket.IO pour les mises à jour en temps réel.
 *
 * Permet aux membres d'un même groupe de voir instantanément :
 * - Les nouveaux produits ajoutés
 * - Les changements de statut (validation, achat)
 * - Les modifications de quantité
 *
 * Chaque groupe a sa propre "room" Socket.IO pour isoler les données.
 */
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
require('dotenv').config();

let io;

/**
 * Initialise Socket.IO sur le serveur HTTP.
 */
function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: 'http://localhost:5173', // URL du client Vite
      methods: ['GET', 'POST'],
    },
  });

  // Middleware d'authentification Socket.IO
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Token manquant'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Token invalide'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Utilisateur connecté: ${socket.userId}`);

    // Rejoindre la room du groupe
    socket.on('join-group', (groupId) => {
      socket.join(`group-${groupId}`);
      console.log(`Utilisateur ${socket.userId} a rejoint le groupe ${groupId}`);
    });

    // Rejoindre la room d'une liste spécifique
    socket.on('join-list', (listId) => {
      socket.join(`list-${listId}`);
    });

    // Quitter la room d'une liste
    socket.on('leave-list', (listId) => {
      socket.leave(`list-${listId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Utilisateur déconnecté: ${socket.userId}`);
    });
  });

  return io;
}

/**
 * Émet un événement aux membres d'un groupe.
 */
function emitToGroup(groupId, event, data) {
  if (io) {
    io.to(`group-${groupId}`).emit(event, data);
  }
}

/**
 * Émet un événement aux membres regardant une liste spécifique.
 */
function emitToList(listId, event, data) {
  if (io) {
    io.to(`list-${listId}`).emit(event, data);
  }
}

module.exports = { initSocket, emitToGroup, emitToList };
