const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');

const RendezVous = sequelize.define('RendezVous', {
    id_rendez_vous: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    date_demande: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    statut: {
        type: DataTypes.ENUM(
            'EN_ATTENTE',
            'CONFIRME',
            'REFUSE',
            'ANNULE',
            'TERMINE'
        ),
        allowNull: false,
        defaultValue: 'EN_ATTENTE'
    },
    commentaire: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    motif_refus: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    prix_reservation: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    duree_reservation: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    utilisateur_id: {
        type: DataTypes.BIGINT,
        allowNull: false
    },
    vehicule_id: {
        type: DataTypes.BIGINT,
        allowNull: false
    },
    service_id: {
        type: DataTypes.BIGINT,
        allowNull: false
    },
    disponibilite_id: {
        type: DataTypes.BIGINT,
        allowNull: false
    }
}, {
    tableName: 'rendez_vous',
    timestamps: false,
    indexes: [
        { fields: ['statut'] },
        { fields: ['utilisateur_id'] },
        { fields: ['vehicule_id'] },
        { fields: ['service_id'] },
        { fields: ['disponibilite_id'] },
        { fields: ['date_demande'] }
    ]
});

module.exports = RendezVous;