const { AppError } = require('../utils/errores');

// Manejador central: traduce errores a códigos HTTP. Nunca expone traza ni SQL.
module.exports = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err instanceof AppError) return res.status(err.status).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido' });
  if (err.code === '23505') return res.status(409).json({ error: 'Registro duplicado' });
  if (['CONNECT_TIMEOUT', 'ECONNREFUSED', 'CONNECTION_CLOSED', 'CONNECTION_DESTROYED'].includes(err.code)) {
    console.error('[BD]', err.code);
    return res.status(503).json({ error: 'Base de datos no disponible' });
  }
  console.error('[ERROR]', err);
  res.status(500).json({ error: 'Error interno del servidor' });
};
