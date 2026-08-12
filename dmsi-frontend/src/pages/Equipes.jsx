import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

export default function Equipes() {
  const { estManager } = useAuth();

  const [equipes, setEquipes] = useState([]);
  const [chefsDisponibles, setChefsDisponibles] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  const [recherche, setRecherche] = useState('');
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);

  const [nomEquipe, setNomEquipe] = useState('');
  const [description, setDescription] = useState('');
  const [idChefEquipe, setIdChefEquipe] = useState('');
  const [erreurFormulaire, setErreurFormulaire] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  function chargerEquipes() {
    return api
      .get('/equipes')
      .then((res) => setEquipes(res.data.equipes))
      .catch(() => setErreur('Impossible de charger les équipes.'));
  }

  useEffect(() => {
    const promesses = [chargerEquipes()];
    if (estManager) {
      promesses.push(
        api
          .get('/utilisateurs?role=chef_equipe')
          .then((res) => setChefsDisponibles(res.data.utilisateurs))
      );
    }
    Promise.all(promesses).finally(() => setChargement(false));
  }, [estManager]);

  async function gererCreation(e) {
    e.preventDefault();
    setErreurFormulaire('');
    setEnvoiEnCours(true);
    try {
      await api.post('/equipes', {
        nom_equipe: nomEquipe,
        description,
        id_chef_equipe: idChefEquipe,
      });
      setNomEquipe('');
      setDescription('');
      setIdChefEquipe('');
      setFormulaireOuvert(false);
      await chargerEquipes();
    } catch (err) {
      setErreurFormulaire(err.response?.data?.message || "Impossible de créer l'équipe.");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  const equipesFiltrees = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    if (!q) return equipes;
    return equipes.filter((eq) => eq.nom_equipe.toLowerCase().includes(q));
  }, [equipes, recherche]);

  return (
    <Layout>
      <div className="entete-page">
        <h1>Équipes</h1>
        <p className="sous-titre-page">Gestion et composition des équipes projet</p>
      </div>

      {erreur && <div className="message-erreur">{erreur}</div>}

      <div className="barre-outils-kanban">
        <div className="recherche-kanban">
          <svg viewBox="0 0 20 20" width="14" height="14" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M18 18l-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Rechercher une équipe..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>

        {estManager && (
          <button className="btn" onClick={() => setFormulaireOuvert((v) => !v)}>
            {formulaireOuvert ? 'Fermer' : '+ Nouvelle équipe'}
          </button>
        )}
      </div>

      {formulaireOuvert && (
        <form className="panneau" onSubmit={gererCreation} style={{ marginBottom: 20 }}>
          {erreurFormulaire && <div className="alert-error">{erreurFormulaire}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <div>
              <label className="field-label" htmlFor="nom_equipe">Nom de l'équipe</label>
              <input
                id="nom_equipe"
                className="field-input"
                type="text"
                value={nomEquipe}
                onChange={(e) => setNomEquipe(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="id_chef_equipe">Chef d'équipe</label>
              <select
                id="id_chef_equipe"
                className="field-input"
                value={idChefEquipe}
                onChange={(e) => setIdChefEquipe(e.target.value)}
                required
              >
                <option value="">-- Choisir --</option>
                {chefsDisponibles.map((u) => (
                  <option key={u.id_utilisateur} value={u.id_utilisateur}>
                    {u.prenom} {u.nom} ({u.email})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="field-label" htmlFor="description">Description</label>
          <textarea
            id="description"
            className="field-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />

          <button className="btn" type="submit" style={{ marginTop: 16 }} disabled={envoiEnCours}>
            {envoiEnCours ? 'Création...' : "Créer l'équipe"}
          </button>
        </form>
      )}

      {chargement && <p className="sous-titre-page">Chargement...</p>}
      {!chargement && equipesFiltrees.length === 0 && (
        <p className="sous-titre-page">Aucune équipe ne correspond à cette recherche.</p>
      )}

      <div className="grille-sous-projets">
        {equipesFiltrees.map((eq) => (
          <Link to={`/equipes/${eq.id_equipe}`} className="carte-sous-projet" key={eq.id_equipe}>
            <span className="carte-sous-projet-titre">{eq.nom_equipe}</span>
            <p className="sous-titre-page" style={{ margin: 0 }}>
              Chef : {eq.chefEquipe?.prenom} {eq.chefEquipe?.nom}
            </p>
            <span className="carte-sous-projet-echeance">
              {eq.membres?.length || 0} membre{(eq.membres?.length || 0) > 1 ? 's' : ''}
            </span>
          </Link>
        ))}
      </div>
    </Layout>
  );
}