/**
 * Tableau de bord Super OUF (enseigne).
 *
 * Réservé au rôle SUPEROUF.
 * Affiche les données anonymisées de tous les groupes :
 * - Statistiques globales
 * - Tendances des produits
 * - Répartition par catégorie
 */
import { useState, useEffect } from 'react';
import { superoufAPI } from '../services/api';

export default function SuperOufDashboard() {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, trendsRes, categoriesRes] = await Promise.all([
        superoufAPI.getStats(),
        superoufAPI.getTrends(),
        superoufAPI.getCategories(),
      ]);
      setStats(statsRes.data);
      setTrends(trendsRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      console.error('Erreur chargement données Super OUF:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="page superouf-page">
      <div className="page-header">
        <h1>Tableau de bord Super OUF</h1>
        <p>Vue globale anonymisée de toutes les listes</p>
      </div>

      {/* Statistiques globales */}
      {stats && (
        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-number">{stats.totalGroups}</span>
            <span className="stat-label">Familles</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.totalUsers}</span>
            <span className="stat-label">Utilisateurs</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.totalLists}</span>
            <span className="stat-label">Listes</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.totalProducts}</span>
            <span className="stat-label">Produits</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.approvalRate}%</span>
            <span className="stat-label">Taux d'approbation</span>
          </div>
        </section>
      )}

      {/* Tendances : produits les plus demandés */}
      <section className="trends-section">
        <h2>Produits les plus demandés</h2>
        <table className="trends-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Produit</th>
              <th>Catégorie</th>
              <th>Demandes</th>
              <th>Quantité totale</th>
            </tr>
          </thead>
          <tbody>
            {trends.map((trend, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>{trend.name}</td>
                <td>{trend.category}</td>
                <td>{trend.totalDemands}</td>
                <td>{trend.totalQuantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Répartition par catégorie */}
      <section className="categories-section">
        <h2>Répartition par catégorie</h2>
        <div className="category-bars">
          {categories.map((cat, i) => {
            const maxCount = categories[0]?.count || 1;
            const width = Math.max(5, (cat.count / maxCount) * 100);
            return (
              <div key={i} className="category-bar-row">
                <span className="category-name">{cat.category}</span>
                <div className="category-bar-container">
                  <div
                    className="category-bar"
                    style={{ width: `${width}%` }}
                  />
                </div>
                <span className="category-count">{cat.count}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
