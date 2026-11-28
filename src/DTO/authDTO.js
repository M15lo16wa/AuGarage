const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateRegister(input) {
    const errors = [];
    const body = isRecord(input) ? input : {};
    const nom = typeof body.nom === 'string' ? body.nom.trim() : '';
    const prenom = typeof body.prenom === 'string' ? body.prenom.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = body.mot_de_passe;
    const confirmationPassword = body.confirmation_mot_de_passe;

    if (!isRecord(input)) {
        errors.push({ field: 'body', message: 'Le corps de la requête doit être un objet.' });
    }
    if (!nom || nom.length > 100) {
        errors.push({ field: 'nom', message: 'Le nom est obligatoire (100 caractères maximum).' });
    }
    if (!prenom || prenom.length > 100) {
        errors.push({ field: 'prenom', message: 'Le prénom est obligatoire (100 caractères maximum).' });
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 255) {
        errors.push({ field: 'email', message: 'Adresse e-mail invalide.' });
    }
    if (
        typeof password !== 'string'
        || password.length < 8
        || Buffer.byteLength(password, 'utf8') > 72
    ) {
        errors.push({
            field: 'mot_de_passe',
            message: 'Le mot de passe doit contenir au moins 8 caractères et au maximum 72 octets.'
        });
    }
    if (typeof confirmationPassword !== 'string' || confirmationPassword !== password) {
        errors.push({
            field: 'confirmation_mot_de_passe',
            message: 'Les mots de passe ne correspondent pas.'
        });
    }

    return {
        data: errors.length === 0
            ? {
                nom,
                prenom,
                email,
                mot_de_passe: password
            }
            : null,
        errors
    };
}

function validateLogin(input) {
    const errors = [];
    const body = isRecord(input) ? input : {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = body.mot_de_passe;

    if (!isRecord(input)) {
        errors.push({ field: 'body', message: 'Le corps de la requête doit être un objet.' });
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 255) {
        errors.push({ field: 'email', message: 'Adresse e-mail invalide.' });
    }
    if (
        typeof password !== 'string'
        || !password
        || Buffer.byteLength(password, 'utf8') > 72
    ) {
        errors.push({ field: 'mot_de_passe', message: 'Mot de passe requis (72 octets maximum).' });
    }

    return {
        data: errors.length === 0 ? { email, mot_de_passe: password } : null,
        errors
    };
}

function validateProfileUpdate(input) {
    const errors = [];
    const body = isRecord(input) ? input : {};
    const data = {};
    const has = (field) => Object.prototype.hasOwnProperty.call(body, field);

    if (!isRecord(input)) {
        errors.push({ field: 'body', message: 'Le corps de la requête doit être un objet.' });
    }
    if (!has('nom') && !has('prenom') && !has('email') && !has('telephone')) {
        errors.push({ field: 'body', message: 'Aucune donnée à modifier.' });
    }

    if (has('nom')) {
        const nom = typeof body.nom === 'string' ? body.nom.trim() : '';
        if (!nom || nom.length > 100) {
            errors.push({ field: 'nom', message: 'Le nom est obligatoire (100 caractères maximum).' });
        } else {
            data.nom = nom;
        }
    }

    if (has('prenom')) {
        const prenom = typeof body.prenom === 'string' ? body.prenom.trim() : '';
        if (!prenom || prenom.length > 100) {
            errors.push({ field: 'prenom', message: 'Le prénom est obligatoire (100 caractères maximum).' });
        } else {
            data.prenom = prenom;
        }
    }

    if (has('email')) {
        const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
        if (!EMAIL_PATTERN.test(email) || email.length > 255) {
            errors.push({ field: 'email', message: 'Adresse e-mail invalide.' });
        } else {
            data.email = email;
        }
    }

    if (has('telephone')) {
        if (body.telephone !== null && typeof body.telephone !== 'string') {
            errors.push({ field: 'telephone', message: 'Le téléphone doit être une chaîne de caractères.' });
        } else {
            const telephone = body.telephone === null ? '' : body.telephone.trim();
            if (telephone.length > 25) {
                errors.push({ field: 'telephone', message: 'Le téléphone ne doit pas dépasser 25 caractères.' });
            } else if (telephone && !/^[0-9+\s().-]+$/.test(telephone)) {
                errors.push({ field: 'telephone', message: 'Numéro de téléphone invalide.' });
            } else {
                data.telephone = telephone || null;
            }
        }
    }

    return {
        data: errors.length === 0 ? data : null,
        errors
    };
}

function validateAccountStatus(input) {
    const errors = [];
    const body = isRecord(input) ? input : {};

    if (!isRecord(input)) {
        errors.push({ field: 'body', message: 'Le corps de la requête doit être un objet.' });
    }
    if (typeof body.actif !== 'boolean') {
        errors.push({ field: 'actif', message: 'Le champ actif doit être un booléen.' });
    }

    return {
        data: errors.length === 0 ? { actif: body.actif } : null,
        errors
    };
}

function toPublicUser(user) {
    const result = user.get({ plain: true });
    delete result.mot_de_passe;
    return result;
}

module.exports = {
    validateRegister,
    validateLogin,
    validateProfileUpdate,
    validateAccountStatus,
    toPublicUser
};