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
      setErreurFormulaire(err.response?.data?.message || 'Impossible de créer l\'équipe.');
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <Layout>
      <h1>Équipes</h1>

      {chargement && <p>Chargement...</p>}
      {erreur && <div className="message-erreur">{erreur}</div>}

      <div className="liste-cartes">
        {equipes.map((eq) => (
          <Link to={`/equipes/${eq.id_equipe}`} className="carte" key={eq.id_equipe}>
            <h3>{eq.nom_equipe}</h3>
            <p>
              Chef d'équipe : {eq.chefEquipe?.prenom} {eq.chefEquipe?.nom}
            </p>
            <p>{eq.membres?.length || 0} membre(s)</p>
          </Link>
        ))}
      </div>

      {estManager && (
        <>
          <h2>Créer une équipe</h2>
          <form className="formulaire" onSubmit={gererCreation}>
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
            {chefsDisponibles.length === 0 && (
              <p className="note">
                Aucun utilisateur avec le rôle "chef_equipe" pour l'instant — l'administrateur doit
                d'abord en créer un.
              </p>
            )}

            <button type="submit" disabled={envoiEnCours}>
              {envoiEnCours ? 'Création...' : "Créer l'équipe"}
            </button>
          </form>
        </>
      )}
    </Layout>
  );
}