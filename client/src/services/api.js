/**
 * Service API : centralise tous les appels HTTP vers le backend.
 *
 * Utilise Axios avec un intercepteur qui ajoute automatiquement
 * le token JWT à chaque requête.
 */
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

// Instance Axios configurée
const api = axios.create({
  baseURL: API_URL,
});

// Intercepteur : ajoute le token JWT à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur : redirige vers /login si le token est expiré
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      // Ne pas rediriger si on est déjà sur la page de login
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// --- Auth ---
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// --- Groupes ---
export const groupAPI = {
  create: (data) => api.post('/groups/create', data),
  join: (inviteCode) => api.post('/groups/join', { inviteCode }),
  getMine: () => api.get('/groups/mine'),
  getMembers: () => api.get('/groups/members'),
  generateInvite: (data) => api.post('/groups/invite', data),
  rename: (name) => api.put('/groups/name', { name }),
  changeRole: (memberId, role) => api.put(`/groups/members/${memberId}/role`, { role }),
};

// --- Listes ---
export const listAPI = {
  getAll: (groupId) => api.get('/lists', { params: groupId ? { groupId } : {} }),
  getHistory: () => api.get('/lists/history'),
  getOne: (id) => api.get(`/lists/${id}`),
  create: (data) => api.post('/lists', data),
  update: (id, data) => api.put(`/lists/${id}`, data),
  archive: (id) => api.post(`/lists/${id}/archive`),
  duplicate: (id) => api.post(`/lists/${id}/duplicate`),
};

// --- Produits ---
export const productAPI = {
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  approve: (id) => api.put(`/products/${id}/approve`),
  reject: (id) => api.put(`/products/${id}/reject`),
  purchase: (id) => api.put(`/products/${id}/purchase`),
  unpurchase: (id) => api.put(`/products/${id}/unpurchase`),
  getSuggestions: () => api.get('/products/suggestions'),
};

// --- Super OUF ---
export const superoufAPI = {
  getTrends: () => api.get('/superouf/trends'),
  getStats: () => api.get('/superouf/stats'),
  getCategories: () => api.get('/superouf/categories'),
};

export default api;
