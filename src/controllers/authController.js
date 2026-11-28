const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const sequelize = require('../configs/database');
const getJwtConfig = require('../configs/jwt');
const { User, Notification, HistoriqueRendezVous, RendezVous, Vehicule } = require('../models');
const authDTO = require('../DTO/authDTO');
const { isValidId } = require('../utils/http');

function publicUser(user) {
    return authDTO.toPublicUser(user);
}

function createAccessToken(user) {
    const { secret, issuer, audience } = getJwtConfig();

    return jwt.sign(
        { role: user.role },
        secret,
        {
            subject: String(user.id_utilisateur),
            issuer,
            audience,
            expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        }
    );
}

async function createAccount(req, res, role) {
    const validation = authDTO.validateRegister(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données d’inscription invalides.',
            errors: validation.errors
        });
    }
    const { nom, prenom, email, mot_de_passe: password } = validation.data;

    getJwtConfig();

    const existingUser = await User.findOne({
        where: sequelize.where(
            sequelize.fn('lower', sequelize.col('email')),
            email
        )
    });

    if (existingUser) {
        return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée.' });
    }

    const rounds = Number(process.env.BCRYPT_ROUNDS || 12);
    if (!Number.isInteger(rounds) || rounds < 4 || rounds > 15) {
        throw new Error('BCRYPT_ROUNDS must be an integer between 4 and 15.');
    }

    const user = await User.create({
        nom,
        prenom,
        email,
        mot_de_passe: await bcrypt.hash(password, rounds),
        role
    });

    return res.status(201).json({
        user: publicUser(user),
        token: createAccessToken(user)
    });
}

async function register(req, res) {
    return createAccount(req, res, 'CLIENT');
}

async function registerResponsable(req, res) {
    return createAccount(req, res, 'RESPONSABLE');
}

async function login(req, res) {
    const validation = authDTO.validateLogin(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de connexion invalides.',
            errors: validation.errors
        });
    }
    const { email, mot_de_passe: password } = validation.data;

    const user = await User.findOne({
        where: sequelize.where(
            sequelize.fn('lower', sequelize.col('email')),
            email
        )
    });

    if (!user || !user.actif || !(await bcrypt.compare(password, user.mot_de_passe))) {
        return res.status(401).json({ message: 'Identifiants invalides.' });
    }

    return res.json({
        user: publicUser(user),
        token: createAccessToken(user)
    });
}

async function getCurrentUser(req, res) {
    const user = await User.findByPk(req.user.id);

    if (!user || !user.actif) {
        return res.status(401).json({ message: 'Compte utilisateur introuvable ou désactivé.' });
    }

    return res.json({ user: publicUser(user) });
}

async function updateCurrentUser(req, res) {
    const validation = authDTO.validateProfileUpdate(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de profil invalides.',
            errors: validation.errors
        });
    }

    const user = await User.findByPk(req.user.id);
    if (!user || !user.actif) {
        return res.status(401).json({ message: 'Compte utilisateur introuvable ou désactivé.' });
    }

    if (
        validation.data.email
        && validation.data.email !== String(user.email).toLowerCase()
    ) {
        const existingUser = await User.findOne({
            where: sequelize.where(
                sequelize.fn('lower', sequelize.col('email')),
                validation.data.email
            )
        });

        if (
            existingUser
            && String(existingUser.id_utilisateur) !== String(user.id_utilisateur)
        ) {
            return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée.' });
        }
    }

    await user.update(validation.data);
    return res.json({ user: publicUser(user) });
}

async function updateUserStatus(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const validation = authDTO.validateAccountStatus(req.body);
    if (validation.errors.length) {
        return res.status(400).json({
            message: 'Données de statut du compte invalides.',
            errors: validation.errors
        });
    }

    const user = await User.findByPk(req.params.id);
    if (!user || user.role !== 'CLIENT') {
        return res.status(404).json({ message: 'Compte client introuvable.' });
    }

    await user.update({ actif: validation.data.actif });
    return res.json({ user: publicUser(user) });
}

async function deleteUser(req, res) {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    const deleted = await sequelize.transaction(async (transaction) => {
        const user = await User.findOne({
            where: {
                id_utilisateur: req.params.id,
                role: 'CLIENT'
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!user) {
            return false;
        }

        const userId = user.id_utilisateur;
        const appointments = await RendezVous.findAll({
            where: { utilisateur_id: userId },
            attributes: ['id_rendez_vous'],
            raw: true,
            transaction
        });
        const appointmentIds = appointments.map(({ id_rendez_vous }) => id_rendez_vous);

        if (appointmentIds.length) {
            await Notification.destroy({
                where: { rendez_vous_id: { [Op.in]: appointmentIds } },
                transaction
            });
            await HistoriqueRendezVous.destroy({
                where: { rendez_vous_id: { [Op.in]: appointmentIds } },
                transaction
            });
        }

        await Notification.destroy({
            where: { utilisateur_id: userId },
            transaction
        });
        await HistoriqueRendezVous.destroy({
            where: { utilisateur_id: userId },
            transaction
        });
        await RendezVous.destroy({
            where: { utilisateur_id: userId },
            transaction
        });
        await Vehicule.destroy({
            where: { utilisateur_id: userId },
            transaction
        });
        await user.destroy({ transaction });
        return true;
    });

    if (!deleted) {
        return res.status(404).json({ message: 'Compte client introuvable.' });
    }

    return res.json({ message: 'Compte client supprimé.' });
}

function logout(_req, res) {
    return res.json({
        message: 'Déconnexion réussie. Supprimez le jeton du stockage côté client.'
    });
}

module.exports = {
    register,
    registerResponsable,
    login,
    getCurrentUser,
    updateCurrentUser,
    updateUserStatus,
    deleteUser,
    logout
};