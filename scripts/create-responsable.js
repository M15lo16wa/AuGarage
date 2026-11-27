const { randomBytes } = require('node:crypto');
const bcrypt = require('bcrypt');
const sequelize = require('../src/configs/database');
const User = require('../src/models/user.model');

const EMAIL = 'ranger@gmail.com';
const NOM = 'Ranger';

async function main() {
    const rounds = Number(process.env.BCRYPT_ROUNDS || 12);
    if (!Number.isInteger(rounds) || rounds < 4 || rounds > 15) {
        throw new Error('BCRYPT_ROUNDS doit être un entier entre 4 et 15.');
    }

    try {
        await sequelize.authenticate();

        const existingResponsible = await User.findOne({
            attributes: ['id_utilisateur'],
            where: { role: 'RESPONSABLE' }
        });
        if (existingResponsible) {
            throw new Error('Un compte RESPONSABLE existe déjà.');
        }

        const existingEmail = await User.findOne({
            attributes: ['id_utilisateur'],
            where: sequelize.where(
                sequelize.fn('lower', sequelize.col('email')),
                EMAIL
            )
        });
        if (existingEmail) {
            throw new Error(`L'adresse ${EMAIL} est déjà utilisée.`);
        }

        const password = randomBytes(24).toString('base64url');
        await User.create({
            nom: NOM,
            prenom: NOM,
            email: EMAIL,
            mot_de_passe: await bcrypt.hash(password, rounds),
            role: 'RESPONSABLE'
        });

        console.log('Compte RESPONSABLE créé.');
        console.log(`Email: ${EMAIL}`);
        console.log(`Mot de passe initial (à conserver): ${password}`);
    } finally {
        await sequelize.close();
    }
}

main().catch((error) => {
    console.error(`Création impossible: ${error.message}`);
    process.exitCode = 1;
});
