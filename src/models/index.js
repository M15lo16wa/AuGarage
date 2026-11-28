const User = require('./user.model');
const Prestation = require('./prestation.model');
const Vehicule = require('./vehicule.model');
const DisponibiliteGarage = require('./disponibiliteGarage.model');
const DisponibiliteHebdomadaire = require('./disponibiliteHebdomadaire.model');
const RendezVous = require('./rendezVous.model');
const Notification = require('./notification.model');
const HistoriqueRendezVous = require('./historiqueRendezVous.model');

User.hasMany(Vehicule, {
    foreignKey: 'utilisateur_id',
    as: 'vehicules',
    onDelete: 'RESTRICT'
});
Vehicule.belongsTo(User, {
    foreignKey: 'utilisateur_id',
    as: 'utilisateur'
});

User.hasMany(RendezVous, {
    foreignKey: 'utilisateur_id',
    as: 'rendezVous',
    onDelete: 'RESTRICT'
});
RendezVous.belongsTo(User, {
    foreignKey: 'utilisateur_id',
    as: 'utilisateur'
});

Vehicule.hasMany(RendezVous, {
    foreignKey: 'vehicule_id',
    as: 'rendezVous',
    onDelete: 'RESTRICT'
});
RendezVous.belongsTo(Vehicule, {
    foreignKey: 'vehicule_id',
    as: 'vehicule'
});

Prestation.hasMany(RendezVous, {
    foreignKey: 'service_id',
    as: 'rendezVous',
    onDelete: 'RESTRICT'
});
RendezVous.belongsTo(Prestation, {
    foreignKey: 'service_id',
    as: 'service'
});

DisponibiliteGarage.hasMany(RendezVous, {
    foreignKey: 'disponibilite_id',
    as: 'rendezVous',
    onDelete: 'RESTRICT'
});
RendezVous.belongsTo(DisponibiliteGarage, {
    foreignKey: 'disponibilite_id',
    as: 'disponibilite'
});

User.hasMany(Notification, {
    foreignKey: 'utilisateur_id',
    as: 'notifications',
    onDelete: 'CASCADE'
});
Notification.belongsTo(User, {
    foreignKey: 'utilisateur_id',
    as: 'utilisateur'
});

RendezVous.hasMany(Notification, {
    foreignKey: 'rendez_vous_id',
    as: 'notifications',
    onDelete: 'SET NULL'
});
Notification.belongsTo(RendezVous, {
    foreignKey: 'rendez_vous_id',
    as: 'rendezVous'
});

RendezVous.hasMany(HistoriqueRendezVous, {
    foreignKey: 'rendez_vous_id',
    as: 'historique',
    onDelete: 'RESTRICT'
});
HistoriqueRendezVous.belongsTo(RendezVous, {
    foreignKey: 'rendez_vous_id',
    as: 'rendezVous'
});

User.hasMany(HistoriqueRendezVous, {
    foreignKey: 'utilisateur_id',
    as: 'historiqueRendezVous',
    onDelete: 'RESTRICT'
});
HistoriqueRendezVous.belongsTo(User, {
    foreignKey: 'utilisateur_id',
    as: 'utilisateur'
});

module.exports = {
    User,
    Prestation,
    Vehicule,
    DisponibiliteGarage,
    DisponibiliteHebdomadaire,
    RendezVous,
    Notification,
    HistoriqueRendezVous
};
