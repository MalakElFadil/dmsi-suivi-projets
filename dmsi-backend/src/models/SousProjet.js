const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const SousProjet = sequelize.define('SousProjet', {
  id_sous_projet: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  id_projet: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  nom_sous_projet: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  date_debut: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  date_fin_prevue: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  date_fin_reelle: {
    type: DataTypes.DATEONLY,
    allowNull: true,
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
  tableName: 'sous_projet',
});

module.exports = SousProjet;
