/**
 * Composant de route protégée.
 * Redirige vers /login si l'utilisateur n'est pas connecté.
 * Peut aussi vérifier le rôle requis.
 */
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  // Attendre que le chargement initial soit terminé
  if (loading) {
    return <div className="loading">Chargement...</div>;
  }

  // Rediriger si non connecté
  if (!user) {
    return <Navigate to="/login" />;
  }

  // Vérifier le rôle si requis
  if (roles) {
    const hasGlobalRole = roles.includes(user.role);
    // Vérifier les rôles au niveau des groupes (si fournis par API)
    const hasGroupAdminRole = user.groups && user.groups.some(g => g.role === 'ADMIN');
    if (!hasGlobalRole && !(roles.includes('ADMIN') && hasGroupAdminRole)) {
      return <Navigate to="/" />;
    }
  }

  return children;
}
