const { Op } = require('sequelize');
const sequelize = require('../configs/database');
const {
    User,
    Prestation,
    Vehicule,
    DisponibiliteGarage,
    RendezVous,
    Notification,
    HistoriqueRendezVous
} = require('../models');
const rendezVousDTO = require('../DTO/rendezVousDTO');
const rendezVousService = require('../services/rendezVousService');
const { isValidId } = require('../utils/http');

const TRANSITIONS = {
    EN_ATTENTE: ['CONFIRME', 'REFUSE', 'ANNULE'],
    CONFIRME: ['ANNULE', 'TERMINE'],
    REFUSE: [],
    ANNULE: [],
    TERMINE: []
};
const appointmentIncludes = [
    { model: User, as: 'utilisateur', attributes: ['id_utilisateur', 'nom', 'prenom', 'email'] },
    { model: Vehicule, as: 'vehicule' },
    { model: Prestation, as: 'service' },
    { model: DisponibiliteGarage, as: 'disponibilite' },
    {
        model: HistoriqueRendezVous,
        as: 'historique',
        include: [{
            model: User,
            as: 'utilisateur',
            attributes: ['id_utilisateur', 'nom', 'prenom']
        }]
    }
];

function httpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function notificationForStatus(status) {
    const notifications = {
        CONFIRME: ['Rendez-vous confirmé', 'RENDEZ_VOUS_CONFIRME'],
        REFUSE: ['Rendez-vous refusé', 'RENDEZ_VOUS_REFUSE'],
        ANNULE: ['Rendez-vous annulé', 'RENDEZ_VOUS_ANNULE'],
        TERMINE: ['Rendez-vous terminé', 'RENDEZ_VOUS_TERMINE']
    };
    return notifications[status] || null;
}

async function notifyResponsables(transaction, rendezVous) {
    const responsables = await User.findAll({
        where: { role: 'RESPONSABLE', actif: true },
        attributes: ['id_utilisateur'],
        transaction
    });

    if (responsables.length) {
        await Notification.bulkCreate(
            responsables.map(({ id_utilisateur }) => ({
                titre: 'Nouvelle demande de rendez-vous',
                message: `Une demande de rendez-vous (#${rendezVous.id_rendez_vous}) a été créée.`,
                type: 'NOUVELLE_DEMANDE',
                utilisateur_id: id_utilisateur,
                rendez_vous_id: rendezVous.id_rendez_vous
            })),
            { transaction }
        );
    }
}

async function list(req, res) {
    const where = req.user.role === 'CLIENT'
        ? { utilisateur_id: req.user.id }
        : {};
    const rendezVous = await RendezVous.findAll({
        where,
        include: appointmentIncludes,
        order: [['date_demande', 'DESC']]
    });
    return res.json({ rendezVous });
}

async function getById(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const where = { id_rendez_vous: req.params.id };
    if (req.user.role === 'CLIENT') {
        where.utilisateur_id = req.user.id;
    }

    const rendezVous = await RendezVous.findOne({
        where,
        include: appointmentIncludes
    });
    if (!rendezVous) {
        return res.status(404).json({ message: 'Rendez-vous introuvable.' });
    }

    return res.json({ rendezVous });
}

async function create(req, res) {
    const validation = rendezVousDTO.validateCreate(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de rendez-vous invalides.',
            errors: validation.errors
        });
    }
    const { vehicule_id: vehiculeId, service_id: serviceId, disponibilite_id: disponibiliteId, commentaire } =
        validation.data;

    const rendezVous = await sequelize.transaction(async (transaction) => {
        const vehicule = await Vehicule.findOne({
            where: rendezVousService.buildVehicleLookup(req.user, vehiculeId),
            transaction
        });
        const prestation = await Prestation.findOne({
            where: { id_service: serviceId, actif: true },
            transaction
        });
        const disponibilite = await DisponibiliteGarage.findOne({
            where: { id_disponibilite: disponibiliteId, actif: true },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!vehicule) {
            throw httpError(404, 'Véhicule introuvable.');
        }
        if (!prestation) {
            throw httpError(404, 'Prestation introuvable ou inactive.');
        }
        if (!disponibilite) {
            throw httpError(404, 'Disponibilité introuvable ou inactive.');
        }

        const existingAppointment = await RendezVous.findOne({
            where: {
                disponibilite_id: disponibiliteId,
                statut: { [Op.in]: ['EN_ATTENTE', 'CONFIRME'] }
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (existingAppointment) {
            throw httpError(409, 'Ce créneau est déjà réservé.');
        }

        const created = await RendezVous.create({
            utilisateur_id: vehicule.utilisateur_id,
            vehicule_id: vehiculeId,
            service_id: serviceId,
            disponibilite_id: disponibiliteId,
            prix_reservation: prestation.prix,
            duree_reservation: prestation.duree_estimee,
            commentaire
        }, { transaction });

        await HistoriqueRendezVous.create({
            ancien_statut: null,
            nouveau_statut: 'EN_ATTENTE',
            rendez_vous_id: created.id_rendez_vous,
            utilisateur_id: req.user.id
        }, { transaction });
        await notifyResponsables(transaction, created);

        return RendezVous.findByPk(created.id_rendez_vous, {
            include: appointmentIncludes,
            transaction
        });
    });

    return res.status(201).json({ rendezVous });
}

async function changeStatus(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const validation = rendezVousDTO.validateStatus(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de statut invalides.',
            errors: validation.errors
        });
    }
    const body = validation.data;

    const rendezVous = await sequelize.transaction(async (transaction) => {
        // findOne sans jointure : PostgreSQL refuse FOR UPDATE sur le
        // côté nullable d'un LEFT OUTER JOIN.
        const current = await RendezVous.findOne({
            where: { id_rendez_vous: req.params.id },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!current) {
            throw httpError(404, 'Rendez-vous introuvable.');
        }
        if (!TRANSITIONS[current.statut].includes(body.statut)) {
            throw httpError(409, `Transition impossible : ${current.statut} vers ${body.statut}.`);
        }

        const ancienStatut = current.statut;
        const motifRefus = body.statut === 'REFUSE' ? body.motif_refus.trim() : null;
        await current.update({ statut: body.statut, motif_refus: motifRefus }, { transaction });
        await HistoriqueRendezVous.create({
            ancien_statut: ancienStatut,
            nouveau_statut: body.statut,
            commentaire: body.commentaire || motifRefus,
            rendez_vous_id: current.id_rendez_vous,
            utilisateur_id: req.user.id
        }, { transaction });

        const notification = notificationForStatus(body.statut);
        if (notification) {
            const disponibilite = await DisponibiliteGarage.findByPk(current.disponibilite_id, {
                attributes: ['date_disponibilite', 'heure_debut'],
                transaction
            });
            if (!disponibilite) {
                throw httpError(500, 'Créneau associé au rendez-vous introuvable.');
            }

            await Notification.create({
                titre: notification[0],
                message: `Le rendez-vous du ${disponibilite.date_disponibilite} à ${disponibilite.heure_debut} est maintenant au statut ${body.statut}.`,
                type: notification[1],
                utilisateur_id: current.utilisateur_id,
                rendez_vous_id: current.id_rendez_vous
            }, { transaction });
        }

        return RendezVous.findByPk(current.id_rendez_vous, {
            include: appointmentIncludes,
            transaction
        });
    });

    return res.json({ rendezVous });
}

async function cancel(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }
    const validation = rendezVousDTO.validateCancel(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données d’annulation invalides.',
            errors: validation.errors
        });
    }
    const body = validation.data;

    const rendezVous = await sequelize.transaction(async (transaction) => {
        const current = await RendezVous.findOne({
            where: {
                id_rendez_vous: req.params.id,
                utilisateur_id: req.user.id
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!current) {
            throw httpError(404, 'Rendez-vous introuvable.');
        }
        if (!TRANSITIONS[current.statut].includes('ANNULE')) {
            throw httpError(409, `Un rendez-vous au statut ${current.statut} ne peut pas être annulé.`);
        }

        const ancienStatut = current.statut;
        await current.update({ statut: 'ANNULE' }, { transaction });
        await HistoriqueRendezVous.create({
            ancien_statut: ancienStatut,
            nouveau_statut: 'ANNULE',
            commentaire: body.commentaire || null,
            rendez_vous_id: current.id_rendez_vous,
            utilisateur_id: req.user.id
        }, { transaction });
        await notifyResponsables(transaction, current);

        return RendezVous.findByPk(current.id_rendez_vous, {
            include: appointmentIncludes,
            transaction
        });
    });

    return res.json({ rendezVous });
}

module.exports = {
    list,
    getById,
    create,
    changeStatus,
    cancel
};