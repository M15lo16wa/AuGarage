const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');

const DisponibiliteGarage = sequelize.define('DisponibiliteGarage', {
    id_disponibilite: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    date_disponibilite: {
        type: DataTypes.DATEONLY,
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
    tableName: 'disponibilites_garage',
    timestamps: false,
    indexes: [
        {
            unique: true,
            fields: ['date_disponibilite', 'heure_debut']
        },
        {
            fields: ['date_disponibilite']
        }
    ]
});

module.exports = DisponibiliteGarage;