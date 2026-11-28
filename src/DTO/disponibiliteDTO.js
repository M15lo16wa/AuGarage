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

function normalizeTime(value) {
    return typeof value === 'string' ? value.slice(0, 5) : value;
}

/**
 * Valide l'horaire hebdomadaire complet du garage.
 *
 * Le corps attendu est `{ jours: [{ jour_semaine, actif, creneaux }] }`
 * avec les sept jours (0 = dimanche … 6 = samedi). Chaque plage doit être
 * une succession de créneaux d'une heure, sans chevauchement.
 */
function validateWeeklySchedule(input) {
    const errors = [];
    const body = isRecord(input) ? input : {};
    const jours = body.jours;

    if (!isRecord(input)) {
        errors.push({ field: 'body', message: 'Le corps de la requête doit être un objet.' });
    }
    if (!Array.isArray(jours) || jours.length !== 7) {
        errors.push({
            field: 'jours',
            message: 'Les sept jours de la semaine doivent être fournis.'
        });
        return { data: null, errors };
    }

    const seenDays = new Set();
    const data = [];

    jours.forEach((jour, index) => {
        if (!isRecord(jour)) {
            errors.push({ field: `jours[${index}]`, message: 'Jour invalide.' });
            return;
        }

        const jourSemaine = Number(jour.jour_semaine);
        if (!Number.isInteger(jourSemaine) || jourSemaine < 0 || jourSemaine > 6) {
            errors.push({
                field: `jours[${index}].jour_semaine`,
                message: 'Le jour doit être un entier entre 0 (dimanche) et 6 (samedi).'
            });
            return;
        }
        if (seenDays.has(jourSemaine)) {
            errors.push({
                field: `jours[${index}].jour_semaine`,
                message: 'Chaque jour de la semaine doit apparaître une seule fois.'
            });
            return;
        }
        seenDays.add(jourSemaine);

        const actif = jour.actif === undefined ? true : jour.actif;
        if (typeof actif !== 'boolean') {
            errors.push({
                field: `jours[${index}].actif`,
                message: 'Le champ actif doit être un booléen.'
            });
        }

        const creneaux = jour.creneaux === undefined ? [] : jour.creneaux;
        if (!Array.isArray(creneaux)) {
            errors.push({
                field: `jours[${index}].creneaux`,
                message: 'Les créneaux doivent être une liste.'
            });
            return;
        }

        const normalizedSlots = [];
        const ranges = [];

        creneaux.forEach((creneau, slotIndex) => {
            if (!isRecord(creneau)) {
                errors.push({
                    field: `jours[${index}].creneaux[${slotIndex}]`,
                    message: 'Créneau invalide.'
                });
                return;
            }

            const start = minutesSinceMidnight(creneau.heure_debut);
            const end = minutesSinceMidnight(creneau.heure_fin);

            if (start === null) {
                errors.push({
                    field: `jours[${index}].creneaux[${slotIndex}].heure_debut`,
                    message: 'Heure de début invalide.'
                });
                return;
            }
            if (end === null) {
                errors.push({
                    field: `jours[${index}].creneaux[${slotIndex}].heure_fin`,
                    message: 'Heure de fin invalide.'
                });
                return;
            }
            if (end <= start || (end - start) % 60 !== 0 || end > 23 * 60) {
                errors.push({
                    field: `jours[${index}].creneaux[${slotIndex}].heure_fin`,
                    message: 'Une plage doit être une succession de créneaux d’une heure et se terminer au plus tard à 23:00.'
                });
                return;
            }

            normalizedSlots.push({
                heure_debut: normalizeTime(creneau.heure_debut),
                heure_fin: normalizeTime(creneau.heure_fin)
            });
            ranges.push([start, end]);
        });

        ranges.sort((left, right) => left[0] - right[0]);
        for (let rangeIndex = 1; rangeIndex < ranges.length; rangeIndex += 1) {
            if (ranges[rangeIndex][0] < ranges[rangeIndex - 1][1]) {
                errors.push({
                    field: `jours[${index}].creneaux`,
                    message: 'Les créneaux d’un même jour ne doivent pas se chevaucher.'
                });
                break;
            }
        }

        data.push({
            jour_semaine: jourSemaine,
            actif,
            creneaux: normalizedSlots
        });
    });

    if (seenDays.size !== 7) {
        errors.push({
            field: 'jours',
            message: 'Chaque jour de la semaine doit apparaître une seule fois.'
        });
    }

    return {
        data: errors.length === 0
            ? { jours: data.sort((left, right) => left.jour_semaine - right.jour_semaine) }
            : null,
        errors
    };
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
    validateUpdate,
    validateWeeklySchedule
};
