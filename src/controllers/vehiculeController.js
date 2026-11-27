const { Vehicule } = require('../models');
const vehiculeDTO = require('../DTO/vehiculeDTO');
const { isValidId } = require('../utils/http');

async function list(req, res) {
    const vehicules = await Vehicule.findAll({
        where: { utilisateur_id: req.user.id },
        order: [['id_vehicule', 'DESC']]
    });
    return res.json({ vehicules });
}

async function getById(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const vehicule = await Vehicule.findOne({
        where: {
            id_vehicule: req.params.id,
            utilisateur_id: req.user.id
        }
    });
    if (!vehicule) {
        return res.status(404).json({ message: 'Véhicule introuvable.' });
    }

    return res.json({ vehicule });
}

async function create(req, res) {
    const validation = vehiculeDTO.validateCreate(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de véhicule invalides.',
            errors: validation.errors
        });
    }

    const vehicule = await Vehicule.create({
        ...validation.data,
        utilisateur_id: req.user.id
    });
    return res.status(201).json({ vehicule });
}

async function update(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const validation = vehiculeDTO.validateUpdate(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de véhicule invalides.',
            errors: validation.errors
        });
    }

    const vehicule = await Vehicule.findOne({
        where: {
            id_vehicule: req.params.id,
            utilisateur_id: req.user.id
        }
    });
    if (!vehicule) {
        return res.status(404).json({ message: 'Véhicule introuvable.' });
    }

    await vehicule.update(validation.data);
    return res.json({ vehicule });
}

async function remove(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const vehicule = await Vehicule.findOne({
        where: {
            id_vehicule: req.params.id,
            utilisateur_id: req.user.id
        }
    });
    if (!vehicule) {
        return res.status(404).json({ message: 'Véhicule introuvable.' });
    }

    await vehicule.destroy();
    return res.status(204).end();
}

module.exports = {
    list,
    getById,
    create,
    update,
    remove
};