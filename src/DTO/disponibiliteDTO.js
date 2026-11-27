function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year
        && date.getUTCMonth() === month - 1
        && date.getUTCDate() === day;
}

function minutesSinceMidnight(value) {
    if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::00)?$/.test(value)) {
        return null;
    }

    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
}

function validateFull(input, allowRange = false) {
    const errors = [];
    const body = isRecord(input) ? input : {};
    const date = body.date_disponibilite;
    const start = minutesSinceMidnight(body.heure_debut);
    const end = minutesSinceMidnight(body.heure_fin);

    if (!isRecord(input)) {
        errors.push({ field: 'body', message: 'Le corps de la requête doit être un objet.' });
    }
    if (!isValidDate(date)) {
        errors.push({ field: 'date_disponibilite', message: 'La date doit respecter le format AAAA-MM-JJ.' });
    }
    if (start === null) {
        errors.push({ field: 'heure_debut', message: 'Heure de début invalide.' });
    }
    if (end === null) {
        errors.push({ field: 'heure_fin', message: 'Heure de fin invalide.' });
    }
    const duration = start !== null && end !== null ? end - start : null;
    const invalidDuration = duration !== null && (
        allowRange
            ? duration <= 0 || duration % 60 !== 0
            : duration !== 60
    );
    if (start !== null && end !== null && (end > 23 * 60 || invalidDuration)) {
        errors.push({
            field: 'heure_fin',
            message: allowRange
                ? 'La plage doit être une succession de créneaux d’une heure et se terminer au plus tard à 23:00.'
                : 'Un créneau doit durer exactement une heure et se terminer au plus tard à 23:00.'
        });
    }
    if (body.actif !== undefined && typeof body.actif !== 'boolean') {
        errors.push({ field: 'actif', message: 'Le champ actif doit être un booléen.' });
    }

    return {
        data: errors.length === 0
            ? {
                date_disponibilite: date,
                heure_debut: body.heure_debut,
                heure_fin: body.heure_fin,
                ...(body.actif === undefined ? {} : { actif: body.actif })
            }
            : null,
        errors
    };
}

function validateCreate(input) {
    return validateFull(input, true);
}

function validateUpdate(input, current) {
    const errors = [];
    if (!isRecord(input)) {
        return {
            data: null,
            errors: [{ field: 'body', message: 'Le corps de la requête doit être un objet.' }]
        };
    }

    const updatableFields = ['date_disponibilite', 'heure_debut', 'heure_fin', 'actif'];
    const changesRequested = updatableFields.some((field) => (
        Object.prototype.hasOwnProperty.call(input, field)
    ));
    if (!changesRequested) {
        return {
            data: null,
            errors: [{ field: 'body', message: 'Aucune donnée à modifier.' }]
        };
    }

    const merged = { ...current, ...input };
    const validation = validateFull(merged);
    if (validation.errors.length) {
        return validation;
    }

    const data = {};
    for (const field of updatableFields) {
        if (Object.prototype.hasOwnProperty.call(input, field)) {
            data[field] = validation.data[field];
        }
    }

    return { data, errors };
}

module.exports = {
    isValidDate,
    validateCreate,
    validateUpdate
};
