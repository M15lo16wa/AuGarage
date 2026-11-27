const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');

const Prestation = sequelize.define('Prestation', {
    id_service: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    nom: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    prix: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    duree_estimee: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    actif: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    },
    date_creation: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'services',
    timestamps: false
});

module.exports = Prestation;