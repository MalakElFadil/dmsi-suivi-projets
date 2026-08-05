import { useEffect, useState } from 'react';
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
      await chargerEquipes();
    } catch (err) {
      setErreurFormulaire(err.response?.data?.message || "Impossible de créer l'équipe.");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <Layout>
      <div className="entete-page">
        <h1>Équipes</h1>
        <p className="sous-titre-page">Gestion et composition des équipes projet</p>
      </div>

      {chargement && <p className="sous-titre-page">Chargement...</p>}
      {erreur && <div className="message-erreur">{erreur}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
        {equipes.map((eq) => (
          <Link
            to={`/equipes/${eq.id_equipe}`}
            className="panneau"
            style={{ textDecoration: 'none', color: 'inherit' }}
            key={eq.id_equipe}
          >
            <h3 style={{ margin: '0 0 6px 0' }}>{eq.nom_equipe}</h3>
            <p className="sous-titre-page" style={{ margin: 0 }}>
              Chef : {eq.chefEquipe?.prenom} {eq.chefEquipe?.nom}
            </p>
            <span style={{ fontSize: '0.8rem', color: 'var(--texte-attenue)', marginTop: '8px', display: 'inline-block' }}>
              {eq.membres?.length || 0} membre(s)
            </span>
          </Link>
        ))}
      </div>

      {estManager && (
        <div className="panneau" style={{ marginTop: '28px', maxWidth: '480px' }}>
          <h2>Créer une équipe</h2>
          <form onSubmit={gererCreation} className="formulaire" style={{ background: 'transparent', padding: 0, border: 'none' }}>
            {erreurFormulaire && <div className="message-erreur">{erreurFormulaire}</div>}

            <label htmlFor="nom_equipe">Nom de l'équipe</label>
            <input
              id="nom_equipe"
              type="text"
              value={nomEquipe}
              onChange={(e) => setNomEquipe(e.target.value)}
              required
            />

            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />

            <label htmlFor="id_chef_equipe">Chef d'équipe</label>
            <select
              id="id_chef_equipe"
              value={idChefEquipe}
              onChange={(e) => setIdChefEquipe(e.target.value)}
              required
            >
              <option value="">-- Choisir un chef d'équipe --</option>
              {chefsDisponibles.map((u) => (
                <option key={u.id_utilisateur} value={u.id_utilisateur}>
                  {u.prenom} {u.nom} ({u.email})
                </option>
              ))}
            </select>

            <button type="submit" style={{ marginTop: '20px' }} disabled={envoiEnCours}>
              {envoiEnCours ? 'Création...' : "Créer l'équipe"}
            </button>
          </form>
        </div>
      )}
    </Layout>
  );
}