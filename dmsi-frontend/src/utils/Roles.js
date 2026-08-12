// L'administrateur est un rôle purement technique : gestion des comptes,
// divisions et services uniquement — jamais de visibilité sur les projets.
// Ce helper centralise la page d'accueil de chaque rôle pour éviter toute
// redirection incohérente (et les boucles infinies) entre pages protégées.
export function routeAccueil(role) {
  if (role === 'administrateur') return '/administration';
  return '/';
}