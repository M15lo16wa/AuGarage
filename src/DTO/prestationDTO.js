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

    if (!partial || has('nom')) {
        const nom = typeof body.nom === 'string' ? body.nom.trim() : '';
        if (!nom || nom.length > 150) {
            errors.push({ field: 'nom', message: 'Le nom est obligatoire (150 caractères maximum).' });
        } else {
            data.nom = nom;
        }
    }

    if (!partial || has('prix')) {
        const prix = typeof body.prix === 'number' ? body.prix : Number(body.prix);
        if (!Number.isFinite(prix) || prix <= 0 || prix > 99999999.99) {
            errors.push({
                field: 'prix',
                message: 'Le prix doit être positif et inférieur ou égal à 99999999.99.'
            });
        } else {
            data.prix = prix;
        }
    }

    if (!partial || has('duree_estimee')) {
        if (
            !Number.isInteger(body.duree_estimee)
            || body.duree_estimee < 1
            || body.duree_estimee > 60
        ) {
            errors.push({
                field: 'duree_estimee',
                message: 'La durée doit être un entier compris entre 1 et 60.'
            });
        } else {
            data.duree_estimee = body.duree_estimee;
        }
    }

    if (has('description')) {
        if (body.description !== null && typeof body.description !== 'string') {
            errors.push({
                field: 'description',
                message: 'La description doit être une chaîne de caractères ou null.'
            });
        } else {
            data.description = body.description;
        }
    } else if (!partial) {
        data.description = null;
    }

    if (has('actif')) {
        if (typeof body.actif !== 'boolean') {
            errors.push({ field: 'actif', message: 'Le champ actif doit être un booléen.' });
        } else {
            data.actif = body.actif;
        }
    }

    if (partial && Object.keys(data).length === 0 && errors.length === 0) {
        errors.push({ field: 'body', message: 'Aucune donnée à modifier.' });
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