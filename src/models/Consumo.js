const v = require('../utils/validar');
const { AppError } = require('../utils/errores');

class Consumo {
  #servicioId; #periodo; #fechaLectura; #cantidad; #temperatura = null; #precipitacion = null;

  static desdeEntrada(b, { servicioIdFijo = null } = {}) {
    v.objeto(b);
    const c = new Consumo();
    c.#servicioId = servicioIdFijo ?? v.entero(b.servicio_id, 'servicio_id');
    c.fechaLectura = b.fecha_lectura;
    c.periodo = b.periodo;
    c.cantidad = b.cantidad;
    return c;
  }
  get servicioId() { return this.#servicioId; }
  get fechaLectura() { return this.#fechaLectura; }
  set fechaLectura(x) { this.#fechaLectura = v.fechaNoFutura(x, 'fecha_lectura'); }
  get periodo() { return this.#periodo; }
  set periodo(x) {
    const p = v.periodo(x, 'periodo');
    if (this.#fechaLectura && p > this.#fechaLectura.slice(0, 7)) throw new AppError(400, 'periodo: no puede ser posterior a la fecha de lectura');
    this.#periodo = p;
  }
  get cantidad() { return this.#cantidad; }
  set cantidad(x) { this.#cantidad = v.positivo(x, 'cantidad'); }
  get temperatura() { return this.#temperatura; }
  get precipitacion() { return this.#precipitacion; }
  // El dato externo lo asigna el servidor, nunca el cliente
  asignarClima({ temperatura_promedio: t, precipitacion_mm: p }) {
    this.#temperatura = typeof t === 'number' ? t : null;
    this.#precipitacion = typeof p === 'number' ? p : null;
  }
}
module.exports = Consumo;
