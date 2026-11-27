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

function toPublicUser(user) {
    const result = user.get({ plain: true });
    delete result.mot_de_passe;
    return result;
}

module.exports = {
    validateRegister,
    validateLogin,
    toPublicUser
};