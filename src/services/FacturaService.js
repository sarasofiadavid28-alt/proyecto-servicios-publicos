const { AppError } = require('../utils/errores');
const v = require('../utils/validar');
const Factura = require('../models/Factura');
const FacturaRepository = require('../repositories/FacturaRepository');
const ClienteRepository = require('../repositories/ClienteRepository');
const { obtenerTarifa } = require('../patterns/TarifaStrategy');

// Formato que consume srv-reportes
const aDetalle = (f) => ({
  id: f.id, cliente_id: f.cliente_id, servicio_id: f.servicio_id, consumo_id: f.consumo_id,
  cliente: { nombre: f.nombre, documento: f.documento, direccion: f.direccion, ciudad: f.ciudad },
  servicio: { tipo: f.tipo },
  consumo: { periodo: f.periodo, cantidad: f.cantidad, unidad: obtenerTarifa(f.tipo).unidad },
  tarifa: f.tarifa, valor_total: f.valor_total, estado: f.estado,
  fecha_emision: f.fecha_emision, fecha_pago: f.fecha_pago,
});

class FacturaService {
  #facturas = new FacturaRepository();
  #clientes = new ClienteRepository();

  async porCliente(clienteId) {
    if (!(await this.#clientes.buscarActivo(clienteId))) throw new AppError(404, 'Cliente no encontrado');
    return (await this.#facturas.porCliente(clienteId)).map(aDetalle);
  }
  async obtener(id) {
    const f = await this.#facturas.detalle(id);
    if (!f) throw new AppError(404, 'Factura no encontrada');
    return aDetalle(f);
  }
  // Solo recibe el consumo: valor, tarifa y estado los calcula/controla el servidor
  async crear(body) {
    v.objeto(body);
    const consumoId = v.entero(body.consumo_id, 'consumo_id');
    const base = await this.#facturas.consumoParaFacturar(consumoId);
    if (!base) throw new AppError(400, 'consumo_id: el consumo no existe');
    const factura = Factura.calcular({
      clienteId: base.cliente_id, servicioId: base.servicio_id, consumoId,
      cantidad: base.cantidad, estrategia: obtenerTarifa(base.tipo),
    });
    const id = await this.#facturas.crear(factura); // consumo_id único → 409 si ya está facturado
    return this.obtener(id);
  }
  async pagar(id) {
    if (!(await this.#facturas.pagar(id))) {
      if (!(await this.#facturas.detalle(id))) throw new AppError(404, 'Factura no encontrada');
      throw new AppError(409, 'La factura ya fue pagada');
    }
    return this.obtener(id);
  }
}
module.exports = FacturaService;
