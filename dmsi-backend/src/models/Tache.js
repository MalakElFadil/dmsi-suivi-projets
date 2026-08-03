const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Tache = sequelize.define('Tache', {
  id_tache: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  // Une tâche appartient à un Projet OU à un SousProjet, jamais les deux
  // (contrainte CHECK chk_tache_conteneur_unique imposée en base)
  id_projet: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  id_sous_projet: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  titre: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  id_responsable_tache: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  type_affectation: {
    type: DataTypes.ENUM('affectee_par_responsable', 'auto_affectee'),
    allowNull: true,
  },
  date_debut: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  date_fin: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  statut: {
    type: DataTypes.ENUM('a_faire', 'en_cours', 'terminee', 'en_retard'),
    defaultValue: 'a_faire',
  },
  priorite: {
    type: DataTypes.ENUM('basse', 'moyenne', 'haute'),
    defaultValue: 'moyenne',
  },
}, {
  tableName: 'tache',
  validate: {
    // Miroir applicatif de la contrainte CHECK en base : message d'erreur clair
    // avant même d'atteindre MySQL, plutôt que de laisser remonter l'erreur SQL brute.
    unConteneurUnique() {
      const aProjet = this.id_projet !== null && this.id_projet !== undefined;
      const aSousProjet = this.id_sous_projet !== null && this.id_sous_projet !== undefined;
      if (aProjet === aSousProjet) {
        throw new Error(
          "Une tâche doit appartenir à exactement un conteneur : un projet OU un sous-projet."
        );
      }
    },
  },
});

module.exports = Tache;
