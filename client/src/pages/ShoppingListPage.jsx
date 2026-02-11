/**
 * Page détail d'une liste de courses.
 *
 * Affiche :
 * - La checklist des produits validés (APPROVED)
 * - Les produits en attente (PROPOSED) - visibles par les admins
 * - Les produits refusés (REJECTED) - pour information
 * - Le formulaire d'ajout de produit
 *
 * Utilise Socket.IO pour les mises à jour en temps réel.
 */
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { listAPI, productAPI } from '../services/api';
import { getSocket, joinList, leaveList } from '../services/socket';
import { useAuth } from '../contexts/AuthContext';
import ProductItem from '../components/ProductItem';
import AddProductForm from '../components/AddProductForm';

export default function ShoppingListPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [list, setList] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Charger la liste et les suggestions
  useEffect(() => {
    loadList();
    loadSuggestions();

    // Rejoindre la room Socket.IO de cette liste
    joinList(id);

    // Écouter les mises à jour temps réel
    const socket = getSocket();
    if (socket) {
      socket.on('product-added', () => loadList());
      socket.on('product-updated', () => loadList());
      socket.on('product-deleted', () => loadList());
    }

    // Nettoyage au démontage
    return () => {
      leaveList(id);
      if (socket) {
        socket.off('product-added');
        socket.off('product-updated');
        socket.off('product-deleted');
      }
    };
  }, [id]);

  const loadList = async () => {
    try {
      const res = await listAPI.getOne(id);
      setList(res.data);
    } catch (err) {
      console.error('Erreur chargement liste:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSuggestions = async () => {
    try {
      const res = await productAPI.getSuggestions();
      // Combiner les suggestions d'historique et populaires
      const allSuggestions = [
        ...res.data.fromHistory.map((s) => ({ name: s.name, category: s.category })),
        ...(res.data.popular || []),
      ];
      // Dédupliquer par nom
      const unique = allSuggestions.filter(
        (s, i, arr) => arr.findIndex((x) => x.name === s.name) === i
      );
      setSuggestions(unique.slice(0, 8));
    } catch (err) {
      console.error('Erreur suggestions:', err);
    }
  };

  // Ajouter un produit
  const handleAddProduct = async (productData) => {
    try {
      await productAPI.create({
        ...productData,
        shoppingListId: parseInt(id),
      });
      loadList();
    } catch (err) {
      console.error('Erreur ajout produit:', err);
    }
  };

  // Actions sur les produits
  const handleApprove = async (productId) => {
    try {
      await productAPI.approve(productId);
      loadList();
    } catch (err) {
      console.error('Erreur validation:', err);
    }
  };

  const handleReject = async (productId) => {
    try {
      await productAPI.reject(productId);
      loadList();
    } catch (err) {
      console.error('Erreur refus:', err);
    }
  };

  const handlePurchase = async (productId) => {
    try {
      await productAPI.purchase(productId);
      loadList();
    } catch (err) {
      console.error('Erreur achat:', err);
    }
  };

  const handleUnpurchase = async (productId) => {
    try {
      await productAPI.unpurchase(productId);
      loadList();
    } catch (err) {
      console.error('Erreur décochage:', err);
    }
  };

  const handleDelete = async (productId) => {
    try {
      await productAPI.delete(productId);
      loadList();
    } catch (err) {
      console.error('Erreur suppression:', err);
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;
  if (!list) return <div className="error-message">Liste non trouvée</div>;

  // Grouper les produits par statut
  const products = list.products || [];
  const approved = products.filter((p) => p.status === 'APPROVED');
  const proposed = products.filter((p) => p.status === 'PROPOSED');
  const purchased = products.filter((p) => p.status === 'PURCHASED');
  const rejected = products.filter((p) => p.status === 'REJECTED');

  return (
    <div className="page shopping-list-page">
      <div className="page-header">
        <h1>{list.name}</h1>
        <p>
          {approved.length} à acheter &middot; {purchased.length} achetés &middot; {proposed.length} en attente
        </p>
      </div>

      {/* Formulaire d'ajout */}
      <AddProductForm onAdd={handleAddProduct} suggestions={suggestions} />

      {/* Produits en attente de validation (PROPOSED) */}
      {proposed.length > 0 && (
        <section className="product-section">
          <h2 className="section-title section-proposed">
            En attente de validation ({proposed.length})
          </h2>
          {proposed.map((product) => (
            <ProductItem
              key={product.id}
              product={product}
              onApprove={handleApprove}
              onReject={handleReject}
              onDelete={handleDelete}
            />
          ))}
        </section>
      )}

      {/* Checklist : produits validés (APPROVED) */}
      <section className="product-section">
        <h2 className="section-title section-approved">
          Liste de courses ({approved.length})
        </h2>
        {approved.length === 0 ? (
          <p className="empty-section">Aucun produit validé pour le moment.</p>
        ) : (
          approved.map((product) => (
            <ProductItem
              key={product.id}
              product={product}
              onPurchase={handlePurchase}
              onDelete={handleDelete}
            />
          ))
        )}
      </section>

      {/* Produits achetés (PURCHASED) */}
      {purchased.length > 0 && (
        <section className="product-section">
          <h2 className="section-title section-purchased">
            Déjà achetés ({purchased.length})
          </h2>
          {purchased.map((product) => (
            <ProductItem
              key={product.id}
              product={product}
              onUnpurchase={handleUnpurchase}
              onDelete={handleDelete}
            />
          ))}
        </section>
      )}

      {/* Produits refusés (REJECTED) */}
      {rejected.length > 0 && (
        <section className="product-section">
          <h2 className="section-title section-rejected">
            Refusés ({rejected.length})
          </h2>
          {rejected.map((product) => (
            <ProductItem
              key={product.id}
              product={product}
              onDelete={handleDelete}
            />
          ))}
        </section>
      )}
    </div>
  );
}
