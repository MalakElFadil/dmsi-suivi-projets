import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/ui/StatusBadge';

const COULEURS_STATUT = {
  planifie: '#5E6C84',
  en_cours: '#0052CC',
  en_retard: '#DE350B',
  termine: '#36B37E',
};

export default function Projets() {
  const { estManager } = useAuth();

  const [projets, setProjets] = useState([]);
  const [equipesDisponibles, setEquipesDisponibles] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  const [recherche, setRecherche] = useState('');
  const [filtreStatut, setFiltreStatut] = useState('');
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);

  const [nomProjet, setNomProjet] = useState('');
  const [description, setDescription] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [idEquipe, setIdEquipe] = useState('');
  const [erreurFormulaire, setErreurFormulaire] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  function chargerProjets() {
    return api
      .get('/projets')
      .then((res) => setProjets(res.data.projets))
      .catch(() => setErreur('Impossible de charger les projets.'));
  }

  useEffect(() => {
    const promesses = [chargerProjets()];
    if (estManager) {
      promesses.push(api.get('/equipes').then((res) => setEquipesDisponibles(res.data.equipes)));
    }
    Promise.all(promesses).finally(() => setChargement(false));
  }, [estManager]);

  async function gererCreation(e) {
    e.preventDefault();
    setErreurFormulaire('');
    setEnvoiEnCours(true);
    try {
      await api.post('/projets', {
        nom_projet: nomProjet,
        description,
        date_debut: dateDebut,
        id_equipe: idEquipe,
      });
      setNomProjet('');
      setDescription('');
      setDateDebut('');
      setIdEquipe('');
      setFormulaireOuvert(false);
      await chargerProjets();
    } catch (err) {
      setErreurFormulaire(err.response?.data?.message || 'Impossible de créer le projet.');
    } finally {
      setEnvoiEnCours(false);
    }
  }

  const projetsFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return projets.filter((p) => {
      const correspondRecherche = !q || p.nom_projet.toLowerCase().includes(q);
      const correspondStatut = !filtreStatut || p.statut === filtreStatut;
      return correspondRecherche && correspondStatut;
    });
  }, [projets, recherche, filtreStatut]);

  return (
    <Layout>
      <div className="entete-page">
        <h1>Projets</h1>
        <p className="sous-titre-page">Liste exhaustive de l'ensemble des projets de la structure</p>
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
            placeholder="Rechercher un projet..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>

        <select className="filtre-kanban" value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
          <option value="">Tous statuts</option>
          <option value="planifie">Planifié</option>
          <option value="en_cours">En cours</option>
          <option value="en_retard">En retard</option>
          <option value="termine">Terminé</option>
        </select>

        {estManager && (
          <button className="btn" onClick={() => setFormulaireOuvert((v) => !v)}>
            {formulaireOuvert ? 'Fermer' : '+ Nouveau projet'}
          </button>
        )}
      </div>

      {formulaireOuvert && (
        <form className="panneau" onSubmit={gererCreation} style={{ marginBottom: 20 }}>
          {erreurFormulaire && <div className="alert-error">{erreurFormulaire}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0 16px' }}>
            <div>
              <label className="field-label" htmlFor="nom_projet">Nom du projet</label>
              <input
                id="nom_projet"
                className="field-input"
                type="text"
                value={nomProjet}
                onChange={(e) => setNomProjet(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="id_equipe">Équipe responsable</label>
              <select
                id="id_equipe"
                className="field-input"
                value={idEquipe}
                onChange={(e) => setIdEquipe(e.target.value)}
                required
              >
                <option value="">-- Sélectionner --</option>
                {equipesDisponibles.map((eq) => (
                  <option key={eq.id_equipe} value={eq.id_equipe}>{eq.nom_equipe}</option>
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

          <label className="field-label" htmlFor="date_debut">Date de début</label>
          <input
            id="date_debut"
            className="field-input"
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            required
            style={{ maxWidth: 220 }}
          />

          <p className="sous-titre-page" style={{ margin: '4px 0 0' }}>
            La date de fin est déterminée dynamiquement par les sous-projets.
          </p>

          <button className="btn" type="submit" style={{ marginTop: 16 }} disabled={envoiEnCours}>
            {envoiEnCours ? 'Création en cours...' : 'Créer le projet'}
          </button>
        </form>
      )}

      {chargement && <p className="sous-titre-page">Chargement...</p>}

      {!chargement && projetsFiltres.length === 0 && (
        <p className="sous-titre-page">Aucun projet ne correspond à ces critères.</p>
      )}

      <div className="liste-avancement">
        {projetsFiltres.map((p) => (
          <Link to={`/projets/${p.id_projet}`} key={p.id_projet} className="ligne-avancement">
            <div className="ligne-avancement-entete">
              <span className="ligne-avancement-nom">{p.nom_projet}</span>
              <StatusBadge statut={p.statut} />
            </div>
            <div className="barre-progression">
              <div
                className="barre-progression-remplissage"
                style={{ width: `${p.pourcentage_avancement}%`, background: COULEURS_STATUT[p.statut] || '#0052CC' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="ligne-avancement-pourcentage">{p.Equipe?.nom_equipe || 'Équipe non assignée'}</span>
              <span className="ligne-avancement-pourcentage">{p.pourcentage_avancement}% complété</span>
            </div>
          </Link>
        ))}
      </div>
    </Layout>
  );
}