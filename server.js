require('dotenv').config();

const api = require('./api');
const sequelize = require('./src/configs/database');
const port = process.env.PORT || 3000;

async function startServer() {
    try {
        await sequelize.authenticate();
        api.listen(port, '0.0.0.0', () => {
            console.log(`API started on port : http://0.0.0.0:${port}`);
        });
    } catch (error) {
        console.error('Unable to start API:', error.message);
        process.exitCode = 1;
    }
}

startServer();
