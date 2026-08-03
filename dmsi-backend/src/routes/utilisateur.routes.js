const router = require('express').Router();
const utilisateurController = require('../controllers/utilisateur.controller');
const { authenticate, authorize, ROLES_MANAGERS } = require('../middleware/auth.middleware');

// Réservé aux rôles managers + administrateur (peuple les listes déroulantes)
router.get('/', authenticate, authorize(...ROLES_MANAGERS, 'administrateur'), utilisateurController.lister);

module.exports = router;