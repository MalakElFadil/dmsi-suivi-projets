const router = require('express').Router();
const projetController = require('../controllers/projet.controller');
const { authenticate, authorize, ROLES_MANAGERS } = require('../middleware/auth.middleware');

router.get('/', authenticate, projetController.lister);
router.get('/:id', authenticate, projetController.recuperer);

router.post('/', authenticate, authorize(...ROLES_MANAGERS), projetController.creer);
router.put('/:id', authenticate, authorize(...ROLES_MANAGERS), projetController.modifier);
router.delete('/:id', authenticate, authorize(...ROLES_MANAGERS), projetController.supprimer);

module.exports = router;