/**
 * Page Dashboard : affiche les listes de courses actives du groupe.
 *
 * Permet de :
 * - Voir toutes les listes actives
 * - Créer une nouvelle liste
 * - Accéder à une liste pour voir ses produits
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function DashboardPage() {
  const [lists, setLists] = useState([]);
  const [newListName, setNewListName] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Charger les listes au montage du composant
  useEffect(() => {
    // Load lists for group specified in query params (if any)
    const params = new URLSearchParams(window.location.search);
    const gid = params.get('groupId');
    loadLists(gid);
  }, []);

  const loadLists = async (groupId) => {
    try {
      const res = await listAPI.getAll(groupId);
      setLists(res.data);
    } catch (err) {
      console.error('Erreur chargement listes:', err);
    } finally {
      setLoading(false);
    }
  };

  // Créer une nouvelle liste
  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;

    try {
      const params = new URLSearchParams(window.location.search);
      const gid = params.get('groupId');
      await listAPI.create({ name: newListName.trim(), groupId: gid });
      setNewListName('');
      loadLists(gid); // Recharger
    } catch (err) {
      console.error('Erreur création liste:', err);
    }
  };

  // Archiver une liste
  const handleArchive = async (listId) => {
    if (!confirm('Archiver cette liste ?')) return;
    try {
      await listAPI.archive(listId);
      loadLists();
    } catch (err) {
      console.error('Erreur archivage:', err);
    }
  };

  // Compter les produits par statut
  const countByStatus = (products, status) =>
    products?.filter((p) => p.status === status).length || 0;

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="page dashboard-page">
      <div className="page-header">
        {/* Invite code box shown above the title */}
        <div className="invite-box mb-4 flex items-center justify-between max-w-3xl">
          {user?.groups && user.groups.length > 0 ? (
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-600">Code d'invitation pour "{user.groups[0].name}" :</div>
              <div className="font-mono font-semibold text-lg">{user.groups[0].inviteCode}</div>
            </div>
          ) : (
            <div className="text-sm text-gray-600">Vous n'appartenez à aucun groupe</div>
          )}
          <div>
            {user?.groups && user.groups.length > 0 && (
              <button
                className="px-3 py-1 bg-gray-200 rounded text-sm"
                onClick={() => navigator.clipboard?.writeText(user.groups[0].inviteCode)}
              >
                Copier
              </button>
            )}
          </div>
        </div>

        <h1>Mes listes de courses</h1>
        <p>Bienvenue {user?.name} !</p>
      </div>

      {/* Formulaire de création de liste */}
      <form onSubmit={handleCreateList} className="create-list-form">
        <input
          type="text"
          value={newListName}
          onChange={(e) => setNewListName(e.target.value)}
          placeholder="Nom de la nouvelle liste..."
          className="input"
        />
        <button type="submit" className="btn btn-primary">
          + Nouvelle liste
        </button>
      </form>

      {/* Liste des listes de courses */}
      {lists.length === 0 ? (
        <div className="empty-state">
          <p>Aucune liste de courses pour le moment.</p>
          <p>Créez-en une pour commencer !</p>
        </div>
      ) : (
        <div className="lists-grid">
          {lists.map((list) => (
            <div key={list.id} className="list-card">
              <Link to={`/list/${list.id}`} className="list-card-link">
                <h3>{list.name}</h3>
                <div className="list-stats">
                  <span className="stat">
                    {countByStatus(list.products, 'PROPOSED')} en attente
                  </span>
                  <span className="stat stat-approved">
                    {countByStatus(list.products, 'APPROVED')} validés
                  </span>
                  <span className="stat stat-purchased">
                    {countByStatus(list.products, 'PURCHASED')} achetés
                  </span>
                </div>
                <span className="list-date">
                  Créée le {new Date(list.createdAt).toLocaleDateString('fr-FR')}
                </span>
              </Link>
              <button
                className="btn btn-small btn-secondary"
                onClick={() => handleArchive(list.id)}
              >
                Archiver
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
