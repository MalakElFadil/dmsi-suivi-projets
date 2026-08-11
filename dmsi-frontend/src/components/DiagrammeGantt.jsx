import { useEffect, useState } from 'react';
import api from '../api/axios';

const MS_PAR_JOUR = 24 * 60 * 60 * 1000;
const LARGEUR_MIN_POURCENT = 2;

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
  const dateMax = new Date(Math.max(...taches.map((t) => new Date(t.date_fin).getTime())));
  const dureeTotaleMs = Math.max(dateMax.getTime() - dateMin.getTime(), MS_PAR_JOUR);

  function positionEtLargeur(tache) {
    const debut = new Date(tache.date_debut).getTime();
    const fin = new Date(tache.date_fin).getTime();
    const gaucheBrute = ((debut - dateMin.getTime()) / dureeTotaleMs) * 100;
    const largeurBrute = ((fin - debut + MS_PAR_JOUR) / dureeTotaleMs) * 100;

    const gauche = Math.min(gaucheBrute, 100 - LARGEUR_MIN_POURCENT);
    const largeur = Math.max(largeurBrute, LARGEUR_MIN_POURCENT);

    return { left: `${gauche}%`, width: `${largeur}%` };
  }

  const groupes = taches.reduce((acc, t) => {
    (acc[t.groupe] ||= []).push(t);
    return acc;
  }, {});

  return (
    <div className="panneau gantt-container">
      <div className="gantt-dates">
        <span>{formaterDate(dateMin)}</span>
        <span>{formaterDate(dateMax)}</span>
      </div>

      {Object.entries(groupes).map(([nomGroupe, tachesDuGroupe]) => (
        <div className="gantt-groupe" key={nomGroupe}>
          <h4 className="gantt-titre-groupe">{nomGroupe}</h4>

          {tachesDuGroupe.map((t) => (
            <div key={t.id_tache} className="gantt-ligne">
              <span className="gantt-nom-tache" title={t.titre}>
                {t.titre}
              </span>

              <div className="gantt-piste">
                <div
                  className={`gantt-barre gantt-barre-${t.statut}`}
                  style={positionEtLargeur(t)}
                  title={`${t.titre} — ${t.date_debut} au ${t.date_fin}${
                    t.responsable ? ' — ' + t.responsable : ' — non affectée'
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function formaterDate(date) {
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}