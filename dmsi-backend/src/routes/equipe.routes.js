const router = require('express').Router();
const equipeController = require('../controllers/equipe.controller');
const { authenticate, authorize, ROLES_MANAGERS } = require('../middleware/auth.middleware');

// Lecture : accessible à tout utilisateur connecté
router.get('/', authenticate, equipeController.lister);
router.get('/:id', authenticate, equipeController.recuperer);
router.get('/:id/taches', authenticate, equipeController.listerTaches);

// Écriture : réservée aux rôles managers (directeur, chef_division, chef_service, chef_equipe)
router.post('/', authenticate, authorize(...ROLES_MANAGERS), equipeController.creer);
router.put('/:id', authenticate, authorize(...ROLES_MANAGERS), equipeController.modifier);
router.delete('/:id', authenticate, authorize(...ROLES_MANAGERS), equipeController.supprimer);

// Gestion des membres
router.post('/:id/membres', authenticate, authorize(...ROLES_MANAGERS), equipeController.ajouterMembre);
router.delete('/:id/membres/:id_utilisateur', authenticate, authorize(...ROLES_MANAGERS), equipeController.retirerMembre);

module.exports = router;