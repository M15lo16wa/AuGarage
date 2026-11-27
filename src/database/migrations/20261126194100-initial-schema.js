const fs = require('fs');
const path = require('path');

const sqlFile = path.resolve(__dirname, '../../..', 'database', 'migrations', '001_init.sql');

module.exports = {
    async up(queryInterface) {
        const sql = fs.readFileSync(sqlFile, 'utf8');
        await queryInterface.sequelize.query(sql);
    },

    async down() {
        throw new Error(
            'The initial SQL schema migration cannot be rolled back automatically. Restore a database backup instead.'
        );
    }
};
