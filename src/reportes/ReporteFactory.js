const { AppError } = require('../utils/errores');
const FacturaReporte = require('./FacturaReporte');
const ConsumosReporte = require('./ConsumosReporte');
const PqrsReporte = require('./PqrsReporte');

// PATRÓN FACTORY METHOD: crea el generador correspondiente según el tipo pedido.
// Agregar un reporte nuevo = agregar una clase y una entrada aquí.
const creadores = {
  factura: () => new FacturaReporte(),
  consumos: () => new ConsumosReporte(),
  pqrs: () => new PqrsReporte(),
};

class ReporteFactory {
  static crear(tipo) {
    const crear = creadores[tipo];
    if (!crear) throw new AppError(400, `tipo de reporte no soportado: ${tipo}`);
    return crear();
  }
}
module.exports = ReporteFactory;
