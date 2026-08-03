const router = require('express').Router();
const tacheController = require('../controllers/tache.controller');
const { authenticate, authorize, ROLES_MANAGERS } = require('../middleware/auth.middleware');

router.get('/', authenticate, tacheController.lister);
router.get('/:id', authenticate, tacheController.recuperer);

router.post('/', authenticate, authorize(...ROLES_MANAGERS), tacheController.creer);
router.put('/:id', authenticate, authorize(...ROLES_MANAGERS), tacheController.modifier);
router.delete('/:id', authenticate, authorize(...ROLES_MANAGERS), tacheController.supprimer);

router.put('/:id/affecter', authenticate, authorize(...ROLES_MANAGERS), tacheController.affecter);
router.put('/:id/auto-affecter', authenticate, authorize('membre_equipe'), tacheController.autoAffecter);
router.put('/:id/statut', authenticate, tacheController.changerStatut); // contrôle fin fait dans le contrôleur

module.exports = router;