const { Prestation } = require('../models');
const prestationDTO = require('../DTO/prestationDTO');
const { isValidId } = require('../utils/http');

async function list(req, res) {
    const prestations = await Prestation.findAll({
        where: { actif: true },
        order: [['nom', 'ASC']]
    });
    return res.json({ prestations });
}

async function getById(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const prestation = await Prestation.findOne({
        where: { id_service: req.params.id, actif: true }
    });
    if (!prestation) {
        return res.status(404).json({ message: 'Prestation introuvable.' });
    }

    return res.json({ prestation });
}

async function create(req, res) {
    const validation = prestationDTO.validateCreate(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de prestation invalides.',
            errors: validation.errors
        });
    }

    const prestation = await Prestation.create(validation.data);
    return res.status(201).json({ prestation });
}

async function update(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const validation = prestationDTO.validateUpdate(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de prestation invalides.',
            errors: validation.errors
        });
    }

    const prestation = await Prestation.findByPk(req.params.id);
    if (!prestation) {
        return res.status(404).json({ message: 'Prestation introuvable.' });
    }

    await prestation.update(validation.data);
    return res.json({ prestation });
}

async function remove(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const prestation = await Prestation.findByPk(req.params.id);
    if (!prestation) {
        return res.status(404).json({ message: 'Prestation introuvable.' });
    }

    await prestation.destroy();
    return res.status(204).end();
}

module.exports = {
    list,
    getById,
    create,
    update,
    remove
};