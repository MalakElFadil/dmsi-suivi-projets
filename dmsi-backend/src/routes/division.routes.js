const router = require('express').Router();
const divisionController = require('../controllers/division.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Lecture : accessible à tout utilisateur connecté
router.get('/', authenticate, divisionController.lister);
router.get('/:id', authenticate, divisionController.recuperer);

// Écriture : réservée à l'administrateur
router.post('/', authenticate, authorize('administrateur'), divisionController.creer);
router.put('/:id', authenticate, authorize('administrateur'), divisionController.modifier);
router.delete('/:id', authenticate, authorize('administrateur'), divisionController.supprimer);

module.exports = router;
