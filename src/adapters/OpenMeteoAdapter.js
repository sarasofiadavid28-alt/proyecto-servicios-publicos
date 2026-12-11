const config = require('../config/env');
const CircuitBreaker = require('../patterns/CircuitBreaker');
const conReintentos = require('../patterns/conReintentos');

const redondear = (n) => Math.round(n * 100) / 100;

// PATRÓN ADAPTER: convierte la respuesta de Open-Meteo ({daily:{time[],temperature_2m_mean[],precipitation_sum[]}})
// al formato del dominio {temperatura_promedio, precipitacion_mm}.
// DECORATOR (reintentos) + CIRCUIT BREAKER. NUNCA lanza: si falla devuelve nulls y la operación principal sigue.
class OpenMeteoAdapter {
  #breaker = new CircuitBreaker({ umbral: 3, enfriamientoMs: 60000 });
  #consultar;

  constructor() {
    this.#consultar = conReintentos(this.#llamar.bind(this), { intentos: 2, esperaMs: 500 });
  }

  async #llamar({ latitud, longitud, inicio, fin }) {
    const params = new URLSearchParams({
      latitude: String(latitud), longitude: String(longitud),
      start_date: inicio, end_date: fin,
      daily: 'temperature_2m_mean,precipitation_sum', timezone: 'America/Bogota',
    });
    let r;
    try {
      r = await fetch(`${config.clima.baseUrl}?${params}`, { signal: AbortSignal.timeout(config.clima.timeoutMs) });
    } catch (e) {
      const err = new Error(`clima sin respuesta: ${e.message}`);
      err.reintentable = true;
      throw err;
    }
    if (!r.ok) {
      const err = new Error(`clima respondió HTTP ${r.status}`); // 429 = cuota agotada
      err.reintentable = r.status >= 500;
      throw err;
    }
    const d = (await r.json()).daily || {};
    const temps = (d.temperature_2m_mean || []).filter((n) => typeof n === 'number');
    const lluvia = (d.precipitation_sum || []).filter((n) => typeof n === 'number');
    if (temps.length === 0) {
      const err = new Error('clima: sin datos para el periodo');
      err.reintentable = false;
      throw err;
    }
    return {
      temperatura_promedio: redondear(temps.reduce((a, b) => a + b, 0) / temps.length),
      precipitacion_mm: redondear(lluvia.reduce((a, b) => a + b, 0)), // total del periodo
    };
  }

  // periodo 'AAAA-MM'; consulta desde el día 1 hasta la fecha de lectura
  async obtenerClimaPeriodo({ latitud, longitud, periodo, fechaLectura }) {
    const vacio = { temperatura_promedio: null, precipitacion_mm: null };
    if (latitud == null || longitud == null) return vacio;
    const inicio = `${periodo}-01`;
    const fin = fechaLectura >= inicio ? fechaLectura : inicio;
    try {
      return await this.#breaker.ejecutar(() => this.#consultar({ latitud, longitud, inicio, fin }));
    } catch (e) {
      console.error('[Clima] falla controlada (el consumo se registra igual):', e.message);
      return vacio;
    }
  }
}
module.exports = OpenMeteoAdapter;
