const { DisponibiliteGarage } = require('../models');
const sequelize = require('../configs/database');
const disponibiliteDTO = require('../DTO/disponibiliteDTO');
const disponibiliteService = require('../services/disponibiliteService');
const disponibiliteHebdomadaireService = require('../services/disponibiliteHebdomadaireService');
const { isValidId } = require('../utils/http');

async function list(req, res) {
    const where = { actif: true };
    if (req.query.date !== undefined) {
        if (!disponibiliteDTO.isValidDate(req.query.date)) {
            return res.status(400).json({ message: 'La date doit respecter le format AAAA-MM-JJ.' });
        }
        where.date_disponibilite = req.query.date;
    }

    const disponibilites = await DisponibiliteGarage.findAll({
        where,
        order: [['date_disponibilite', 'ASC'], ['heure_debut', 'ASC']]
    });
    return res.json({ disponibilites });
}

async function getById(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const disponibilite = await DisponibiliteGarage.findOne({
        where: { id_disponibilite: req.params.id, actif: true }
    });
    if (!disponibilite) {
        return res.status(404).json({ message: 'Disponibilité introuvable.' });
    }

    return res.json({ disponibilite });
}

async function getWeeklySchedule(_req, res) {
    const jours = await disponibiliteHebdomadaireService.getSchedule();
    return res.json({ jours });
}

async function updateWeeklySchedule(req, res) {
    const validation = disponibiliteDTO.validateWeeklySchedule(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données d’horaire invalides.',
            errors: validation.errors
        });
    }

    const jours = await disponibiliteHebdomadaireService.replaceSchedule(
        validation.data.jours
    );
    return res.json({ jours });
}

async function create(req, res) {
    const validation = disponibiliteDTO.validateCreate(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de disponibilité invalides.',
            errors: validation.errors
        });
    }

    const slots = disponibiliteService.buildHourlySlots(validation.data);
    const disponibilites = await sequelize.transaction((transaction) => (
        DisponibiliteGarage.bulkCreate(slots, { transaction, returning: true })
    ));

    if (disponibilites.length === 1) {
        return res.status(201).json({ disponibilite: disponibilites[0] });
    }

    return res.status(201).json({ disponibilites });
}

async function update(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const disponibilite = await DisponibiliteGarage.findByPk(req.params.id);
    if (!disponibilite) {
        return res.status(404).json({ message: 'Disponibilité introuvable.' });
    }

    const validation = disponibiliteDTO.validateUpdate(
        req.body,
        disponibilite.get({ plain: true })
    );
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de disponibilité invalides.',
            errors: validation.errors
        });
    }

    await disponibilite.update(validation.data);
    return res.json({ disponibilite });
}

async function remove(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const disponibilite = await DisponibiliteGarage.findByPk(req.params.id);
    if (!disponibilite) {
        return res.status(404).json({ message: 'Disponibilité introuvable.' });
    }

    await disponibilite.destroy();
    return res.status(204).end();
}

module.exports = {
    list,
    getById,
    getWeeklySchedule,
    updateWeeklySchedule,
    create,
    update,
    remove
};