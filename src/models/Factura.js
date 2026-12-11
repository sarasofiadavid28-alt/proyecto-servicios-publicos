const { AppError } = require('../utils/errores');

// El valor se calcula SIEMPRE en el servidor a partir del consumo y la estrategia de tarifa.
class Factura {
  #clienteId; #servicioId; #consumoId; #tarifa; #valorTotal; #estado = 'pendiente';

  static calcular({ clienteId, servicioId, consumoId, cantidad, estrategia }) {
    const f = new Factura();
    f.#clienteId = clienteId; f.#servicioId = servicioId; f.#consumoId = consumoId;
    f.#tarifa = estrategia.valorUnitario;
    f.#valorTotal = estrategia.calcular(cantidad);
    if (!(f.#valorTotal > 0)) throw new AppError(400, 'El valor calculado de la factura es inválido');
    return f;
  }
  get clienteId() { return this.#clienteId; }
  get servicioId() { return this.#servicioId; }
  get consumoId() { return this.#consumoId; }
  get tarifa() { return this.#tarifa; }
  get valorTotal() { return this.#valorTotal; }
  get estado() { return this.#estado; }
}
module.exports = Factura;
