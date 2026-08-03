import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  if (chargement) return <Layout><p>Chargement...</p></Layout>;
  if (erreur) return <Layout><div className="message-erreur">{erreur}</div></Layout>;
  if (!equipe) return null;

  const idsMembresActuels = new Set((equipe.membres || []).map((m) => m.id_utilisateur));
  const candidatsAjout = membresDisponibles.filter((u) => !idsMembresActuels.has(u.id_utilisateur));

  return (
    <Layout>
      <h1>{equipe.nom_equipe}</h1>
      <p>{equipe.description}</p>
      <p>
        Chef d'équipe : <strong>{equipe.chefEquipe?.prenom} {equipe.chefEquipe?.nom}</strong> (
        {equipe.chefEquipe?.email})
      </p>

      <h2>Membres ({equipe.membres?.length || 0})</h2>
      {erreurAction && <div className="message-erreur">{erreurAction}</div>}

      {equipe.membres?.length ? (
        <table className="tableau-simple">
          <thead>
            <tr>
              <th>Nom</th>
              <th>E-mail</th>
              {estManager && <th></th>}
            </tr>
          </thead>
          <tbody>
            {equipe.membres.map((m) => (
              <tr key={m.id_utilisateur}>
                <td>{m.prenom} {m.nom}</td>
                <td>{m.email}</td>
                {estManager && (
                  <td>
                    <button
                      onClick={() => gererRetraitMembre(m.id_utilisateur)}
                      disabled={actionEnCours}
                    >
                      Retirer
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Aucun membre pour le moment.</p>
      )}

      {estManager && (
        <>
          <h2>Ajouter un membre</h2>
          <form className="formulaire formulaire-ligne" onSubmit={gererAjoutMembre}>
            <select
              value={idMembreSelectionne}
              onChange={(e) => setIdMembreSelectionne(e.target.value)}
              required
            >
              <option value="">-- Choisir un utilisateur --</option>
              {candidatsAjout.map((u) => (
                <option key={u.id_utilisateur} value={u.id_utilisateur}>
                  {u.prenom} {u.nom} ({u.email})
                </option>
              ))}
            </select>
            <button type="submit" disabled={actionEnCours || candidatsAjout.length === 0}>
              Ajouter
            </button>
          </form>
          {candidatsAjout.length === 0 && (
            <p className="note">
              Tous les utilisateurs "membre_equipe" disponibles sont déjà dans cette équipe (ou
              aucun n'existe encore).
            </p>
          )}
        </>
      )}
    </Layout>
  );
}