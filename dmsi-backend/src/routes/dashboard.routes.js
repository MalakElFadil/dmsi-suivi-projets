const router = require('express').Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate, authorize, ROLES_SUIVI_PROJETS } = require('../middleware/auth.middleware');

router.get('/indicateurs', authenticate, authorize(...ROLES_SUIVI_PROJETS), dashboardController.indicateurs);
router.get('/repartition-statuts', authenticate, authorize(...ROLES_SUIVI_PROJETS), dashboardController.repartitionParStatut);
router.get('/avancement-projets', authenticate, authorize(...ROLES_SUIVI_PROJETS), dashboardController.avancementProjets);
router.get('/gantt/:id_projet', authenticate, authorize(...ROLES_SUIVI_PROJETS), dashboardController.gantt);

module.exports = router;