const { Notification } = require('../models');
const { isValidId } = require('../utils/http');

async function list(req, res) {
    const notifications = await Notification.findAll({
        where: { utilisateur_id: req.user.id },
        order: [['date_creation', 'DESC']]
    });
    return res.json({ notifications });
}

async function markRead(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const notification = await Notification.findOne({
        where: {
            id_notification: req.params.id,
            utilisateur_id: req.user.id
        }
    });
    if (!notification) {
        return res.status(404).json({ message: 'Notification introuvable.' });
    }

    if (!notification.lu) {
        await notification.update({ lu: true });
    }
    return res.json({ notification });
}

async function markAllRead(req, res) {
    const [updatedCount] = await Notification.update(
        { lu: true },
        {
            where: {
                utilisateur_id: req.user.id,
                lu: false
            }
        }
    );
    return res.json({ updatedCount });
}

module.exports = {
    list,
    markRead,
    markAllRead
};