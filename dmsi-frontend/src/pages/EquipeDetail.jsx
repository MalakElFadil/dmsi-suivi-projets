import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/ui/Avatar';
import PersonneChip from '../components/ui/PersonneChip';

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
  const [recherche, setRecherche] = useState('');
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);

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
      setFormulaireOuvert(false);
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

  const membresFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    const membres = equipe?.membres || [];
    if (!q) return membres;
    return membres.filter((m) => `${m.prenom} ${m.nom}`.toLowerCase().includes(q));
  }, [equipe, recherche]);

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

        {equipe.chefEquipe && (
          <PersonneChip
            role="Chef d'équipe"
            prenom={equipe.chefEquipe.prenom}
            nom={equipe.chefEquipe.nom}
            detail={equipe.chefEquipe.email}
          />
        )}
      </div>

      {erreurAction && <div className="alert-error">{erreurAction}</div>}

      <div className="barre-outils-kanban">
        <div className="recherche-kanban">
          <svg viewBox="0 0 20 20" width="14" height="14" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M18 18l-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Rechercher un membre..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>

        {estManager && (
          <button className="btn" onClick={() => setFormulaireOuvert((v) => !v)}>
            {formulaireOuvert ? 'Fermer' : '+ Ajouter un membre'}
          </button>
        )}
      </div>

      {formulaireOuvert && (
        <form className="panneau" onSubmit={gererAjoutMembre} style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 240 }}>
              <label className="field-label" htmlFor="select_membre">Sélectionner un utilisateur</label>
              <select
                id="select_membre"
                className="field-input"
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
            </div>
            <button className="btn" type="submit" disabled={actionEnCours || candidatsAjout.length === 0}>
              Ajouter
            </button>
          </div>
        </form>
      )}

      <p className="panneau-entete-titre" style={{ marginBottom: 4 }}>
        Membres ({equipe.membres?.length || 0})
      </p>

      {membresFiltres.length ? (
        <div className="grille-sous-projets">
          {membresFiltres.map((m) => (
            <div className="panneau" key={m.id_utilisateur} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar prenom={m.prenom} nom={m.nom} size="md" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: 'var(--texte-titre)' }}>{m.prenom} {m.nom}</div>
                <div className="sous-titre-page" style={{ fontSize: '0.78rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.email}</div>
              </div>
              {estManager && (
                <button
                  className="bouton-fantome"
                  onClick={() => gererRetraitMembre(m.id_utilisateur)}
                  disabled={actionEnCours}
                  style={{ color: 'var(--rouge)', fontSize: '0.78rem' }}
                >
                  Retirer
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="sous-titre-page">Aucun membre ne correspond.</p>
      )}
    </Layout>
  );
}
