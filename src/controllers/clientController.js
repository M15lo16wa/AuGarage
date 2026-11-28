const { fn, col } = require('sequelize');
const { User, RendezVous } = require('../models');
const { isValidId } = require('../utils/http');

const clientAttributes = ['id_utilisateur', 'nom', 'prenom', 'email', 'telephone', 'actif'];

async function appointmentCounts() {
    const counts = await RendezVous.findAll({
        attributes: [
            'utilisateur_id',
            [fn('COUNT', col('id_rendez_vous')), 'nombre_rendez_vous']
        ],
        group: ['utilisateur_id'],
        raw: true
    });

    return new Map(counts.map((row) => [
        String(row.utilisateur_id),
        Number(row.nombre_rendez_vous)
    ]));
}

async function list(_req, res) {
    const clients = await User.findAll({
        where: { role: 'CLIENT' },
        attributes: clientAttributes,
        order: [['nom', 'ASC'], ['prenom', 'ASC']]
    });
    const counts = await appointmentCounts();

    return res.json({
        clients: clients.map((client) => ({
            ...client.get({ plain: true }),
            nombre_rendez_vous: counts.get(String(client.id_utilisateur)) || 0
        }))
    });
}

async function getById(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const client = await User.findOne({
        where: {
            id_utilisateur: req.params.id,
            role: 'CLIENT'
        },
        attributes: clientAttributes
    });

    if (!client) {
        return res.status(404).json({ message: 'Client introuvable.' });
    }

    const nombreRendezVous = await RendezVous.count({
        where: { utilisateur_id: client.id_utilisateur }
    });

    return res.json({
        client: {
            ...client.get({ plain: true }),
            nombre_rendez_vous: nombreRendezVous
        }
    });
}

module.exports = {
    list,
    getById
};
