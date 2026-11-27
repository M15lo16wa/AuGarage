const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const port = Number(process.env.DB_PORT || 5432);
const poolMax = Number(process.env.DB_POOL_MAX || 10);

if (!process.env.DB_NAME) {
    throw new Error('DB_NAME must be set in the environment.');
}
if (!process.env.DB_USER) {
    throw new Error('DB_USER must be set in the environment.');
}
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('DB_PORT must be a valid TCP port.');
}
if (!Number.isInteger(poolMax) || poolMax < 1) {
    throw new Error('DB_POOL_MAX must be a positive integer.');
}

const shared = {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST || 'localhost',
    port,
    dialect: 'postgres',
    logging: false,
    pool: {
        max: poolMax,
        min: 0,
        acquire: 30000,
        idle: 10000
    },
    dialectOptions: process.env.DB_SSL === 'true'
        ? { ssl: true }
        : {}
};

module.exports = {
    development: {
        ...shared,
        database: process.env.DB_NAME
    },
    test: {
        ...shared,
        database: process.env.TEST_DB_NAME || process.env.DB_NAME
    },
    production: {
        ...shared,
        database: process.env.DB_NAME
    }
};
