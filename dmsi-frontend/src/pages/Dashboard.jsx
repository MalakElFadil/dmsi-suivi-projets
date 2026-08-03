import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';

const LIBELLES_STATUT = {
  planifie: 'Planifié',
  en_cours: 'En cours',
  en_retard: 'En retard',
  termine: 'Terminé',
};

export default function Dashboard() {
  const [indicateurs, setIndicateurs] = useState(null);
  const [projets, setProjets] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    async function chargerDonnees() {
      try {
        const [resIndicateurs, resAvancement] = await Promise.all([
          api.get('/dashboard/indicateurs'),
          api.get('/dashboard/avancement-projets'),
        ]);
        setIndicateurs(resIndicateurs.data.indicateurs);
        setProjets(resAvancement.data.projets);
      } catch (err) {
        setErreur('Impossible de charger le tableau de bord.');
      } finally {
        setChargement(false);
      }
    }
    chargerDonnees();
  }, []);

  return (
    <Layout>
      <h1>Tableau de bord</h1>

      {chargement && <p>Chargement...</p>}
      {erreur && <div className="message-erreur">{erreur}</div>}

      {indicateurs && (
        <div className="cartes-indicateurs">
          <div className="carte-indicateur">
            <span className="carte-indicateur-nombre">{indicateurs.total}</span>
            <span className="carte-indicateur-label">Projets au total</span>
          </div>
          <div className="carte-indicateur">
            <span className="carte-indicateur-nombre">{indicateurs.en_cours}</span>
            <span className="carte-indicateur-label">En cours</span>
          </div>
          <div className="carte-indicateur">
            <span className="carte-indicateur-nombre">{indicateurs.en_retard}</span>
            <span className="carte-indicateur-label">En retard</span>
          </div>
          <div className="carte-indicateur">
            <span className="carte-indicateur-nombre">{indicateurs.termine}</span>
            <span className="carte-indicateur-label">Terminés</span>
          </div>
        </div>
      )}

      <h2>Avancement des projets</h2>
      {projets.length === 0 && !chargement && <p>Aucun projet pour le moment.</p>}
      <div className="liste-projets-avancement">
        {projets.map((projet) => (
          <Link to={`/projets/${projet.id_projet}`} key={projet.id_projet} className="ligne-projet-avancement">
            <div className="ligne-projet-entete">
              <span className="ligne-projet-nom">{projet.nom_projet}</span>
              <span className={`badge-statut badge-statut-${projet.statut}`}>
                {LIBELLES_STATUT[projet.statut] || projet.statut}
              </span>
            </div>
            <div className="barre-progression">
              <div
                className="barre-progression-remplissage"
                style={{ width: `${projet.pourcentage_avancement}%` }}
              />
            </div>
            <span className="ligne-projet-pourcentage">{projet.pourcentage_avancement}%</span>
          </Link>
        ))}
      </div>
    </Layout>
  );
}