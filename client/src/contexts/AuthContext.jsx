/**
 * Contexte d'authentification React.
 *
 * Fournit à toute l'application :
 * - L'utilisateur connecté (user)
 * - Les fonctions login, register, logout
 * - L'état de chargement
 *
 * Utilise le pattern Context + Provider.
 */
import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { connectSocket, joinGroup, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Au chargement, vérifier si un token existe et récupérer le profil
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authAPI.getMe()
        .then((res) => {
          setUser(res.data);
          // Connecter Socket.IO et rejoindre les groupes
          connectSocket(token);
          if (res.data.groups && res.data.groups.length) {
            res.data.groups.forEach(g => joinGroup(g.id));
          }
        })
        .catch(() => {
          localStorage.removeItem('token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  /**
   * Inscription : crée un compte et connecte l'utilisateur.
   */
  const register = async (data) => {
    const res = await authAPI.register(data);
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    connectSocket(res.data.token);
    if (res.data.user.groups && res.data.user.groups.length) {
      res.data.user.groups.forEach(g => joinGroup(g.id));
    }
    return res.data;
  };

  /**
   * Connexion avec email et mot de passe.
   */
  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    connectSocket(res.data.token);
    if (res.data.user.groups && res.data.user.groups.length) {
      res.data.user.groups.forEach(g => joinGroup(g.id));
    }
    return res.data;
  };

  /**
   * Déconnexion : supprime le token et réinitialise l'état.
   */
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    disconnectSocket();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook pour accéder au contexte d'authentification.
 * Usage : const { user, login, logout } = useAuth();
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
}
