import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import ListeTaches from '../components/ListeTaches';
import { useAuth } from '../context/AuthContext';
import DiagrammeGantt from '../components/DiagrammeGantt';

export default function ProjetDetail() {
  const { id } = useParams();
  const { estManager } = useAuth();

  const [projet, setProjet] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  const [nomSousProjet, setNomSousProjet] = useState('');
  const [description, setDescription] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFinPrevue, setDateFinPrevue] = useState('');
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
    chargerProjet().finally(() => setChargement(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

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
        id_equipe: projet.id_equipe,
      });
      setNomSousProjet('');
      setDescription('');
      setDateDebut('');
      setDateFinPrevue('');
      await chargerProjet();
    } catch (err) {
      setErreurFormulaire(err.response?.data?.message || 'Impossible de créer le sous-projet.');
    } finally {
      setEnvoiEnCours(false);
    }
  }

  if (chargement) return <Layout><p>Chargement...</p></Layout>;
  if (erreur) return <Layout><div className="message-erreur">{erreur}</div></Layout>;
  if (!projet) return null;

  return (
    <Layout>
      <h1>{projet.nom_projet}</h1>
      <p>{projet.description}</p>
      <p>
        Statut : <span className={`badge-statut badge-statut-${projet.statut}`}>{projet.statut}</span>
        {' — '}Avancement : <strong>{projet.pourcentage_avancement}%</strong>
      </p>
      <p>
        Équipe :{' '}
        {estManager ? (
          <Link to={`/equipes/${projet.id_equipe}`}>{projet.Equipe?.nom_equipe}</Link>
        ) : (
          projet.Equipe?.nom_equipe
        )}
      </p>
      <p>Date de début : {projet.date_debut}</p>

      <h2>Tâches directes du projet</h2>
      <ListeTaches
        typeConteneur="projet"
        idConteneur={projet.id_projet}
        idEquipe={projet.id_equipe}
        onAvancementChange={chargerProjet}
      />

      <h2>Sous-projets</h2>
      {projet.SousProjets?.length ? (
        <div className="liste-cartes">
          {projet.SousProjets.map((sp) => (
            <Link to={`/sous-projets/${sp.id_sous_projet}`} className="carte" key={sp.id_sous_projet}>
              <h3>{sp.nom_sous_projet}</h3>
              <span className={`badge-statut badge-statut-${sp.statut}`}>{sp.statut}</span>
              <p>{sp.pourcentage_avancement}% d'avancement</p>
              <p className="note">Échéance : {sp.date_fin_prevue}</p>
            </Link>
          ))}
        </div>
      ) : (
        <p>Aucun sous-projet.</p>
      )}

      <h2>Diagramme de Gantt</h2>
        <DiagrammeGantt idProjet={projet.id_projet} />

      {estManager && (
        <form className="formulaire" onSubmit={gererCreationSousProjet}>
          <h3>Créer un sous-projet</h3>
          {erreurFormulaire && <div className="message-erreur">{erreurFormulaire}</div>}

          <label htmlFor="nom_sous_projet">Nom du sous-projet</label>
          <input
            id="nom_sous_projet"
            type="text"
            value={nomSousProjet}
            onChange={(e) => setNomSousProjet(e.target.value)}
            required
          />

          <label htmlFor="description_sp">Description</label>
          <textarea
            id="description_sp"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />

          <label htmlFor="date_debut_sp">Date de début</label>
          <input
            id="date_debut_sp"
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            required
          />

          <label htmlFor="date_fin_prevue">Date de fin prévue</label>
          <input
            id="date_fin_prevue"
            type="date"
            value={dateFinPrevue}
            onChange={(e) => setDateFinPrevue(e.target.value)}
            required
          />

          <button type="submit" disabled={envoiEnCours}>
            {envoiEnCours ? 'Création...' : 'Créer le sous-projet'}
          </button>
        </form>
      )}
    </Layout>
  );
}