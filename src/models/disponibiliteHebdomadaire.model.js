const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');

/**
 * Horaire d'ouverture hebdomadaire du garage.
 *
 * Chaque ligne décrit une plage horaire (par exemple 08:00-12:00) pour un
 * jour de la semaine (0 = dimanche … 6 = samedi). Les créneaux concrets
 * d'une date donnée sont générés à partir de cet horaire.
 */
const DisponibiliteHebdomadaire = sequelize.define('DisponibiliteHebdomadaire', {
    id_disponibilite_hebdomadaire: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    jour_semaine: {
        type: DataTypes.SMALLINT,
        allowNull: false
    },
    heure_debut: {
        type: DataTypes.TIME,
        allowNull: false
    },
    heure_fin: {
        type: DataTypes.TIME,
        allowNull: false
    },
    actif: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }
}, {
    tableName: 'disponibilites_hebdomadaires',
    timestamps: false,
    indexes: [
        {
            unique: true,
            fields: ['jour_semaine', 'heure_debut']
        },
        {
            fields: ['jour_semaine']
        }
    ]
});

module.exports = DisponibiliteHebdomadaire;
