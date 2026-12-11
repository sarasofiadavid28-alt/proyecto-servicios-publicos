const v = require('../utils/validar');

const TIPOS = ['Acueducto', 'Energía', 'Gas'];

class ServicioContratado {
  #clienteId = null; #tipo; #estado = null;

  static desdeEntrada(b, { clienteIdFijo = null } = {}) {
    v.objeto(b);
    const s = new ServicioContratado();
    s.#clienteId = clienteIdFijo ?? v.entero(b.cliente_id, 'cliente_id');
    s.tipo = b.tipo;
    if (b.estado !== undefined) s.estado = b.estado; // opcional: activar/desactivar
    return s;
  }
  get clienteId() { return this.#clienteId; }
  get tipo() { return this.#tipo; }
  set tipo(x) { this.#tipo = v.enLista(x, 'tipo', TIPOS); }
  get estado() { return this.#estado; }
  set estado(x) { this.#estado = v.enLista(x, 'estado', [0, 1]); }
}
module.exports = ServicioContratado;
