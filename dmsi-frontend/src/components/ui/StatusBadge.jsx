// Couleurs des statuts (projets, sous-projets ET tâches partagent ce composant).
// Style "lozenge" à la Jira : fond teinté sombre + texte de la même famille de couleur.
const STYLES_STATUT = {
  planifie: 'bg-slate-500/15 text-slate-300 ring-1 ring-inset ring-slate-500/30',
  a_faire: 'bg-slate-500/15 text-slate-300 ring-1 ring-inset ring-slate-500/30',
  en_cours: 'bg-blue-500/15 text-blue-300 ring-1 ring-inset ring-blue-500/30',
  en_retard: 'bg-red-500/15 text-red-300 ring-1 ring-inset ring-red-500/30',
  termine: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-500/30',
  terminee: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-500/30',
};

const LIBELLES = {
  planifie: 'Planifié',
  a_faire: 'À faire',
  en_cours: 'En cours',
  en_retard: 'En retard',
  termine: 'Terminé',
  terminee: 'Terminée',
};

export default function StatusBadge({ statut, className = '' }) {
  const style = STYLES_STATUT[statut] || 'bg-slate-500/15 text-slate-300 ring-1 ring-inset ring-slate-500/30';
  return <span className={`lozenge ${style} ${className}`}>{LIBELLES[statut] || statut}</span>;
}

const STYLES_PRIORITE = {
  basse: 'bg-slate-500/15 text-slate-300 ring-1 ring-inset ring-slate-500/30',
  moyenne: 'bg-gold-400/15 text-gold-300 ring-1 ring-inset ring-gold-400/30',
  haute: 'bg-red-500/15 text-red-300 ring-1 ring-inset ring-red-500/30',
};

export function PriorityBadge({ priorite }) {
  const style = STYLES_PRIORITE[priorite] || STYLES_PRIORITE.moyenne;
  return <span className={`lozenge ${style}`}>{priorite}</span>;
}
