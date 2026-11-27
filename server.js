require('dotenv').config();

const api = require('./api');
const sequelize = require('./src/configs/database');
const port = process.env.PORT || 3000;

async function startServer() {
    try {
        await sequelize.authenticate();
        api.listen(port, () => {
            console.log(`API started at http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Unable to start API:', error.message);
        process.exitCode = 1;
    }
}

startServer();
