const fs = require('fs');
const path = require('path');

const sqlFile = path.resolve(__dirname, '../../..', 'database', 'migrations', '002_weekly_availability.sql');

module.exports = {
    async up(queryInterface) {
        const sql = fs.readFileSync(sqlFile, 'utf8');
        await queryInterface.sequelize.query(sql);
    },

    async down(queryInterface) {
        await queryInterface.sequelize.query(
            'DROP TABLE IF EXISTS disponibilites_hebdomadaires;'
        );
    }
};
