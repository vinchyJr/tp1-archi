/**
 * Page des suggestions de produits.
 *
 * Affiche des suggestions basées sur :
 * - L'historique des produits du groupe
 * - L'âge de l'utilisateur
 *
 * Intègre aussi la géolocalisation des magasins Super OUF (bonus).
 */
import { useState, useEffect } from 'react';
import { productAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

// Positions fictives des magasins Super OUF
const STORES = [
  { name: 'Super OUF Paris Centre', lat: 48.8566, lng: 2.3522 },
  { name: 'Super OUF Lyon', lat: 45.7640, lng: 4.8357 },
  { name: 'Super OUF Marseille', lat: 43.2965, lng: 5.3698 },
  { name: 'Super OUF Bordeaux', lat: 44.8378, lng: -0.5792 },
  { name: 'Super OUF Lille', lat: 50.6292, lng: 3.0573 },
];

export default function SuggestionsPage() {
  const [suggestions, setSuggestions] = useState({ fromHistory: [], popular: [] });
  const [nearestStore, setNearestStore] = useState(null);
  const [geoError, setGeoError] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadSuggestions();
    findNearestStore();
  }, []);

  const loadSuggestions = async () => {
    try {
      const res = await productAPI.getSuggestions();
      setSuggestions(res.data);
    } catch (err) {
      console.error('Erreur suggestions:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Géolocalisation : trouve le magasin Super OUF le plus proche.
   */
  const findNearestStore = () => {
    if (!navigator.geolocation) {
      setGeoError('Géolocalisation non supportée par votre navigateur');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        // Calculer la distance vers chaque magasin
        let nearest = null;
        let minDistance = Infinity;

        STORES.forEach((store) => {
          const distance = getDistance(latitude, longitude, store.lat, store.lng);
          if (distance < minDistance) {
            minDistance = distance;
            nearest = { ...store, distance: Math.round(distance) };
          }
        });

        setNearestStore(nearest);
      },
      () => {
        setGeoError('Impossible d\'obtenir votre position');
      }
    );
  };

  /**
   * Calcule la distance en km entre deux points GPS (formule de Haversine).
   */
  function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Rayon de la Terre en km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  function toRad(deg) {
    return deg * (Math.PI / 180);
  }

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="page suggestions-page">
      <div className="page-header">
        <h1>Suggestions</h1>
        <p>Des idées basées sur votre historique et votre profil</p>
      </div>

      {/* Magasin le plus proche */}
      <section className="store-section">
        <h2>Magasin Super OUF le plus proche</h2>
        {nearestStore ? (
          <div className="store-card">
            <span className="store-name">{nearestStore.name}</span>
            <span className="store-distance">{nearestStore.distance} km</span>
          </div>
        ) : geoError ? (
          <p className="geo-error">{geoError}</p>
        ) : (
          <p>Recherche en cours...</p>
        )}
      </section>

      {/* Suggestions basées sur l'historique */}
      <section className="suggestions-section">
        <h2>Basées sur votre historique</h2>
        {suggestions.fromHistory.length === 0 ? (
          <p>Pas encore assez d'historique. Achetez plus de produits !</p>
        ) : (
          <div className="suggestion-chips">
            {suggestions.fromHistory.map((s, i) => (
              <div key={i} className="suggestion-chip">
                <span className="chip-name">{s.name}</span>
                <span className="chip-category">{s.category}</span>
                <span className="chip-frequency">commandé {s.frequency}x</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Suggestions populaires */}
      <section className="suggestions-section">
        <h2>Produits populaires</h2>
        <div className="suggestion-chips">
          {(suggestions.popular || []).map((s, i) => (
            <div key={i} className="suggestion-chip">
              <span className="chip-name">{s.name}</span>
              <span className="chip-category">{s.category}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
