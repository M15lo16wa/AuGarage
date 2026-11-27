function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validate(input, partial) {
    const errors = [];
    const body = isRecord(input) ? input : {};
    const data = {};
    const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

    if (!isRecord(input)) {
        errors.push({ field: 'body', message: 'Le corps de la requête doit être un objet.' });
    }

    for (const [field, maxLength] of [
        ['marque', 100],
        ['modele', 100],
        ['immatriculation', 30]
    ]) {
        if (!partial || has(field)) {
            const value = typeof body[field] === 'string' ? body[field].trim() : '';
            if (!value || value.length > maxLength) {
                errors.push({
                    field,
                    message: `${field} est obligatoire (${maxLength} caracteres maximum).`
                });
            } else {
                data[field] = value;
            }
        }
    }

    if (has('annee')) {
        if (
            body.annee !== null
            && (!Number.isInteger(body.annee) || body.annee < 1900 || body.annee > 2100)
        ) {
            errors.push({
                field: 'annee',
                message: 'L’annee doit être comprise entre 1900 et 2100.'
            });
        } else {
            data.annee = body.annee;
        }
    } else if (!partial) {
        data.annee = null;
    }

    if (partial && Object.keys(data).length === 0 && errors.length === 0) {
        errors.push({ field: 'body', message: 'Aucune donnee à modifier.' });
    }

    return {
        data: errors.length === 0 ? data : null,
        errors
    };
}

module.exports = {
    validateCreate: (input) => validate(input, false),
    validateUpdate: (input) => validate(input, true)
};