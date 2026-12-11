const v = require('../utils/validar');

const TIPOS = ['Petición', 'Queja', 'Reclamo', 'Sugerencia'];

// El estado NO viene del cliente: nace 'abierta' y pasa a 'respondida' solo al responder.
class Pqrs {
  #clienteId; #tipo; #descripcion;

  static desdeEntrada(b) {
    v.objeto(b);
    const p = new Pqrs();
    p.#clienteId = v.entero(b.cliente_id, 'cliente_id');
    p.tipo = b.tipo;
    p.descripcion = b.descripcion;
    return p;
  }
  static validarRespuesta(b) {
    v.objeto(b);
    return v.texto(b.respuesta, 'respuesta', { max: 2000 });
  }
  get clienteId() { return this.#clienteId; }
  get tipo() { return this.#tipo; }
  set tipo(x) { this.#tipo = v.enLista(x, 'tipo', TIPOS); }
  get descripcion() { return this.#descripcion; }
  set descripcion(x) { this.#descripcion = v.texto(x, 'descripcion', { max: 1000 }); }
}
module.exports = Pqrs;
