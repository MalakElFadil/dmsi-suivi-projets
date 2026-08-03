const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Route de test : vérifie que l'API répond
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API DMSI opérationnelle' });
});

// Route de test : vérifie la connexion à la base de données
const { sequelize } = require('./models');
app.get('/api/health/db', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok', message: 'Connexion à la base de données réussie' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Les routes métier 
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/divisions', require('./routes/division.routes'));
app.use('/api/services', require('./routes/service.routes'));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/divisions', require('./routes/division.routes'));
app.use('/api/services', require('./routes/service.routes'));
app.use('/api/equipes', require('./routes/equipe.routes'));
app.use('/api/projets', require('./routes/projet.routes'));
app.use('/api/sous-projets', require('./routes/sousProjet.routes'));
app.use('/api/taches', require('./routes/tache.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));
app.use('/api/utilisateurs', require('./routes/utilisateur.routes'));


// Gestion des routes inconnues
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Route non trouvée' });
});

module.exports = app;
