import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import GraphiqueDonut from '../components/GraphiqueDonut';
import Avatar from '../components/ui/Avatar';

const LIBELLES_STATUT_PROJET = {
  planifie: 'Planifié',
  en_cours: 'En cours',
  en_retard: 'En retard',
  termine: 'Terminé',
};

const COULEURS_STATUT_PROJET = {
  planifie: '#5E6C84',
  en_cours: '#0052CC',
  en_retard: '#DE350B',
  termine: '#36B37E',
};

const COULEURS_PRIORITE = { basse: '#5E6C84', moyenne: '#946F00', haute: '#AE2E24' };
const LIBELLES_PRIORITE = { basse: 'Basse', moyenne: 'Moyenne', haute: 'Haute' };

const COLONNES_STATUT_TACHE = [
  { statut: 'a_faire', libelle: 'À faire' },
  { statut: 'en_cours', libelle: 'En cours' },
  { statut: 'en_retard', libelle: 'En retard' },
  { statut: 'terminee', libelle: 'Terminée' },
];

// Petites icônes SVG inline (pas de dépendance externe) pour les cartes KPI.
const IconeAvancement = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M3 17V9M9 17V4M15 17v-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
);
const IconeCible = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" /><circle cx="10" cy="10" r="2.5" fill="currentColor" /></svg>
);
const IconeListe = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M6 5h10M6 10h10M6 15h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
);
const IconeAlerte = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M10 3l8 14H2L10 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M10 8v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
);

export default function Dashboard() {
  const [indicateurs, setIndicateurs] = useState(null);
  const [projets, setProjets] = useState([]);
  const [taches, setTaches] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    async function chargerDonnees() {
      try {
        const [resIndicateurs, resAvancement, resTaches] = await Promise.all([
          api.get('/dashboard/indicateurs'),
          api.get('/dashboard/avancement-projets'),
          api.get('/taches'),
        ]);
        setIndicateurs(resIndicateurs.data.indicateurs);
        setProjets(resAvancement.data.projets);
        setTaches(resTaches.data.taches);
      } catch (err) {
        setErreur('Impossible de charger le tableau de bord.');
      } finally {
        setChargement(false);
      }
    }
    chargerDonnees();
  }, []);

  const segmentsProjets = indicateurs
    ? [
        { label: 'Planifié', valeur: indicateurs.planifie, couleur: COULEURS_STATUT_PROJET.planifie },
        { label: 'En cours', valeur: indicateurs.en_cours, couleur: COULEURS_STATUT_PROJET.en_cours },
        { label: 'En retard', valeur: indicateurs.en_retard, couleur: COULEURS_STATUT_PROJET.en_retard },
        { label: 'Terminé', valeur: indicateurs.termine, couleur: COULEURS_STATUT_PROJET.termine },
      ]
    : [];

  const avancementMoyen = useMemo(() => {
    if (projets.length === 0) return 0;
    const somme = projets.reduce((acc, p) => acc + Number(p.pourcentage_avancement || 0), 0);
    return Math.round(somme / projets.length);
  }, [projets]);

  const tachesOuvertes = useMemo(() => taches.filter((t) => t.statut !== 'terminee'), [taches]);
  const tachesEnRetard = useMemo(() => taches.filter((t) => t.statut === 'en_retard'), [taches]);

  const repartitionPriorite = useMemo(() => {
    const compte = { basse: 0, moyenne: 0, haute: 0 };
    taches.forEach((t) => { if (compte[t.priorite] !== undefined) compte[t.priorite] += 1; });
    return compte;
  }, [taches]);
  const maxPriorite = Math.max(1, ...Object.values(repartitionPriorite));

  const chargeParMembre = useMemo(() => {
    const carte = new Map();
    tachesOuvertes.forEach((t) => {
      if (!t.responsable) return;
      const cle = t.responsable.id_utilisateur;
      if (!carte.has(cle)) carte.set(cle, { ...t.responsable, nombre: 0 });
      carte.get(cle).nombre += 1;
    });
    return [...carte.values()].sort((a, b) => b.nombre - a.nombre).slice(0, 6);
  }, [tachesOuvertes]);
  const maxCharge = Math.max(1, ...chargeParMembre.map((m) => m.nombre));

  const vueEnsembleStatuts = useMemo(
    () => COLONNES_STATUT_TACHE.map((c) => ({ ...c, nombre: taches.filter((t) => t.statut === c.statut).length })),
    [taches]
  );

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
            <span className="carte-stat-icone"><IconeAvancement /></span>
            <span className="carte-stat-nombre">{avancementMoyen}%</span>
            <span className="carte-stat-label">Avancement moyen</span>
            <span className="carte-stat-sous-texte">Sur {projets.length} projet{projets.length > 1 ? 's' : ''}</span>
          </div>
          <div className="carte-stat">
            <span className="carte-stat-icone"><IconeCible /></span>
            <span className="carte-stat-nombre">{indicateurs.en_cours}</span>
            <span className="carte-stat-label">Projets actifs</span>
            <span className="carte-stat-sous-texte">sur {indicateurs.total} projets au total</span>
          </div>
          <div className="carte-stat">
            <span className="carte-stat-icone"><IconeListe /></span>
            <span className="carte-stat-nombre">{tachesOuvertes.length}</span>
            <span className="carte-stat-label">Tâches ouvertes</span>
            <span className="carte-stat-sous-texte">Réparties sur {chargeParMembre.length} membre{chargeParMembre.length > 1 ? 's' : ''}</span>
          </div>
          <div className="carte-stat">
            <span className="carte-stat-icone" style={{ background: '#FFEBE6', color: '#DE350B' }}><IconeAlerte /></span>
            <span className="carte-stat-nombre">{tachesEnRetard.length}</span>
            <span className="carte-stat-label">Tâches en retard</span>
            <span className="carte-stat-sous-texte">Nécessitent une attention</span>
          </div>
        </div>
      )}

      <div className="grille-tableau-bord">
        <section className="panneau">
          <p className="panneau-entete-titre">Répartition par statut</p>
          <p className="panneau-entete-soustitre">Projets, tous statuts confondus</p>
          {indicateurs && (
            <GraphiqueDonut segments={segmentsProjets} total={indicateurs.total} libelleTotal="projets" />
          )}
        </section>

        <section className="panneau panneau-large">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <p className="panneau-entete-titre">Projets récents</p>
              <p className="panneau-entete-soustitre">Les 3 derniers projets démarrés</p>
            </div>
            <Link to="/projets" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
              Voir tous les projets →
            </Link>
          </div>
          {projets.length === 0 && !chargement && (
            <p className="sous-titre-page">Aucun projet répertorié pour le moment.</p>
          )}
          <div className="liste-avancement">
            {projets.slice(0, 3).map((projet) => (
              <Link to={`/projets/${projet.id_projet}`} key={projet.id_projet} className="ligne-avancement">
                <div className="ligne-avancement-entete">
                  <span className="ligne-avancement-nom">{projet.nom_projet}</span>
                  <span className={`badge-statut badge-statut-${projet.statut}`}>
                    {LIBELLES_STATUT_PROJET[projet.statut] || projet.statut}
                  </span>
                </div>
                <div className="barre-progression">
                  <div
                    className="barre-progression-remplissage"
                    style={{
                      width: `${projet.pourcentage_avancement}%`,
                      background: COULEURS_STATUT_PROJET[projet.statut] || '#0052CC',
                    }}
                  />
                </div>
                <span className="ligne-avancement-pourcentage">{projet.pourcentage_avancement}% complété</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <div className="grille-rapports">
        <section className="panneau">
          <p className="panneau-entete-titre">Tâches par priorité</p>
          <p className="panneau-entete-soustitre">Toutes les tâches qui vous sont visibles</p>
          <div className="barre-chart">
            {Object.entries(repartitionPriorite).map(([priorite, nombre]) => (
              <div className="barre-chart-colonne" key={priorite}>
                <span className="barre-chart-valeur">{nombre}</span>
                <div
                  className="barre-chart-tige"
                  style={{ height: `${Math.max(6, (nombre / maxPriorite) * 100)}%`, background: COULEURS_PRIORITE[priorite] }}
                />
                <span className="barre-chart-label">{LIBELLES_PRIORITE[priorite]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panneau">
          <p className="panneau-entete-titre">Charge de l'équipe</p>
          <p className="panneau-entete-soustitre">Nombre de tâches ouvertes par membre</p>
          {chargeParMembre.length === 0 ? (
            <p className="sous-titre-page">Aucune tâche affectée pour le moment.</p>
          ) : (
            <div className="liste-charge-membre">
              {chargeParMembre.map((m) => (
                <div className="ligne-charge-membre" key={m.id_utilisateur}>
                  <Avatar prenom={m.prenom} nom={m.nom} size="sm" />
                  <div>
                    <div className="ligne-charge-membre-nom">{m.prenom} {m.nom}</div>
                    <div className="ligne-charge-membre-barre">
                      <div
                        className="ligne-charge-membre-remplissage"
                        style={{ width: `${(m.nombre / maxCharge) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="ligne-charge-membre-valeur">{m.nombre} tâche{m.nombre > 1 ? 's' : ''}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="panneau" style={{ marginTop: 20 }}>
        <p className="panneau-entete-titre">Vue d'ensemble par statut</p>
        <p className="panneau-entete-soustitre">Toutes les tâches, tous projets confondus</p>
        <div className="bandeau-vue-ensemble">
          {vueEnsembleStatuts.map((c) => (
            <div className="carte-vue-ensemble" key={c.statut}>
              <span className="carte-vue-ensemble-nombre">{c.nombre}</span>
              <span className="carte-vue-ensemble-label">{c.libelle}</span>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}