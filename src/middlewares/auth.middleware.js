const jwt = require('jsonwebtoken');
const getJwtConfig = require('../configs/jwt');
const { User } = require('../models');

const allowedRoles = new Set(['CLIENT', 'RESPONSABLE']);

async function authenticate(req, res, next) {
    const authorization = req.get('authorization');
    const match = authorization && /^Bearer ([^\s]+)$/i.exec(authorization);
    const token = match && match[1];

    if (!token) {
        return res.status(401).json({ message: 'Authentification requise.' });
    }

    let payload;
    try {
        const { secret, issuer, audience } = getJwtConfig();
        payload = jwt.verify(token, secret, { issuer, audience });
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
            return res.status(401).json({ message: 'Jeton invalide ou expiré.' });
        }

        return next(error);
    }

    if (!payload || typeof payload !== 'object' || !/^[1-9]\d*$/.test(String(payload.sub || ''))) {
        return res.status(401).json({ message: 'Jeton invalide.' });
    }

    const user = await User.findByPk(payload.sub, {
        attributes: ['id_utilisateur', 'role', 'actif']
    });
    if (!user || !user.actif || !allowedRoles.has(user.role)) {
        return res.status(401).json({ message: 'Compte utilisateur introuvable ou désactivé.' });
    }

    req.user = {
        id: String(user.id_utilisateur),
        role: user.role
    };

    return next();
}

module.exports = authenticate;