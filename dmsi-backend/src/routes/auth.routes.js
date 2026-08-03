const router = require('express').Router();
const authController = require('../controllers/auth.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Connexion : accessible à tous
router.post('/login', authController.connexion);

// Création de compte : réservée à l'administrateur
router.post('/register', authenticate, authorize('administrateur'), authController.creerCompte);

// Profil de l'utilisateur connecté
router.get('/me', authenticate, authController.profil);

module.exports = router;
