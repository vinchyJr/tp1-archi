/**
 * Service Socket.IO côté client.
 *
 * Gère la connexion temps réel avec le serveur
 * pour recevoir les mises à jour instantanées.
 */
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3001';

let socket = null;

/**
 * Connecte au serveur Socket.IO avec le token JWT.
 */
export function connectSocket(token) {
  if (socket?.connected) return socket;

  socket = io(SOCKET_URL, {
    auth: { token },
  });

  socket.on('connect', () => {
    console.log('Socket.IO connecté');
  });

  socket.on('connect_error', (err) => {
    console.error('Erreur Socket.IO:', err.message);
  });

  return socket;
}

/**
 * Rejoint la room d'un groupe pour recevoir ses mises à jour.
 */
export function joinGroup(groupId) {
  if (socket) {
    socket.emit('join-group', groupId);
  }
}

/**
 * Rejoint la room d'une liste spécifique.
 */
export function joinList(listId) {
  if (socket) {
    socket.emit('join-list', listId);
  }
}

/**
 * Quitte la room d'une liste.
 */
export function leaveList(listId) {
  if (socket) {
    socket.emit('leave-list', listId);
  }
}

/**
 * Déconnecte le socket.
 */
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/**
 * Retourne l'instance socket active.
 */
export function getSocket() {
  return socket;
}
