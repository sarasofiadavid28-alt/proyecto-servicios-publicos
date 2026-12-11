const express = require('express');
const cors = require('cors');
const config = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorHandler');
const { AppError } = require('./utils/errores');

const app = express();
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '10kb' }));

app.get('/', (req, res) => res.json({ servicio: 'srv-autenticacion', estado: 'activo' }));
app.use('/api/auth', authRoutes);
app.use((req, res, next) => next(new AppError(404, 'Ruta no encontrada')));
app.use(errorHandler);

module.exports = app;
