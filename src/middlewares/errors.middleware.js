const {
    ValidationError,
    UniqueConstraintError,
    ForeignKeyConstraintError,
    ExclusionConstraintError
} = require('sequelize');

function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof ValidationError) {
        return res.status(400).json({
            message: 'Données invalides.',
            errors: error.errors.map(({ path, message }) => ({ field: path, message }))
        });
    }

    if (error instanceof UniqueConstraintError || error instanceof ExclusionConstraintError) {
        return res.status(409).json({ message: 'Une ressource avec ces données existe déjà.' });
    }

    if (error instanceof ForeignKeyConstraintError) {
        return res.status(409).json({ message: 'La ressource est liée à des données existantes.' });
    }

    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
        ? error.status
        : 500;

    if (status >= 500) {
        console.error(error);
    }

    return res.status(status).json({
        message: status === 500 ? 'Erreur interne du serveur.' : error.message
    });
}

module.exports = errorHandler;