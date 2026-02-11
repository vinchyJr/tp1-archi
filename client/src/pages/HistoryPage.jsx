/**
 * Page d'historique des listes archivées.
 *
 * Permet de :
 * - Consulter les anciennes listes
 * - Dupliquer une liste pour la réutiliser
 */
import { useState, useEffect } from 'react';
import { listAPI } from '../services/api';

export default function HistoryPage() {
  const [archivedLists, setArchivedLists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await listAPI.getHistory();
      setArchivedLists(res.data);
    } catch (err) {
      console.error('Erreur chargement historique:', err);
    } finally {
      setLoading(false);
    }
  };

  // Dupliquer une liste archivée pour en créer une nouvelle
  const handleDuplicate = async (listId) => {
    try {
      await listAPI.duplicate(listId);
      alert('Liste dupliquée ! Consultez vos listes actives.');
    } catch (err) {
      console.error('Erreur duplication:', err);
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="page history-page">
      <div className="page-header">
        <h1>Historique des listes</h1>
        <p>{archivedLists.length} liste(s) archivée(s)</p>
      </div>

      {archivedLists.length === 0 ? (
        <div className="empty-state">
          <p>Aucune liste archivée.</p>
          <p>Les listes archivées apparaîtront ici.</p>
        </div>
      ) : (
        <div className="history-list">
          {archivedLists.map((list) => (
            <div key={list.id} className="history-card">
              <div className="history-info">
                <h3>{list.name}</h3>
                <span className="history-date">
                  Archivée le {new Date(list.updatedAt).toLocaleDateString('fr-FR')}
                </span>
                <span className="history-count">
                  {list.products?.length || 0} produit(s)
                </span>
                {/* Liste des produits */}
                <div className="history-products">
                  {list.products?.map((p) => (
                    <span key={p.id} className="history-product-tag">
                      {p.name} x{p.quantity}
                    </span>
                  ))}
                </div>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => handleDuplicate(list.id)}
              >
                Réutiliser
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
