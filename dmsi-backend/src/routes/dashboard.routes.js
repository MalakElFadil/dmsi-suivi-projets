const router = require('express').Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Toutes en lecture seule, accessibles à tout utilisateur connecté
router.get('/indicateurs', authenticate, dashboardController.indicateurs);
router.get('/repartition-statuts', authenticate, dashboardController.repartitionParStatut);
router.get('/avancement-projets', authenticate, dashboardController.avancementProjets);
router.get('/gantt/:id_projet', authenticate, dashboardController.gantt);

module.exports = router;