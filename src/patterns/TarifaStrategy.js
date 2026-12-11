const { AppError } = require('../utils/errores');

// PATRÓN STRATEGY: cada tipo de servicio calcula su valor con su propia estrategia de tarifa.
// El servicio de facturas no conoce las tarifas: solo pide la estrategia y calcula.
class TarifaStrategy {
  #valorUnitario;
  #unidad;
  constructor(valorUnitario, unidad) {
    this.#valorUnitario = valorUnitario;
    this.#unidad = unidad;
  }
  get valorUnitario() { return this.#valorUnitario; }
  get unidad() { return this.#unidad; }
  calcular(cantidad) { return Math.round(cantidad * this.#valorUnitario * 100) / 100; }
}

class TarifaAcueducto extends TarifaStrategy { constructor() { super(3200, 'm3'); } }
class TarifaEnergia extends TarifaStrategy { constructor() { super(850, 'kWh'); } }
class TarifaGas extends TarifaStrategy {
  constructor() { super(2400, 'm3'); }
  // Ejemplo de comportamiento propio: cargo mínimo de 5 m3
  calcular(cantidad) { return super.calcular(Math.max(cantidad, 5)); }
}

const estrategias = { Acueducto: new TarifaAcueducto(), 'Energía': new TarifaEnergia(), Gas: new TarifaGas() };

function obtenerTarifa(tipo) {
  const e = estrategias[tipo];
  if (!e) throw new AppError(400, `tipo de servicio sin tarifa: ${tipo}`);
  return e;
}
module.exports = { obtenerTarifa };
