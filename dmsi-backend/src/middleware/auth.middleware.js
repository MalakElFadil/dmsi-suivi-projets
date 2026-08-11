const { verifierToken } = require('../utils/jwt');
const { Utilisateur } = require('../models');

/**
 * Vérifie la présence et la validité du token JWT (en-tête Authorization: Bearer <token>).
 * Attache l'utilisateur correspondant à req.utilisateur pour les middlewares suivants.
 */
async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ status: 'error', message: 'Authentification requise' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifierToken(token);
    const utilisateur = await Utilisateur.findByPk(payload.id);

    if (!utilisateur) {
      return res.status(401).json({ status: 'error', message: 'Utilisateur introuvable' });
    }

    req.utilisateur = utilisateur;
    next();
  } catch (error) {
    return res.status(401).json({ status: 'error', message: 'Token invalide ou expiré' });
  }
}

/**
 * Restreint l'accès à une liste de rôles autorisés.
 * Usage : router.post('/projets', authenticate, authorize('directeur','chef_division','chef_service','chef_equipe'), ...)
 */
function authorize(...rolesAutorises) {
  return (req, res, next) => {
    if (!req.utilisateur) {
      return res.status(401).json({ status: 'error', message: 'Authentification requise' });
    }
    if (!rolesAutorises.includes(req.utilisateur.role)) {
      return res.status(403).json({ status: 'error', message: "Accès refusé : rôle insuffisant pour cette action" });
    }
    next();
  };
}

// Raccourci : les 4 rôles qui partagent les mêmes fonctionnalités de gestion
// des projets/sous-projets (délégation hiérarchique, voir conception UML).
const ROLES_MANAGERS = ['directeur', 'chef_division', 'chef_service', 'chef_equipe'];

// Raccourci : tous les rôles concernés par le suivi de projets (tout le monde
// SAUF l'administrateur, qui est un rôle purement technique — gestion des
// comptes/divisions/services uniquement, sans visibilité sur les projets).
const ROLES_SUIVI_PROJETS = [...ROLES_MANAGERS, 'membre_equipe'];

module.exports = { authenticate, authorize, ROLES_MANAGERS, ROLES_SUIVI_PROJETS };