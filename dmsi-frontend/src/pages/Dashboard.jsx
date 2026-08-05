import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import GraphiqueDonut from '../components/GraphiqueDonut';

const LIBELLES_STATUT = {
  planifie: 'Planifié',
  en_cours: 'En cours',
  en_retard: 'En retard',
  termine: 'Terminé',
};

const COULEURS_STATUT = {
  planifie: '#5E6C84',
  en_cours: '#0052CC',
  en_retard: '#DE350B',
  termine: '#36B37E',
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

  const segments = indicateurs
    ? [
        { label: 'Planifié', valeur: indicateurs.planifie, couleur: COULEURS_STATUT.planifie },
        { label: 'En cours', valeur: indicateurs.en_cours, couleur: COULEURS_STATUT.en_cours },
        { label: 'En retard', valeur: indicateurs.en_retard, couleur: COULEURS_STATUT.en_retard },
        { label: 'Terminé', valeur: indicateurs.termine, couleur: COULEURS_STATUT.termine },
      ]
    : [];

  return (
    <Layout>
      <div className="entete-page">
        <h1>Tableau de bord</h1>
        <p className="sous-titre-page">Vue d'ensemble et suivi de l'état de tous les projets</p>
      </div>

      {chargement && <p className="sous-titre-page">Chargement des données...</p>}
      {erreur && <div className="message-erreur">{erreur}</div>}

      {indicateurs && (
        <div className="grille-cartes-stat">
          <div className="carte-stat">
            <span className="carte-stat-nombre">{indicateurs.total}</span>
            <span className="carte-stat-label">Total des projets</span>
          </div>
          <div className="carte-stat">
            <span className="carte-stat-nombre" style={{ color: COULEURS_STATUT.en_cours }}>
              {indicateurs.en_cours}
            </span>
            <span className="carte-stat-label">En cours</span>
          </div>
          <div className="carte-stat">
            <span className="carte-stat-nombre" style={{ color: COULEURS_STATUT.en_retard }}>
              {indicateurs.en_retard}
            </span>
            <span className="carte-stat-label">En retard</span>
          </div>
          <div className="carte-stat">
            <span className="carte-stat-nombre" style={{ color: COULEURS_STATUT.termine }}>
              {indicateurs.termine}
            </span>
            <span className="carte-stat-label">Terminés</span>
          </div>
        </div>
      )}

      <div className="grille-tableau-bord">
        <section className="panneau">
          <h2>Répartition par statut</h2>
          {indicateurs && (
            <GraphiqueDonut segments={segments} total={indicateurs.total} libelleTotal="projets" />
          )}
        </section>

        <section className="panneau panneau-large">
          <h2>Avancement des projets</h2>
          {projets.length === 0 && !chargement && (
            <p className="sous-titre-page">Aucun projet répertorié pour le moment.</p>
          )}
          <div className="liste-avancement">
            {projets.map((projet) => (
              <Link to={`/projets/${projet.id_projet}`} key={projet.id_projet} className="ligne-avancement">
                <div className="ligne-avancement-entete">
                  <span className="ligne-avancement-nom">{projet.nom_projet}</span>
                  <span className={`badge-statut badge-statut-${projet.statut}`}>
                    {LIBELLES_STATUT[projet.statut] || projet.statut}
                  </span>
                </div>
                <div className="barre-progression">
                  <div
                    className="barre-progression-remplissage"
                    style={{
                      width: `${projet.pourcentage_avancement}%`,
                      background: COULEURS_STATUT[projet.statut] || '#0052CC',
                    }}
                  />
                </div>
                <span className="ligne-avancement-pourcentage">{projet.pourcentage_avancement}% complété</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}