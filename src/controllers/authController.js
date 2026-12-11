const config = require('../config/env');
const { AppError } = require('../utils/errores');
const AuthService = require('../services/AuthService');

const servicio = new AuthService();

function urlApp(params) {
  const u = new URL(config.appRedirectUrl);
  Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
  return u.toString();
}

exports.iniciar = async (req, res, next) => {
  try {
    res.redirect(await servicio.iniciarFlujo());
  } catch (e) { next(e); }
};

exports.callback = async (req, res, next) => {
  try {
    const codigo = await servicio.procesarCallback(req.query);
    res.redirect(urlApp({ codigo }));
  } catch (e) {
    // Errores "esperables" (cancelación, state inválido, sin correo) vuelven a la app con un mensaje claro
    if (e instanceof AppError) return res.redirect(urlApp({ error: e.message }));
    next(e);
  }
};

exports.token = async (req, res, next) => {
  try {
    res.status(200).json(await servicio.canjearCodigo(req.body && req.body.codigo));
  } catch (e) { next(e); }
};

// Solo para probar sin el frontend: muestra el código recibido (NO lo consume).
exports.resultado = (req, res, next) => {
  try {
    const { codigo, error } = req.query;
    if (error) throw new AppError(400, String(error));
    if (typeof codigo !== 'string' || !codigo) throw new AppError(400, 'codigo: es obligatorio');
    res.status(200).json({ codigo, mensaje: 'Cámbialo por el JWT con POST /api/auth/oauth/token' });
  } catch (e) { next(e); }
};

exports.perfil = async (req, res, next) => {
  try {
    res.status(200).json(await servicio.perfil(req.usuario.id));
  } catch (e) { next(e); }
};
