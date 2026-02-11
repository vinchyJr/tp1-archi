/**
 * Formulaire d'ajout de produit.
 *
 * Permet de saisir un nom, une catégorie et une quantité.
 * Intègre la commande vocale (Web Speech API).
 */
import { useState } from 'react';

// Catégories prédéfinies pour faciliter la saisie
const CATEGORIES = [
  'Fruits et légumes',
  'Produits laitiers',
  'Boulangerie',
  'Féculents',
  'Boucherie',
  'Poissonnerie',
  'Boissons',
  'Épicerie',
  'Surgelés',
  'Hygiène',
  'Goûter',
  'Petit-déjeuner',
  'Confiserie',
  'Autre',
];

export default function AddProductForm({ onAdd, suggestions }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Autre');
  const [quantity, setQuantity] = useState(1);
  const [isListening, setIsListening] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({ name: name.trim(), category, quantity });
    setName('');
    setQuantity(1);
  };

  /**
   * Commande vocale : utilise l'API Web Speech pour
   * dicter le nom du produit.
   */
  const startVoiceInput = () => {
    // Vérifier que le navigateur supporte la reconnaissance vocale
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Votre navigateur ne supporte pas la commande vocale');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'fr-FR';
    recognition.continuous = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setName(transcript);
    };

    recognition.onerror = () => setIsListening(false);

    recognition.start();
  };

  /**
   * Applique une suggestion (remplit le formulaire).
   */
  const applySuggestion = (suggestion) => {
    setName(suggestion.name);
    if (suggestion.category) {
      setCategory(suggestion.category);
    }
  };

  return (
    <div className="add-product-form">
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nom du produit..."
              className="input"
              required
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input select"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            min="1"
            className="input input-quantity"
          />

          <button type="submit" className="btn btn-primary">
            Ajouter
          </button>
        </div>
      </form>

      {/* Suggestions rapides */}
      {suggestions && suggestions.length > 0 && (
        <div className="suggestions">
          <span className="suggestions-label">Suggestions :</span>
          {suggestions.map((s, i) => (
            <button
              key={i}
              className="btn btn-suggestion"
              onClick={() => applySuggestion(s)}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
