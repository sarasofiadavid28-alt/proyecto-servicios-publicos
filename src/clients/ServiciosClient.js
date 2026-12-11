const config = require('../config/env');
const { AppError } = require('../utils/errores');
const conReintentos = require('../patterns/conReintentos');

// PATRÓN SINGLETON: una sola instancia del cliente hacia srv-servicios.
// Usa el DECORATOR conReintentos (útil cuando Render despierta el servicio).
class ServiciosClient {
  static #instancia = null;
  static instancia() {
    if (!ServiciosClient.#instancia) ServiciosClient.#instancia = new ServiciosClient();
    return ServiciosClient.#instancia;
  }

  #base;
  #get;

  constructor() {
    this.#base = config.serviciosUrl.replace(/\/+$/, '');
    this.#get = conReintentos(this.#peticion.bind(this), { intentos: 3, esperaMs: 1500 });
  }

  async #peticion(ruta, token) {
    let r;
    try {
      r = await fetch(`${this.#base}${ruta}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        signal: AbortSignal.timeout(config.serviciosTimeoutMs),
      });
    } catch (e) {
      console.error('[ServiciosClient] sin respuesta:', ruta, e.message);
      const err = new AppError(502, 'El servicio de gestión de servicios públicos no responde');
      err.reintentable = true;
      throw err;
    }
    if (r.ok) return r.json();
    if (r.status === 401) throw new AppError(401, 'Sesión inválida o vencida');
    if (r.status === 404) throw new AppError(404, 'Registro no encontrado');
    if (r.status === 400) throw new AppError(400, 'Solicitud inválida');
    console.error('[ServiciosClient] HTTP', r.status, ruta);
    const err = new AppError(502, 'El servicio de gestión de servicios públicos respondió con error');
    err.reintentable = r.status >= 500;
    throw err;
  }

  get(ruta, token) {
    return this.#get(ruta, token);
  }
}
module.exports = ServiciosClient;
