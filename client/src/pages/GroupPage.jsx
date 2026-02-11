/**
 * Page du groupe.
 *
 * Affiche les membres, le code d'invitation, et permet aux admins
 * de changer les rôles des membres.
 */
import { useState, useEffect } from 'react';
import { groupAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

/**
 * Retourne le label de rôle selon le type de groupe.
 * - FAMILLE : Parent / Enfant
 * - AUTRE : Admin / Invité
 */
function getRoleLabel(role, groupType) {
  if (role === 'ADMIN') {
    return groupType === 'FAMILLE' ? 'Parent' : 'Admin';
  }
  return groupType === 'FAMILLE' ? 'Enfant' : 'Invité';
}

export default function GroupPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const res = await groupAPI.getMine();
      setGroups(res.data || []);
    } catch (err) {
      console.error('Erreur chargement groupes:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyInviteCode = (code) => {
    if (code) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNewInvite = async (groupId) => {
    try {
      const res = await groupAPI.generateInvite({ groupId });
      // refresh groups
      loadGroups();
    } catch (err) {
      console.error('Erreur génération code:', err);
    }
  };

  /**
   * Change le rôle d'un membre (ADMIN <-> MEMBER).
   */
  const handleChangeRole = async (memberId, currentRole) => {
    const newRole = currentRole === 'ADMIN' ? 'MEMBER' : 'ADMIN';
    const adminLabel = group.type === 'FAMILLE' ? 'Parent' : 'Admin';
    const memberLabel = group.type === 'FAMILLE' ? 'Enfant' : 'Invité';
    const newLabel = newRole === 'ADMIN' ? adminLabel : memberLabel;

    if (!confirm(`Changer le rôle en "${newLabel}" ?`)) return;

    try {
      await groupAPI.changeRole(memberId, newRole);
      loadGroup();
    } catch (err) {
      console.error('Erreur changement rôle:', err);
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="page group-page">
      <div className="page-header">
        <h1>Groupe</h1>
        <p>Vos groupes</p>
      </div>

      <section className="groups-list max-w-3xl">
        {groups.length === 0 ? (
          <div>Aucun groupe pour le moment.</div>
        ) : (
          groups.map((g) => (
            <div key={g.id} className="group-card flex items-center justify-between p-3 bg-white rounded shadow mb-3">
              <div>
                <div className="font-semibold">{g.name}</div>
                <div className="text-sm text-gray-600">{g.members?.length || 0} membre(s) · {g.type === 'FAMILLE' ? 'famille' : 'autre'}</div>
                <div className="text-sm mt-1">Code : <span className="font-mono">{g.inviteCode}</span></div>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1 bg-gray-200 rounded" onClick={() => copyInviteCode(g.inviteCode)}>
                  {copied ? 'Copié' : 'Copier'}
                </button>
                <button
                  className="px-3 py-1 bg-blue-600 text-white rounded"
                  onClick={() => { window.location.href = `/lists?groupId=${g.id}`; }}
                >
                  Voir listes
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
