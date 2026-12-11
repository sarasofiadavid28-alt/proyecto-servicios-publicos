const express = require('express');
const cors = require('cors');
const config = require('./config/env');
const reportesRoutes = require('./routes/reportesRoutes');
const errorHandler = require('./middleware/errorHandler');
const { AppError } = require('./utils/errores');

const app = express();
app.use(cors({ origin: config.corsOrigin, exposedHeaders: ['Content-Disposition'] }));
app.use(express.json({ limit: '10kb' }));

app.get('/', (req, res) => res.json({ servicio: 'srv-reportes', estado: 'activo' }));
app.use('/api/reportes', reportesRoutes);
app.use((req, res, next) => next(new AppError(404, 'Ruta no encontrada')));
app.use(errorHandler);

module.exports = app;
