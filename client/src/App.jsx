/**
 * Composant racine de l'application SUPER OUF.
 *
 * Routage :
 * - /login, /register → Pages publiques
 * - /group-setup → Créer ou rejoindre un groupe (si pas de groupe)
 * - / → Dashboard (listes de courses)
 * - /list/:id → Détail d'une liste
 * - /admin → Validation des produits (ADMIN)
 * - /group → Ma famille
 * - /history, /suggestions → Historique et suggestions
 * - /superouf → Tableau de bord Super OUF
 */
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import GroupSetupPage from './pages/GroupSetupPage';
import DashboardPage from './pages/DashboardPage';
import ShoppingListPage from './pages/ShoppingListPage';
import AdminPage from './pages/AdminPage';
import GroupPage from './pages/GroupPage';
import HistoryPage from './pages/HistoryPage';
import SuggestionsPage from './pages/SuggestionsPage';
import SuperOufDashboard from './pages/SuperOufDashboard';
import './App.css';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Chargement de SUPER OUF...</div>;
  }

  // Si l'utilisateur est connecté mais n'a pas de groupe,
  // le rediriger vers la page de configuration du groupe
  const needsGroup = user && (!user.groups || user.groups.length === 0) && user.role !== 'SUPEROUF';

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Routes publiques */}
          <Route path="/login" element={
            user ? <Navigate to="/" /> : <LoginPage />
          } />
          <Route path="/register" element={
            user ? <Navigate to="/" /> : <RegisterPage />
          } />

          {/* Page de configuration du groupe */}
          <Route path="/group-setup" element={
            <ProtectedRoute>
              <GroupSetupPage />
            </ProtectedRoute>
          } />

          {/* Routes protégées - redirige vers group-setup si pas de groupe */}
          <Route path="/" element={
            <ProtectedRoute>
              {needsGroup
                ? <Navigate to="/group-setup" />
                : user?.role === 'SUPEROUF'
                  ? <Navigate to="/superouf" />
                  : <GroupPage />
              }
            </ProtectedRoute>
          } />

          <Route path="/lists" element={
            <ProtectedRoute roles={['ADMIN', 'MEMBER']}>
              {needsGroup ? <Navigate to="/group-setup" /> : <DashboardPage />}
            </ProtectedRoute>
          } />

          <Route path="/list/:id" element={
            <ProtectedRoute roles={['ADMIN', 'MEMBER']}>
              {needsGroup ? <Navigate to="/group-setup" /> : <ShoppingListPage />}
            </ProtectedRoute>
          } />

          <Route path="/group" element={
            <ProtectedRoute roles={['ADMIN', 'MEMBER']}>
              {needsGroup ? <Navigate to="/group-setup" /> : <GroupPage />}
            </ProtectedRoute>
          } />

          <Route path="/history" element={
            <ProtectedRoute roles={['ADMIN', 'MEMBER']}>
              {needsGroup ? <Navigate to="/group-setup" /> : <HistoryPage />}
            </ProtectedRoute>
          } />

          <Route path="/suggestions" element={
            <ProtectedRoute roles={['ADMIN', 'MEMBER']}>
              {needsGroup ? <Navigate to="/group-setup" /> : <SuggestionsPage />}
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute roles={['ADMIN']}>
              {needsGroup ? <Navigate to="/group-setup" /> : <AdminPage />}
            </ProtectedRoute>
          } />

          <Route path="/superouf" element={
            <ProtectedRoute roles={['SUPEROUF']}>
              <SuperOufDashboard />
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
