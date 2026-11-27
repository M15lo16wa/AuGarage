const { Sequelize } = require('sequelize');
const configurations = require('./sequelize.config');

const environment = process.env.NODE_ENV || 'development';
const configuration = configurations[environment];

if (!configuration) {
    throw new Error(`Unknown database environment: ${environment}`);
}

const sequelize = new Sequelize(
    configuration.database,
    configuration.username,
    configuration.password,
    configuration
);

module.exports = sequelize;
