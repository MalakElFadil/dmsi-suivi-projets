import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import ListeTaches from '../components/ListeTaches';
import { useAuth } from '../context/AuthContext';
import DiagrammeGantt from '../components/DiagrammeGantt';
import StatusBadge from '../components/ui/StatusBadge';
import MetaBar from '../components/ui/MetaBar';
import { IconeStatut, IconeAvancement, IconeEquipe, IconeCalendrier } from '../components/ui/icones';

const COULEURS_STATUT = {
  planifie: '#5E6C84',
  en_cours: '#0052CC',
  en_retard: '#DE350B',
  termine: '#36B37E',
};

export default function ProjetDetail() {
  const { id } = useParams();
  const { estManager } = useAuth();

  const [projet, setProjet] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [equipesDisponibles, setEquipesDisponibles] = useState([]);

  const [nomSousProjet, setNomSousProjet] = useState('');
  const [description, setDescription] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFinPrevue, setDateFinPrevue] = useState('');
  const [idEquipeSousProjet, setIdEquipeSousProjet] = useState('');
  const [erreurFormulaire, setErreurFormulaire] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  function chargerProjet() {
    return api
      .get(`/projets/${id}`)
      .then((res) => setProjet(res.data.projet))
      .catch(() => setErreur('Impossible de charger ce projet.'));
  }

  useEffect(() => {
    setChargement(true);
    const promesses = [chargerProjet()];
    if (estManager) {
      promesses.push(api.get('/equipes').then((res) => setEquipesDisponibles(res.data.equipes)));
    }
    Promise.all(promesses).finally(() => setChargement(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, estManager]);

  // Par défaut, on propose l'équipe du projet parent — mais rien n'empêche
  // de choisir une équipe différente : chaque sous-projet a son propre id_equipe,
  // totalement indépendant de celui du projet et des autres sous-projets.
  useEffect(() => {
    if (projet && !idEquipeSousProjet) {
      setIdEquipeSousProjet(String(projet.id_equipe));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projet]);

  async function gererCreationSousProjet(e) {
    e.preventDefault();
    setErreurFormulaire('');
    setEnvoiEnCours(true);
    try {
      await api.post('/sous-projets', {
        id_projet: id,
        nom_sous_projet: nomSousProjet,
        description,
        date_debut: dateDebut,
        date_fin_prevue: dateFinPrevue,
        id_equipe: idEquipeSousProjet,
      });
      setNomSousProjet('');
      setDescription('');
      setDateDebut('');
      setDateFinPrevue('');
      setIdEquipeSousProjet(String(projet.id_equipe));
      setFormulaireOuvert(false);
      await chargerProjet();
    } catch (err) {
      setErreurFormulaire(err.response?.data?.message || 'Impossible de créer le sous-projet.');
    } finally {
      setEnvoiEnCours(false);
    }
  }

  if (chargement) return <Layout><p className="sous-titre-page">Chargement...</p></Layout>;
  if (erreur) return <Layout><div className="message-erreur">{erreur}</div></Layout>;
  if (!projet) return null;

  return (
    <Layout>
      <div className="entete-page">
        <h1>{projet.nom_projet}</h1>
        <p className="sous-titre-page">{projet.description}</p>

        <MetaBar
          items={[
            { icone: IconeStatut, label: 'Statut', valeur: <StatusBadge statut={projet.statut} /> },
            { icone: IconeAvancement, label: 'Avancement', valeur: `${projet.pourcentage_avancement}%` },
            {
              icone: IconeEquipe,
              label: 'Équipe',
              valeur: estManager ? (
                <Link to={`/equipes/${projet.id_equipe}`}>{projet.Equipe?.nom_equipe}</Link>
              ) : (
                projet.Equipe?.nom_equipe
              ),
            },
            { icone: IconeCalendrier, label: 'Date de début', valeur: projet.date_debut },
          ]}
        />

        <div className="barre-progression" style={{ marginTop: '14px', maxWidth: '480px' }}>
          <div
            className="barre-progression-remplissage"
            style={{ width: `${projet.pourcentage_avancement}%`, background: COULEURS_STATUT[projet.statut] || '#0052CC' }}
          />
        </div>
      </div>

      <h2>Tâches directes du projet</h2>
      <ListeTaches
        typeConteneur="projet"
        idConteneur={projet.id_projet}
        idEquipe={projet.id_equipe}
        onAvancementChange={chargerProjet}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px' }}>
        <h2 style={{ margin: 0 }}>Sous-projets</h2>
        {estManager && (
          <button className="btn" onClick={() => setFormulaireOuvert((v) => !v)}>
            {formulaireOuvert ? 'Fermer' : '+ Nouveau sous-projet'}
          </button>
        )}
      </div>

      {formulaireOuvert && (
        <form className="panneau" onSubmit={gererCreationSousProjet} style={{ marginTop: 14, marginBottom: 20 }}>
          {erreurFormulaire && <div className="alert-error">{erreurFormulaire}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '0 16px' }}>
            <div>
              <label className="field-label" htmlFor="nom_sous_projet">Nom du sous-projet</label>
              <input
                id="nom_sous_projet"
                className="field-input"
                type="text"
                value={nomSousProjet}
                onChange={(e) => setNomSousProjet(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="date_debut_sp">Date de début</label>
              <input
                id="date_debut_sp"
                className="field-input"
                type="date"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="date_fin_prevue">Date de fin prévue</label>
              <input
                id="date_fin_prevue"
                className="field-input"
                type="date"
                value={dateFinPrevue}
                onChange={(e) => setDateFinPrevue(e.target.value)}
                required
              />
            </div>
          </div>

          <label className="field-label" htmlFor="id_equipe_sp">
            Équipe responsable de ce sous-projet
          </label>
          <select
            id="id_equipe_sp"
            className="field-input"
            value={idEquipeSousProjet}
            onChange={(e) => setIdEquipeSousProjet(e.target.value)}
            required
          >
            <option value="">-- Sélectionner une équipe --</option>
            {equipesDisponibles.map((eq) => (
              <option key={eq.id_equipe} value={eq.id_equipe}>
                {eq.nom_equipe}
                {String(eq.id_equipe) === String(projet.id_equipe) ? ' (équipe du projet)' : ''}
              </option>
            ))}
          </select>
          <p className="sous-titre-page" style={{ margin: '2px 0 0', fontSize: '0.78rem' }}>
            Par défaut, l'équipe du projet est proposée, mais chaque sous-projet peut avoir sa
            propre équipe, indépendante du projet et des autres sous-projets.
          </p>

          <label className="field-label" htmlFor="description_sp">Description</label>
          <textarea
            id="description_sp"
            className="field-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />

          <button className="btn" type="submit" style={{ marginTop: 16 }} disabled={envoiEnCours}>
            {envoiEnCours ? 'Création...' : 'Créer le sous-projet'}
          </button>
        </form>
      )}

      {projet.SousProjets?.length ? (
        <div className="grille-sous-projets">
          {projet.SousProjets.map((sp) => (
            <Link to={`/sous-projets/${sp.id_sous_projet}`} className="carte-sous-projet" key={sp.id_sous_projet}>
              <span className="carte-sous-projet-titre">{sp.nom_sous_projet}</span>
              <StatusBadge statut={sp.statut} />
              <span className="carte-sous-projet-echeance" style={{ marginTop: 6 }}>
                Équipe : {sp.Equipe?.nom_equipe || 'Non assignée'}
              </span>
              <div className="barre-progression" style={{ marginTop: 12 }}>
                <div
                  className="barre-progression-remplissage"
                  style={{ width: `${sp.pourcentage_avancement}%`, background: COULEURS_STATUT[sp.statut] || '#0052CC' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="ligne-avancement-pourcentage">{sp.pourcentage_avancement}% complété</span>
                <span className="carte-sous-projet-echeance" style={{ marginTop: 0 }}>
                  Échéance : {sp.date_fin_prevue}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="sous-titre-page">Aucun sous-projet associé.</p>
      )}

      <h2 style={{ marginTop: '32px' }}>Diagramme de Gantt</h2>
      <DiagrammeGantt idProjet={projet.id_projet} />
    </Layout>
  );
}