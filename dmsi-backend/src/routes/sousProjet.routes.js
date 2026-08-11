const router = require('express').Router();
const sousProjetController = require('../controllers/sousProjet.controller');
const { authenticate, authorize, ROLES_MANAGERS, ROLES_SUIVI_PROJETS } = require('../middleware/auth.middleware');

router.get('/', authenticate, authorize(...ROLES_SUIVI_PROJETS), sousProjetController.lister);
router.get('/:id', authenticate, authorize(...ROLES_SUIVI_PROJETS), sousProjetController.recuperer);

router.post('/', authenticate, authorize(...ROLES_MANAGERS), sousProjetController.creer);
router.put('/:id', authenticate, authorize(...ROLES_MANAGERS), sousProjetController.modifier);
router.delete('/:id', authenticate, authorize(...ROLES_MANAGERS), sousProjetController.supprimer);

module.exports = router;