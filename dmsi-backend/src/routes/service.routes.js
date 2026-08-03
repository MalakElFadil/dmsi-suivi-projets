const router = require('express').Router();
const serviceController = require('../controllers/service.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Lecture : accessible à tout utilisateur connecté
router.get('/', authenticate, serviceController.lister);
router.get('/:id', authenticate, serviceController.recuperer);

// Écriture : réservée à l'administrateur
router.post('/', authenticate, authorize('administrateur'), serviceController.creer);
router.put('/:id', authenticate, authorize('administrateur'), serviceController.modifier);
router.delete('/:id', authenticate, authorize('administrateur'), serviceController.supprimer);

module.exports = router;
