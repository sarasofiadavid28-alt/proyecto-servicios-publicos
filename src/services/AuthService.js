const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { AppError } = require('../utils/errores');
const Cuenta = require('../models/Cuenta');
const CuentaRepository = require('../repositories/CuentaRepository');
const OAuthRepository = require('../repositories/OAuthRepository');
const GoogleAdapter = require('./GoogleAdapter');

class AuthService {
  #cuentas = new CuentaRepository();
  #oauth = new OAuthRepository();
  #google = new GoogleAdapter();

  // Paso 1: state aleatorio guardado en BD + URL de Google
  async iniciarFlujo() {
    const state = crypto.randomBytes(32).toString('hex');
    await this.#oauth.guardarState(state, 10);
    return this.#google.urlAutorizacion(state);
  }

  // Paso 2: callback. Devuelve un código de un solo uso (vence en 5 min); el JWT NO viaja en la URL.
  async procesarCallback({ code, state, error }) {
    if (error) throw new AppError(401, 'El acceso con Google fue cancelado o rechazado');
    if (typeof code !== 'string' || typeof state !== 'string' || !code || !state) {
      throw new AppError(400, 'Faltan los parámetros code y state');
    }
    if (!(await this.#oauth.consumirState(state))) {
      throw new AppError(400, 'state inválido o vencido (posible CSRF)');
    }
    const perfil = await this.#google.obtenerPerfil(code);
    if (!perfil.correo || !perfil.correoVerificado) {
      throw new AppError(401, 'Google no entregó un correo verificado');
    }
    const cuenta = await this.#cuentas.crearOReutilizar(
      new Cuenta({ correo: perfil.correo, nombre: perfil.nombre, foto_url: perfil.foto }),
      perfil.sub
    );
    const codigo = crypto.randomBytes(32).toString('hex');
    await this.#oauth.crearCodigo(cuenta.id, codigo, 5);
    return codigo;
  }

  // Paso 3: el cliente cambia el código por el JWT (HS256).
  async canjearCodigo(codigo) {
    if (typeof codigo !== 'string' || codigo.length === 0 || codigo.length > 128) {
      throw new AppError(400, 'codigo: es obligatorio y debe ser texto');
    }
    const cuentaId = await this.#oauth.canjearCodigo(codigo);
    if (!cuentaId) throw new AppError(401, 'Código inválido, ya utilizado o vencido');
    const cuenta = await this.#cuentas.buscarPorId(cuentaId);
    if (!cuenta) throw new AppError(401, 'Cuenta inexistente');
    const token = jwt.sign({ sub: String(cuenta.id), correo: cuenta.correo }, config.jwtSecret, {
      algorithm: 'HS256',
      expiresIn: config.jwtExpiresIn,
    });
    return { token, tipo: 'Bearer', expiraEn: config.jwtExpiresIn };
  }

  async perfil(cuentaId) {
    const id = Number(cuentaId);
    if (!Number.isInteger(id) || id <= 0) throw new AppError(401, 'Token inválido');
    const cuenta = await this.#cuentas.buscarPorId(id);
    if (!cuenta) throw new AppError(404, 'Cuenta no encontrada');
    return cuenta.aPerfil();
  }
}
module.exports = AuthService;
