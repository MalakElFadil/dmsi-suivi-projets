require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 5000;

async function demarrer() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connexion à la base de données MySQL établie avec succès.');

    app.listen(PORT, () => {
      console.log(`🚀 Serveur DMSI démarré sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Impossible de se connecter à la base de données :', error.message);
    process.exit(1);
  }
}

demarrer();
