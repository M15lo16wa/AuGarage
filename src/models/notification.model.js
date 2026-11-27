const { DataTypes } = require('sequelize');
const sequelize = require('../configs/database');

const Notification = sequelize.define('Notification', {
    id_notification: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },
    titre: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM(
            'GENERAL',
            'NOUVELLE_DEMANDE',
            'RENDEZ_VOUS_CONFIRME',
            'RENDEZ_VOUS_REFUSE',
            'RENDEZ_VOUS_ANNULE',
            'RENDEZ_VOUS_TERMINE'
        ),
        allowNull: false,
        defaultValue: 'GENERAL'
    },
    lu: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    date_creation: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    utilisateur_id: {
        type: DataTypes.BIGINT,
        allowNull: false
    },
    rendez_vous_id: {
        type: DataTypes.BIGINT,
        allowNull: true
    }
}, {
    tableName: 'notifications',
    timestamps: false,
    indexes: [
        {
            fields: ['utilisateur_id', 'lu']
        },
        {
            fields: ['utilisateur_id', 'date_creation']
        }
    ]
});

module.exports = Notification;