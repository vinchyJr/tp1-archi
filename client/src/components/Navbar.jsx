/**
 * Barre de navigation principale.
 * Affiche les liens selon le rôle de l'utilisateur.
 */
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="w-full bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="text-xl font-semibold text-gray-900">🛒 SUPER OUF</Link>
          </div>

          <div className="hidden md:flex space-x-4 items-center">
            {user.role !== 'SUPEROUF' && (
              <>
                <Link to="/lists" className="text-gray-700 hover:text-gray-900">Mes listes</Link>
                <Link to="/group" className="text-gray-700 hover:text-gray-900">Ma famille</Link>
                <Link to="/history" className="text-gray-700 hover:text-gray-900">Historique</Link>
                <Link to="/suggestions" className="text-gray-700 hover:text-gray-900">Suggestions</Link>
                {(user.role === 'ADMIN' || (user.groups && user.groups.some(g => g.role === 'ADMIN'))) && (
                  <Link to="/admin" className="text-red-600 hover:underline">Validation</Link>
                )}
              </>
            )}
            {user.role === 'SUPEROUF' && (
              <Link to="/superouf" className="text-gray-700 hover:text-gray-900">Tableau de bord</Link>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <div className="text-sm text-gray-700 hidden sm:block">
              {user.name} ({user.role === 'ADMIN' ? 'Parent' : user.role === 'MEMBER' ? 'Membre' : 'Super OUF'})
            </div>
            <button onClick={handleLogout} className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600">
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
