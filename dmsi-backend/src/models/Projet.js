const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Projet = sequelize.define('Projet', {
  id_projet: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nom_projet: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  // Un grand projet n'a pas de date de fin propre (voir cahier des charges)
  date_debut: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  statut: {
    type: DataTypes.ENUM('planifie', 'en_cours', 'en_retard', 'termine'),
    defaultValue: 'planifie',
  },
  pourcentage_avancement: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0.0,
  },
  id_equipe: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'projet',
});

module.exports = Projet;
