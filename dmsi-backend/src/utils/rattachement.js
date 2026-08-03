// Miroir applicatif de la contrainte CHECK chk_utilisateur_rattachement (schema_dmsi.sql).
// Donne un message d'erreur clair côté API avant même d'atteindre la base.
const REGLES_RATTACHEMENT = {
  administrateur: { division: true, service: true },
  directeur: { division: false, service: false },
  chef_division: { division: false, service: true },
  chef_service: { division: true, service: false },
  chef_equipe: { division: true, service: true },
  membre_equipe: { division: true, service: true },
};

/**
 * Vérifie que le couple (id_division, id_service) correspond bien à ce
 * qu'exige le rôle donné. Retourne un message d'erreur (string) si invalide,
 * ou null si tout est correct.
 */
function validerRattachement(role, id_division, id_service) {
  const regle = REGLES_RATTACHEMENT[role];
  if (!regle) {
    return `Rôle inconnu : ${role}`;
  }

  const aDivision = id_division !== undefined && id_division !== null;
  const aService = id_service !== undefined && id_service !== null;

  if (aDivision === regle.division && aService === regle.service) {
    return null;
  }

  const attendu = [];
  if (regle.division) attendu.push('une division');
  if (regle.service) attendu.push('un service');
  const description = attendu.length ? attendu.join(' et ') : 'ni division ni service';

  return `Le rôle "${role}" doit être rattaché à ${description} (voir cahier des charges, règle de rattachement).`;
}

module.exports = { validerRattachement, REGLES_RATTACHEMENT };
