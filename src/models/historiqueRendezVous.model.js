const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');

const statutRendezVous = [
    'EN_ATTENTE',
    'CONFIRME',
    'REFUSE',
    'ANNULE',
    'TERMINE'
];

const HistoriqueRendezVous = sequelize.define('HistoriqueRendezVous', {
    id_historique: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    ancien_statut: {
        type: DataTypes.ENUM(...statutRendezVous),
        allowNull: true
    },
    nouveau_statut: {
        type: DataTypes.ENUM(...statutRendezVous),
        allowNull: false
    },
    commentaire: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    date_modification: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    rendez_vous_id: {
        type: DataTypes.BIGINT,
        allowNull: false
    },
    utilisateur_id: {
        type: DataTypes.BIGINT,
        allowNull: false
    }
}, {
    tableName: 'historique_rendez_vous',
    timestamps: false,
    indexes: [
        {
            fields: ['rendez_vous_id', 'date_modification']
        },
        {
            fields: ['utilisateur_id']
        }
    ]
});

module.exports = HistoriqueRendezVous;