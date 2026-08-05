import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/ui/Avatar';

export default function EquipeDetail() {
  const { id } = useParams();
  const { estManager } = useAuth();

  const [equipe, setEquipe] = useState(null);
  const [membresDisponibles, setMembresDisponibles] = useState([]);
  const [idMembreSelectionne, setIdMembreSelectionne] = useState('');
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [erreurAction, setErreurAction] = useState('');
  const [actionEnCours, setActionEnCours] = useState(false);

  function chargerEquipe() {
    return api
      .get(`/equipes/${id}`)
      .then((res) => setEquipe(res.data.equipe))
      .catch(() => setErreur('Impossible de charger cette équipe.'));
  }

  function chargerMembresDisponibles() {
    return api
      .get('/utilisateurs?role=membre_equipe')
      .then((res) => setMembresDisponibles(res.data.utilisateurs));
  }

  useEffect(() => {
    const promesses = [chargerEquipe()];
    if (estManager) promesses.push(chargerMembresDisponibles());
    Promise.all(promesses).finally(() => setChargement(false));
  }, [id, estManager]);

  async function gererAjoutMembre(e) {
    e.preventDefault();
    setErreurAction('');
    setActionEnCours(true);
    try {
      await api.post(`/equipes/${id}/membres`, { id_utilisateur: idMembreSelectionne });
      setIdMembreSelectionne('');
      await chargerEquipe();
    } catch (err) {
      setErreurAction(err.response?.data?.message || "Impossible d'ajouter ce membre.");
    } finally {
      setActionEnCours(false);
    }
  }

  async function gererRetraitMembre(idUtilisateur) {
    setErreurAction('');
    setActionEnCours(true);
    try {
      await api.delete(`/equipes/${id}/membres/${idUtilisateur}`);
      await chargerEquipe();
    } catch (err) {
      setErreurAction(err.response?.data?.message || 'Impossible de retirer ce membre.');
    } finally {
      setActionEnCours(false);
    }
  }

  if (chargement) return <Layout><p className="sous-titre-page">Chargement...</p></Layout>;
  if (erreur) return <Layout><div className="message-erreur">{erreur}</div></Layout>;
  if (!equipe) return null;

  const idsMembresActuels = new Set((equipe.membres || []).map((m) => m.id_utilisateur));
  const candidatsAjout = membresDisponibles.filter((u) => !idsMembresActuels.has(u.id_utilisateur));

  return (
    <Layout>
      <div className="entete-page">
        <h1>{equipe.nom_equipe}</h1>
        <p className="sous-titre-page">{equipe.description}</p>
        <p style={{ marginTop: '8px', fontSize: '0.85rem' }}>
          <strong>Chef d'équipe :</strong> {equipe.chefEquipe?.prenom} {equipe.chefEquipe?.nom} ({equipe.chefEquipe?.email})
        </p>
      </div>

      <h2>Membres ({equipe.membres?.length || 0})</h2>
      {erreurAction && <div className="message-erreur">{erreurAction}</div>}

      {equipe.membres?.length ? (
        <div className="panneau" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="table-dmsi">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Adresse E-mail</th>
                {estManager && <th style={{ width: '80px' }}></th>}
              </tr>
            </thead>
            <tbody>
              {equipe.membres.map((m) => (
                <tr key={m.id_utilisateur}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Avatar prenom={m.prenom} nom={m.nom} size="sm" />
                      <span>{m.prenom} {m.nom}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--texte-attenue)' }}>{m.email}</td>
                  {estManager && (
                    <td style={{ textAlign: 'right' }}>
                      <button
                        onClick={() => gererRetraitMembre(m.id_utilisateur)}
                        disabled={actionEnCours}
                        style={{ background: 'var(--rouge-fond)', color: 'var(--rouge)', padding: '4px 8px', fontSize: '0.75rem' }}
                      >
                        Retirer
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="sous-titre-page">Aucun membre dans cette équipe pour l'instant.</p>
      )}

      {estManager && (
        <div className="panneau" style={{ marginTop: '28px', maxWidth: '480px' }}>
          <h2>Ajouter un membre à l'équipe</h2>
          <form onSubmit={gererAjoutMembre} style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', marginTop: '12px' }}>
            <div style={{ flex: 1 }}>
              <label htmlFor="select_membre" style={{ margin: 0, marginBottom: '4px' }}>Sélectionner un membre</label>
              <select
                id="select_membre"
                value={idMembreSelectionne}
                onChange={(e) => setIdMembreSelectionne(e.target.value)}
                style={{ width: '100%' }}
                required
              >
                <option value="">-- Choisir un utilisateur --</option>
                {candidatsAjout.map((u) => (
                  <option key={u.id_utilisateur} value={u.id_utilisateur}>
                    {u.prenom} {u.nom} ({u.email})
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={actionEnCours || candidatsAjout.length === 0}>
              Ajouter
            </button>
          </form>
        </div>
      )}
    </Layout>
  );
}