import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/ui/StatusBadge';

export default function Projets() {
  const { estManager } = useAuth();

  const [projets, setProjets] = useState([]);
  const [equipesDisponibles, setEquipesDisponibles] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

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
      await chargerProjets();
    } catch (err) {
      setErreurFormulaire(err.response?.data?.message || 'Impossible de créer le projet.');
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <Layout>
      <div className="entete-page">
        <h1>Projets</h1>
        <p className="sous-titre-page">Liste exhaustive de l'ensemble des projets de la structure</p>
      </div>

      {chargement && <p className="sous-titre-page">Chargement...</p>}
      {erreur && <div className="message-erreur">{erreur}</div>}

      <div className="panneau" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table-dmsi">
          <thead>
            <tr>
              <th>Nom du projet</th>
              <th>Équipe assignée</th>
              <th>Statut</th>
              <th>Avancement</th>
            </tr>
          </thead>
          <tbody>
            {projets.map((p) => (
              <tr key={p.id_projet}>
                <td>
                  <Link to={`/projets/${p.id_projet}`} style={{ fontWeight: 600 }}>
                    {p.nom_projet}
                  </Link>
                </td>
                <td style={{ color: 'var(--texte-attenue)' }}>{p.Equipe?.nom_equipe || 'Non assignée'}</td>
                <td><StatusBadge statut={p.statut} /></td>
                <td style={{ color: 'var(--texte-attenue)', fontWeight: 500 }}>{p.pourcentage_avancement}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {estManager && (
        <div className="panneau" style={{ marginTop: '28px', maxWidth: '480px' }}>
          <h2>Créer un nouveau projet</h2>
          <p className="sous-titre-page" style={{ marginBottom: '16px' }}>
            La date de fin est déterminée dynamiquement par les sous-projets.
          </p>
          <form onSubmit={gererCreation} className="formulaire" style={{ background: 'transparent', padding: 0, border: 'none' }}>
            {erreurFormulaire && <div className="message-erreur">{erreurFormulaire}</div>}

            <label htmlFor="nom_projet">Nom du projet</label>
            <input
              id="nom_projet"
              type="text"
              value={nomProjet}
              onChange={(e) => setNomProjet(e.target.value)}
              required
            />

            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />

            <label htmlFor="date_debut">Date de début</label>
            <input
              id="date_debut"
              type="date"
              value={dateDebut}
              onChange={(e) => setDateDebut(e.target.value)}
              required
            />

            <label htmlFor="id_equipe">Équipe responsable</label>
            <select
              id="id_equipe"
              value={idEquipe}
              onChange={(e) => setIdEquipe(e.target.value)}
              required
            >
              <option value="">-- Sélectionner une équipe --</option>
              {equipesDisponibles.map((eq) => (
                <option key={eq.id_equipe} value={eq.id_equipe}>
                  {eq.nom_equipe}
                </option>
              ))}
            </select>

            <button type="submit" style={{ marginTop: '20px' }} disabled={envoiEnCours}>
              {envoiEnCours ? 'Création en cours...' : 'Créer le projet'}
            </button>
          </form>
        </div>
      )}
    </Layout>
  );
}