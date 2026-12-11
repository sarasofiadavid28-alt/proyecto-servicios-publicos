const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { AppError } = require('../utils/errores');

// Este servicio verifica el JWT por sí mismo (mismo JWT_SECRET que srv-autenticacion).
module.exports = (req, res, next) => {
  const [esquema, token] = (req.headers.authorization || '').split(' ');
  if (esquema !== 'Bearer' || !token) return next(new AppError(401, 'Falta el token de autenticación'));
  try {
    const p = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    req.usuario = { id: p.sub, correo: p.correo };
    req.token = token; // se reenvía a srv-servicios
    next();
  } catch {
    next(new AppError(401, 'Token inválido o vencido'));
  }
};
