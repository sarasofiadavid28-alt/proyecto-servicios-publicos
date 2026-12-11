const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { AppError } = require('../utils/errores');

module.exports = (req, res, next) => {
  const cabecera = req.headers.authorization || '';
  const [esquema, token] = cabecera.split(' ');
  if (esquema !== 'Bearer' || !token) return next(new AppError(401, 'Falta el token de autenticación'));
  try {
    const p = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    req.usuario = { id: p.sub, correo: p.correo };
    next();
  } catch {
    next(new AppError(401, 'Token inválido o vencido'));
  }
};
