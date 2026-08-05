import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import ListeTaches from '../components/ListeTaches';
import { useAuth } from '../context/AuthContext';
import DiagrammeGantt from '../components/DiagrammeGantt';
import StatusBadge from '../components/ui/StatusBadge';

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

  if (chargement) return <Layout><p className="sous-titre-page">Chargement...</p></Layout>;
  if (erreur) return <Layout><div className="message-erreur">{erreur}</div></Layout>;
  if (!projet) return null;

  return (
    <Layout>
      <div className="entete-page">
        <h1>{projet.nom_projet}</h1>
        <p className="sous-titre-page">{projet.description}</p>
        
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center', marginTop: '12px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <strong>Statut :</strong> <StatusBadge statut={projet.statut} />
          </span>
          <span><strong>Avancement :</strong> {projet.pourcentage_avancement}%</span>
          <span>
            <strong>Équipe :</strong>{' '}
            {estManager ? (
              <Link to={`/equipes/${projet.id_equipe}`}>{projet.Equipe?.nom_equipe}</Link>
            ) : (
              projet.Equipe?.nom_equipe
            )}
          </span>
          <span><strong>Date de début :</strong> {projet.date_debut}</span>
        </div>
      </div>

      <h2>Tâches directes du projet</h2>
      <ListeTaches
        typeConteneur="projet"
        idConteneur={projet.id_projet}
        idEquipe={projet.id_equipe}
        onAvancementChange={chargerProjet}
      />

      <h2>Sous-projets</h2>
      {projet.SousProjets?.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
          {projet.SousProjets.map((sp) => (
            <Link
              to={`/sous-projets/${sp.id_sous_projet}`}
              className="panneau"
              style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}
              key={sp.id_sous_projet}
            >
              <h3 style={{ marginBottom: '8px' }}>{sp.nom_sous_projet}</h3>
              <StatusBadge statut={sp.statut} />
              <p style={{ margin: '12px 0 4px 0', fontSize: '0.85rem' }}>
                Avancement : <strong>{sp.pourcentage_avancement}%</strong>
              </p>
              <span className="sous-titre-page" style={{ fontSize: '0.78rem' }}>
                Échéance : {sp.date_fin_prevue}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="sous-titre-page">Aucun sous-projet associé.</p>
      )}

      <h2>Diagramme de Gantt</h2>
      <DiagrammeGantt idProjet={projet.id_projet} />

      {estManager && (
        <div className="panneau" style={{ marginTop: '28px', maxWidth: '480px' }}>
          <h2>Ajouter un sous-projet</h2>
          {erreurFormulaire && <div className="message-erreur">{erreurFormulaire}</div>}
          <form onSubmit={gererCreationSousProjet} className="formulaire" style={{ background: 'transparent', padding: 0, border: 'none' }}>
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

            <button type="submit" style={{ marginTop: '16px' }} disabled={envoiEnCours}>
              {envoiEnCours ? 'Création...' : 'Créer le sous-projet'}
            </button>
          </form>
        </div>
      )}
    </Layout>
  );
}