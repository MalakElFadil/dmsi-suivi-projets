const router = require('express').Router();
const tacheController = require('../controllers/tache.controller');
const { authenticate, authorize, ROLES_MANAGERS, ROLES_SUIVI_PROJETS } = require('../middleware/auth.middleware');

router.get('/', authenticate, authorize(...ROLES_SUIVI_PROJETS), tacheController.lister);
router.get('/:id', authenticate, authorize(...ROLES_SUIVI_PROJETS), tacheController.recuperer);

router.post('/', authenticate, authorize(...ROLES_MANAGERS), tacheController.creer);
router.put('/:id', authenticate, authorize(...ROLES_MANAGERS), tacheController.modifier);
router.delete('/:id', authenticate, authorize(...ROLES_MANAGERS), tacheController.supprimer);

router.put('/:id/affecter', authenticate, authorize(...ROLES_MANAGERS), tacheController.affecter);
router.put('/:id/auto-affecter', authenticate, authorize('membre_equipe'), tacheController.autoAffecter);
router.put('/:id/statut', authenticate, authorize(...ROLES_SUIVI_PROJETS), tacheController.changerStatut);

module.exports = router;