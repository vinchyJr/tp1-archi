/**
 * Page d'administration (ADMIN uniquement).
 *
 * Affiche tous les produits en attente de validation (PROPOSED)
 * de toutes les listes du groupe.
 * L'admin peut valider ou refuser chaque produit.
 */
import { useState, useEffect } from 'react';
import { listAPI, productAPI } from '../services/api';
import ProductItem from '../components/ProductItem';

export default function AdminPage() {
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLists();
  }, []);

  const loadLists = async () => {
    try {
      const res = await listAPI.getAll();
      setLists(res.data);
    } catch (err) {
      console.error('Erreur chargement:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (productId) => {
    try {
      await productAPI.approve(productId);
      loadLists();
    } catch (err) {
      console.error('Erreur validation:', err);
    }
  };

  const handleReject = async (productId) => {
    try {
      await productAPI.reject(productId);
      loadLists();
    } catch (err) {
      console.error('Erreur refus:', err);
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;

  // Récupérer tous les produits en attente de validation
  const pendingProducts = lists.flatMap((list) =>
    (list.products || [])
      .filter((p) => p.status === 'PROPOSED')
      .map((p) => ({ ...p, listName: list.name }))
  );

  return (
    <div className="page admin-page">
      <div className="page-header">
        <h1>Validation des produits</h1>
        <p>
          {pendingProducts.length} produit{pendingProducts.length > 1 ? 's' : ''} en attente de validation
        </p>
      </div>

      {pendingProducts.length === 0 ? (
        <div className="empty-state">
          <p>Aucun produit en attente de validation.</p>
          <p>Tout est à jour !</p>
        </div>
      ) : (
        <div className="admin-products">
          {pendingProducts.map((product) => (
            <div key={product.id} className="admin-product-wrapper">
              <span className="admin-list-name">
                Liste : {product.listName}
              </span>
              <ProductItem
                product={product}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
