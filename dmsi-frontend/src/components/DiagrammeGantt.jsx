import { useEffect, useState } from 'react';
import api from '../api/axios';

const MS_PAR_JOUR = 24 * 60 * 60 * 1000;
const LARGEUR_MIN_POURCENT = 2;
const NB_REPERES = 6;

const LIBELLES_STATUT = {
  a_faire: 'À faire',
  en_cours: 'En cours',
  en_retard: 'En retard',
  terminee: 'Terminée',
};

export default function DiagrammeGantt({ idProjet }) {
  const [taches, setTaches] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    api
      .get(`/dashboard/gantt/${idProjet}`)
      .then((res) => setTaches(res.data.taches))
      .catch(() => setErreur('Impossible de charger le diagramme de Gantt.'))
      .finally(() => setChargement(false));
  }, [idProjet]);

  if (chargement) return <p className="sous-titre-page">Chargement du diagramme...</p>;
  if (erreur) return <div className="message-erreur">{erreur}</div>;
  if (taches.length === 0) return <p className="sous-titre-page">Aucune tâche à afficher sur le diagramme.</p>;

  const dateMin = new Date(Math.min(...taches.map((t) => new Date(t.date_debut).getTime())));
  const dateMaxBrute = new Date(Math.max(...taches.map((t) => new Date(t.date_fin).getTime())));
  // Petite marge à droite pour que la dernière barre ne colle pas au bord.
  const dateMax = new Date(dateMaxBrute.getTime() + MS_PAR_JOUR * 2);
  const dureeTotaleMs = Math.max(dateMax.getTime() - dateMin.getTime(), MS_PAR_JOUR);

  function pourcentagePourDate(date) {
    return ((date.getTime() - dateMin.getTime()) / dureeTotaleMs) * 100;
  }

  function positionEtLargeur(tache) {
    const debut = new Date(tache.date_debut).getTime();
    const fin = new Date(tache.date_fin).getTime();
    const gaucheBrute = ((debut - dateMin.getTime()) / dureeTotaleMs) * 100;
    const largeurBrute = ((fin - debut + MS_PAR_JOUR) / dureeTotaleMs) * 100;

    const gauche = Math.min(gaucheBrute, 100 - LARGEUR_MIN_POURCENT);
    const largeur = Math.max(largeurBrute, LARGEUR_MIN_POURCENT);

    return { gauche, largeur };
  }

  function dureeEnJours(tache) {
    const debut = new Date(tache.date_debut).getTime();
    const fin = new Date(tache.date_fin).getTime();
    return Math.max(1, Math.round((fin - debut) / MS_PAR_JOUR) + 1);
  }

  // Repères de la règle temporelle, espacés régulièrement dans le temps
  // (donc alignés en % avec les lignes de grille et le trait "aujourd'hui").
  const reperes = Array.from({ length: NB_REPERES + 1 }, (_, i) => {
    const t = dateMin.getTime() + (dureeTotaleMs * i) / NB_REPERES;
    return { date: new Date(t), pourcentage: (i / NB_REPERES) * 100 };
  });

  const aujourdHui = new Date();
  const pourcentageAujourdHui = pourcentagePourDate(aujourdHui);
  const aujourdHuiVisible = pourcentageAujourdHui >= 0 && pourcentageAujourdHui <= 100;

  const groupes = taches.reduce((acc, t) => {
    (acc[t.groupe] ||= []).push(t);
    return acc;
  }, {});

  return (
    <div className="panneau gantt-container">
      <div className="gantt-legende">
        {Object.entries(LIBELLES_STATUT).map(([statut, libelle]) => (
          <span className="gantt-legende-item" key={statut}>
            <span className={`gantt-legende-puce gantt-barre-${statut}`} />
            {libelle}
          </span>
        ))}
        {aujourdHuiVisible && (
          <span className="gantt-legende-item">
            <span className="gantt-legende-puce" style={{ background: '#DE350B' }} />
            Aujourd'hui
          </span>
        )}
      </div>

      <div className="gantt-echelle">
        <div className="gantt-echelle-spacer" />
        <div className="gantt-echelle-piste">
          {reperes.map((r, i) => (
            <span key={i} className="gantt-echelle-repere" style={{ left: `${r.pourcentage}%` }}>
              {formaterDate(r.date)}
            </span>
          ))}
        </div>
      </div>

      <div className="gantt-corps">
        {/* Lignes de grille verticales alignées sur les repères de la règle */}
        <div className="gantt-grille-overlay">
          {reperes.map((r, i) => (
            <span key={i} className="gantt-grille-ligne" style={{ left: `${r.pourcentage}%` }} />
          ))}
          {aujourdHuiVisible && (
            <span className="gantt-ligne-aujourdhui" style={{ left: `${pourcentageAujourdHui}%` }} />
          )}
        </div>

        {Object.entries(groupes).map(([nomGroupe, tachesDuGroupe]) => (
          <div className="gantt-groupe" key={nomGroupe}>
            <h4 className="gantt-titre-groupe">
              {nomGroupe} <span className="gantt-titre-groupe-compte">({tachesDuGroupe.length})</span>
            </h4>

            {tachesDuGroupe.map((t, index) => {
              const { gauche, largeur } = positionEtLargeur(t);
              const afficherLabelDansBarre = largeur >= 14;

              return (
                <div key={t.id_tache} className={`gantt-ligne ${index % 2 === 1 ? 'gantt-ligne-alternee' : ''}`}>
                  <div className="gantt-info-tache">
                    <span className="gantt-nom-tache" title={t.titre}>{t.titre}</span>
                    <span className="gantt-sous-info-tache">
                      {t.responsable || 'Non affectée'} · {dureeEnJours(t)} j
                    </span>
                  </div>

                  <div className="gantt-piste">
                    <div
                      className={`gantt-barre gantt-barre-${t.statut}`}
                      style={{ left: `${gauche}%`, width: `${largeur}%` }}
                      title={`${t.titre} — ${t.date_debut} au ${t.date_fin}${
                        t.responsable ? ' — ' + t.responsable : ' — non affectée'
                      }`}
                    >
                      {afficherLabelDansBarre && <span className="gantt-barre-label">{t.titre}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function formaterDate(date) {
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}