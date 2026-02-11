/**
 * Composant ProductItem : affiche un produit dans une liste.
 *
 * Affiche le statut avec un code couleur :
 * - PROPOSED (jaune) : en attente de validation
 * - APPROVED (vert) : validé, peut être acheté
 * - REJECTED (rouge) : refusé par un admin
 * - PURCHASED (gris barré) : déjà acheté
 *
 * Affiche les boutons d'action selon le rôle de l'utilisateur.
 */
import { useAuth } from '../contexts/AuthContext';

// Mapping des statuts vers des labels lisibles
const STATUS_LABELS = {
  PROPOSED: 'En attente',
  APPROVED: 'Validé',
  REJECTED: 'Refusé',
  PURCHASED: 'Acheté',
};

export default function ProductItem({ product, onApprove, onReject, onPurchase, onUnpurchase, onDelete }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  /**
   * Gère le clic sur la checkbox :
   * - Cocher : APPROVED -> PURCHASED
   * - Décocher : PURCHASED -> APPROVED (retour dans la liste active)
   */
  const handleCheckboxChange = () => {
    if (product.status === 'APPROVED') {
      onPurchase?.(product.id);
    } else if (product.status === 'PURCHASED') {
      onUnpurchase?.(product.id);
    }
  };

  return (
    <div className={`product-item status-${product.status.toLowerCase()}`}>
      <div className="product-info">
        {/* Checkbox pour cocher/décocher un produit */}
        {(product.status === 'APPROVED' || product.status === 'PURCHASED') && (
          <input
            type="checkbox"
            checked={product.status === 'PURCHASED'}
            onChange={handleCheckboxChange}
            title={product.status === 'PURCHASED' ? 'Remettre dans la liste' : 'Marquer comme acheté'}
          />
        )}

        <div className="product-details">
          <span className={`product-name ${product.status === 'PURCHASED' ? 'purchased' : ''}`}>
            {product.name}
          </span>
          <span className="product-category">{product.category}</span>
          <span className="product-quantity">x{product.quantity}</span>
        </div>
      </div>

      <div className="product-meta">
        {product.proposer && (
          <span className="product-proposer">
            Proposé par {product.proposer.name}
          </span>
        )}
        <span className={`product-status badge-${product.status.toLowerCase()}`}>
          {STATUS_LABELS[product.status]}
        </span>
      </div>

      <div className="product-actions">
        {/* Boutons de validation pour les admins */}
        {isAdmin && product.status === 'PROPOSED' && (
          <>
            <button
              className="btn btn-approve"
              onClick={() => onApprove?.(product.id)}
              title="Valider ce produit"
            >
              ✓ Valider
            </button>
            <button
              className="btn btn-reject"
              onClick={() => onReject?.(product.id)}
              title="Refuser ce produit"
            >
              ✗ Refuser
            </button>
          </>
        )}

        {/* Bouton supprimer */}
        {(isAdmin || product.proposedBy === user?.id) && product.status !== 'PURCHASED' && (
          <button
            className="btn btn-delete"
            onClick={() => onDelete?.(product.id)}
            title="Supprimer ce produit"
          >
            🗑
          </button>
        )}
      </div>
    </div>
  );
}
