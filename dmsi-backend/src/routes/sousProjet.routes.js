const router = require('express').Router();
const sousProjetController = require('../controllers/sousProjet.controller');
const { authenticate, authorize, ROLES_MANAGERS } = require('../middleware/auth.middleware');

router.get('/', authenticate, sousProjetController.lister);
router.get('/:id', authenticate, sousProjetController.recuperer);

router.post('/', authenticate, authorize(...ROLES_MANAGERS), sousProjetController.creer);
router.put('/:id', authenticate, authorize(...ROLES_MANAGERS), sousProjetController.modifier);
router.delete('/:id', authenticate, authorize(...ROLES_MANAGERS), sousProjetController.supprimer);

module.exports = router;