const { AppError } = require('../utils/errores');

module.exports = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err instanceof AppError) return res.status(err.status).json({ error: err.message });
  console.error('[ERROR]', err);
  res.status(500).json({ error: 'Error interno del servidor' });
};
