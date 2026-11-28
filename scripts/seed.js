const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
const { Client } = require('pg');

async function seed() {
    const client = new Client({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    });

    await client.connect();

    try {
        const seedFile = path.resolve(__dirname, '..', 'database', 'seeds.sql');
        await client.query(fs.readFileSync(seedFile, 'utf8'));

        // Les créneaux passés ne doivent plus être proposés à la réservation.
        const deactivated = await client.query(
            `UPDATE disponibilites_garage
             SET actif = FALSE
             WHERE date_disponibilite < CURRENT_DATE
               AND actif = TRUE`
        );

        console.log('Données de démonstration insérées.');
        console.log(`Créneaux passés désactivés : ${deactivated.rowCount}`);
    } finally {
        await client.end();
    }
}

seed().catch((error) => {
    console.error('Échec du seed :', error.message);
    process.exitCode = 1;
});
