import { useEffect, useState } from 'react';
import api from '../api/axios';

const MS_PAR_JOUR = 24 * 60 * 60 * 1000;
const LARGEUR_MIN_POURCENT = 2; // pour qu'une tâche très courte reste visible

/**
 * Diagramme de Gantt simplifié : affiche toutes les tâches d'un projet
 * (directes + celles de ses sous-projets), groupées par conteneur,
 * positionnées sur une frise chronologique commune.
 *
 * Props :
 *  - idProjet : id du projet à afficher
 */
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

  if (chargement) return <p>Chargement du diagramme...</p>;
  if (erreur) return <div className="message-erreur">{erreur}</div>;
  if (taches.length === 0) return <p>Aucune tâche à afficher sur le diagramme.</p>;

  const dateMin = new Date(Math.min(...taches.map((t) => new Date(t.date_debut).getTime())));
  const dateMax = new Date(Math.max(...taches.map((t) => new Date(t.date_fin).getTime())));
  const dureeTotaleMs = Math.max(dateMax.getTime() - dateMin.getTime(), MS_PAR_JOUR);

  function positionEtLargeur(tache) {
    const debut = new Date(tache.date_debut).getTime();
    const fin = new Date(tache.date_fin).getTime();
    const gaucheBrute = ((debut - dateMin.getTime()) / dureeTotaleMs) * 100;
    const largeurBrute = ((fin - debut + MS_PAR_JOUR) / dureeTotaleMs) * 100;

    // On garantit toujours une largeur minimale visible, y compris pour une
    // tâche démarrant tout à la fin de la frise (sinon largeur clampée à 0%).
    const gauche = Math.min(gaucheBrute, 100 - LARGEUR_MIN_POURCENT);
    const largeur = Math.max(largeurBrute, LARGEUR_MIN_POURCENT);

    return { left: `${gauche}%`, width: `${largeur}%` };
  }

  // Regroupe les tâches par conteneur (nom du sous-projet, ou "Tâches directes du projet")
  const groupes = taches.reduce((acc, t) => {
    (acc[t.groupe] ||= []).push(t);
    return acc;
  }, {});

  return (
    <div className="gantt-conteneur">
      <div className="gantt-axe">
        <span>{formaterDate(dateMin)}</span>
        <span>{formaterDate(dateMax)}</span>
      </div>

      {Object.entries(groupes).map(([nomGroupe, tachesDuGroupe]) => (
        <div className="gantt-groupe" key={nomGroupe}>
          <h4>{nomGroupe}</h4>
          {tachesDuGroupe.map((t) => (
            <div className="gantt-ligne" key={t.id_tache}>
              <span className="gantt-ligne-titre">{t.titre}</span>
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