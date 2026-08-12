const router = require('express').Router();
const utilisateurController = require('../controllers/utilisateur.controller');
const { authenticate, authorize, ROLES_MANAGERS } = require('../middleware/auth.middleware');

// Réservé aux rôles managers + administrateur (peuple les listes déroulantes)
router.get('/', authenticate, authorize(...ROLES_MANAGERS, 'administrateur'), utilisateurController.lister);

// Écriture : réservée à l'administrateur (gestion des comptes)
router.put('/:id', authenticate, authorize('administrateur'), utilisateurController.modifier);
router.delete('/:id', authenticate, authorize('administrateur'), utilisateurController.supprimer);

module.exports = router;