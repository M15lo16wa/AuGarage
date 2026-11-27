const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');

const Vehicule = sequelize.define('Vehicule', {
    id_vehicule: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    marque: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    modele: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    immatriculation: {
        type: DataTypes.STRING(30),
        allowNull: false
    },
    annee: {
        type: DataTypes.SMALLINT,
        allowNull: true
    },
    utilisateur_id: {
        type: DataTypes.BIGINT,
        allowNull: false
    }
}, {
    tableName: 'vehicules',
    timestamps: false
});

module.exports = Vehicule;