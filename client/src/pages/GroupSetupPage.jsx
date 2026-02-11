/**
 * Page de configuration du groupe.
 *
 * Affichée quand l'utilisateur n'a pas encore de groupe.
 * Deux options :
 * 1. Créer un nouveau groupe (famille ou autre)
 * 2. Rejoindre un groupe existant via code d'invitation
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { groupAPI, authAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { connectSocket, joinGroup } from '../services/socket';

export default function GroupSetupPage() {
  const [mode, setMode] = useState('choose'); // 'choose', 'create', 'join'
  const [groupName, setGroupName] = useState('');
  const [groupType, setGroupType] = useState('FAMILLE');
  const [inviteCode, setInviteCode] = useState('');
  const [createdInviteCode, setCreatedInviteCode] = useState('');
  const [createdGroupId, setCreatedGroupId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  // Recharge le profil utilisateur après avoir rejoint/créé un groupe
  const refreshUser = async () => {
    const res = await authAPI.getMe();
    // Mettre à jour le localStorage et recharger la page
    // pour que le AuthContext reprenne le nouvel état
    const token = localStorage.getItem('token');
    connectSocket(token);
    if (res.data.groups && res.data.groups.length) {
      res.data.groups.forEach(g => joinGroup(g.id));
    }
    window.location.href = '/';
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await groupAPI.create({ name: groupName, type: groupType });
      // Show invite code to the creator
      setCreatedInviteCode(res.data.inviteCode || res.data.inviteCode);
      setCreatedGroupId(res.data.id || res.data.id);
      setMode('created');
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la création du groupe');
      setLoading(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await groupAPI.join(inviteCode);
      await refreshUser();
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la jonction au groupe');
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 500 }}>
        <h1>SUPER OUF</h1>
        <h2>Bienvenue {user?.name} !</h2>
        <p style={{ textAlign: 'center', marginBottom: 24, color: '#95a5a6' }}>
          Pour commencer, créez un groupe ou rejoignez-en un.
        </p>

        {error && <div className="error-message">{error}</div>}

        {/* Choix initial */}
        {mode === 'choose' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button
              className="btn btn-primary btn-full"
              onClick={() => setMode('create')}
            >
              Créer un groupe
            </button>
            <button
              className="btn btn-secondary btn-full"
              onClick={() => setMode('join')}
            >
              Rejoindre un groupe avec un code
            </button>
          </div>
        )}

        {/* Formulaire de création */}
        {mode === 'create' && (
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Nom du groupe</label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Ex: Famille Dupont"
                className="input"
                required
              />
            </div>

            <div className="form-group">
              <label>Type de groupe</label>
              <div className="toggle-group">
                <button
                  type="button"
                  className={`btn ${groupType === 'FAMILLE' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setGroupType('FAMILLE')}
                >
                  Famille
                </button>
                <button
                  type="button"
                  className={`btn ${groupType === 'AUTRE' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setGroupType('AUTRE')}
                >
                  Autre (coloc, amis...)
                </button>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#95a5a6', marginTop: 4 }}>
                {groupType === 'FAMILLE'
                  ? 'Vous serez "Parent" (admin). Les invités rejoindront en tant qu\'"Enfant".'
                  : 'Vous serez "Admin". Les invités rejoindront en tant qu\'"Invité".'
                }
              </p>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Création...' : 'Créer le groupe'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-full"
              style={{ marginTop: 8 }}
              onClick={() => setMode('choose')}
            >
              Retour
            </button>
          </form>
        )}

          {/* Afficher le code d'invitation après création */}
          {mode === 'created' && (
            <div className="created-card" style={{ textAlign: 'center' }}>
              <h3>Groupe créé !</h3>
              <p>Voici le code d'invitation à partager :</p>
              <div className="invite-code" style={{ margin: '12px 0', fontSize: '1.25rem', fontWeight: 600 }}>
                {createdInviteCode}
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    navigator.clipboard?.writeText(createdInviteCode);
                  }}
                >
                  Copier le code
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={async () => {
                    // Refresh user and join rooms then go home
                    await refreshUser();
                  }}
                >
                  Terminé
                </button>
              </div>
            </div>
          )}

        {/* Formulaire pour rejoindre */}
        {mode === 'join' && (
          <form onSubmit={handleJoin}>
            <div className="form-group">
              <label>Code d'invitation</label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Entrez le code fourni par un membre"
                className="input"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Connexion...' : 'Rejoindre le groupe'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-full"
              style={{ marginTop: 8 }}
              onClick={() => setMode('choose')}
            >
              Retour
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
