const router = require('express').Router();
const equipeController = require('../controllers/equipe.controller');
const { authenticate, authorize, ROLES_MANAGERS, ROLES_SUIVI_PROJETS } = require('../middleware/auth.middleware');

router.get('/', authenticate, authorize(...ROLES_SUIVI_PROJETS), equipeController.lister);
router.get('/:id', authenticate, authorize(...ROLES_SUIVI_PROJETS), equipeController.recuperer);
router.get('/:id/taches', authenticate, authorize(...ROLES_SUIVI_PROJETS), equipeController.listerTaches);

router.post('/', authenticate, authorize(...ROLES_MANAGERS), equipeController.creer);
router.put('/:id', authenticate, authorize(...ROLES_MANAGERS), equipeController.modifier);
router.delete('/:id', authenticate, authorize(...ROLES_MANAGERS), equipeController.supprimer);

router.post('/:id/membres', authenticate, authorize(...ROLES_MANAGERS), equipeController.ajouterMembre);
router.delete('/:id/membres/:id_utilisateur', authenticate, authorize(...ROLES_MANAGERS), equipeController.retirerMembre);

module.exports = router;