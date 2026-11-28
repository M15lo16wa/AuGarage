const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/configs/swagger');
const errorHandler = require('./src/middlewares/errors.middleware');

const app = express();
const corsOrigins = (process.env.CORS_ORIGIN || 'http://0.0.0.0:8081')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const corsOptions = {
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (_req, res) => {
    res.json(swaggerSpec);
});

app.use(helmet());

app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
});

if (process.env.RATE_LIMIT_ENABLED !== 'false') {
    app.use(rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100
    }));
}

app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/prestations', require('./src/routes/prestation.routes'));
app.use('/api/disponibilites', require('./src/routes/disponibilité.routes'));
app.use('/api/vehicules', require('./src/routes/vehicule.routes'));
app.use('/api/rendez-vous', require('./src/routes/rendezVous.routes'));
app.use('/api/notifications', require('./src/routes/notification.routes'));
app.use('/api/clients', require('./src/routes/client.routes'));

app.use((_req, res) => {
    res.status(404).json({ message: 'Route introuvable.' });
});

app.use(errorHandler);

module.exports = app;

