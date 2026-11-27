const { isValidId } = require('../utils/http');

const STATUTS = ['EN_ATTENTE', 'CONFIRME', 'REFUSE', 'ANNULE', 'TERMINE'];

function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeId(value) {
    if (typeof value === 'string' && isValidId(value)) {
        return value;
    }
    if (Number.isSafeInteger(value) && value > 0) {
        return String(value);
    }
    return null;
}

function validateCreate(input) {
    const errors = [];
    const body = isRecord(input) ? input : {};
    const vehiculeId = normalizeId(body.vehicule_id);
    const serviceId = normalizeId(body.service_id);
    const disponibiliteId = normalizeId(body.disponibilite_id);

    if (!isRecord(input)) {
        errors.push({ field: 'body', message: 'Le corps de la requête doit être un objet.' });
    }
    if (!vehiculeId) {
        errors.push({
            field: 'vehicule_id',
            message: 'Identifiant de véhicule invalide ou manquant (id_vehicule numérique attendu).'
        });
    }
    if (!serviceId) {
        errors.push({
            field: 'service_id',
            message: 'Identifiant de prestation invalide ou manquant (id_service numérique attendu).'
        });
    }
    if (!disponibiliteId) {
        errors.push({
            field: 'disponibilite_id',
            message: 'Identifiant de disponibilité invalide ou manquant (id_disponibilite numérique attendu).'
        });
    }

    const commentaire = body.commentaire === undefined ? null : body.commentaire;
    if (commentaire !== null && (
        typeof commentaire !== 'string'
        || commentaire.length > 2000
    )) {
        errors.push({ field: 'commentaire', message: 'Le commentaire ne peut pas dépasser 2000 caractères.' });
    }

    return {
        data: errors.length === 0
            ? {
                vehicule_id: vehiculeId,
                service_id: serviceId,
                disponibilite_id: disponibiliteId,
                commentaire
            }
            : null,
        errors
    };
}

function validateStatus(input) {
    const errors = [];
    const body = isRecord(input) ? input : {};

    if (!isRecord(input)) {
        errors.push({ field: 'body', message: 'Le corps de la requête doit être un objet.' });
    }
    if (!STATUTS.includes(body.statut)) {
        errors.push({ field: 'statut', message: 'Statut de rendez-vous invalide.' });
    }
    if (body.statut === 'REFUSE' && (
        typeof body.motif_refus !== 'string'
        || !body.motif_refus.trim()
        || body.motif_refus.trim().length > 1000
    )) {
        errors.push({
            field: 'motif_refus',
            message: 'Un motif de refus (1000 caractères maximum) est requis.'
        });
    }

    const commentaire = body.commentaire === undefined ? null : body.commentaire;
    if (commentaire !== null && (
        typeof commentaire !== 'string'
        || commentaire.length > 2000
    )) {
        errors.push({ field: 'commentaire', message: 'Le commentaire ne peut pas dépasser 2000 caractères.' });
    }

    return {
        data: errors.length === 0
            ? {
                statut: body.statut,
                motif_refus: body.statut === 'REFUSE' ? body.motif_refus.trim() : null,
                commentaire
            }
            : null,
        errors
    };
}

function validateCancel(input) {
    const errors = [];
    const body = input === undefined || input === null
        ? {}
        : isRecord(input) ? input : {};
    const commentaire = body.commentaire === undefined ? null : body.commentaire;

    if (input !== undefined && input !== null && !isRecord(input)) {
        errors.push({ field: 'body', message: 'Le corps de la requête doit être un objet.' });
    }
    if (commentaire !== null && (
        typeof commentaire !== 'string'
        || commentaire.length > 2000
    )) {
        errors.push({ field: 'commentaire', message: 'Le commentaire ne peut pas dépasser 2000 caractères.' });
    }

    return {
        data: errors.length === 0 ? { commentaire } : null,
        errors
    };
}

module.exports = {
    validateCreate,
    validateStatus,
    validateCancel
};