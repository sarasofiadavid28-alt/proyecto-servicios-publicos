const { AppError } = require('../utils/errores');
const Consumo = require('../models/Consumo');
const ConsumoRepository = require('../repositories/ConsumoRepository');
const ServicioRepository = require('../repositories/ServicioRepository');
const OpenMeteoAdapter = require('../adapters/OpenMeteoAdapter');

class ConsumoService {
  #consumos = new ConsumoRepository();
  #servicios = new ServicioRepository();
  #clima = new OpenMeteoAdapter();

  async porServicio(servicioId) {
    if (!(await this.#servicios.buscarConCliente(servicioId))) throw new AppError(404, 'Servicio no encontrado');
    return this.#consumos.porServicio(servicioId);
  }

  async crear(body) {
    const c = Consumo.desdeEntrada(body);
    const s = await this.#servicios.buscarConCliente(c.servicioId);
    if (!s) throw new AppError(400, 'servicio_id: el servicio contratado no existe');
    if (s.estado !== 1 || s.cliente_estado !== 1) throw new AppError(400, 'servicio_id: el servicio o el cliente están inactivos');
    // Dato de la API REST externa: si falla, se registra igual con nulls (el adapter nunca lanza)
    c.asignarClima(await this.#clima.obtenerClimaPeriodo({
      latitud: s.latitud, longitud: s.longitud, periodo: c.periodo, fechaLectura: c.fechaLectura,
    }));
    return this.#consumos.crear(c); // (servicio, periodo) único → 409 si ya existe
  }

  async actualizar(id, body) {
    const actual = await this.#consumos.buscar(id);
    if (!actual) throw new AppError(404, 'Consumo no encontrado');
    if (await this.#consumos.tieneFactura(id)) throw new AppError(409, 'No se puede modificar: el consumo ya tiene factura');
    return this.#consumos.actualizar(id, Consumo.desdeEntrada(body, { servicioIdFijo: actual.servicio_id }));
  }

  async eliminar(id) {
    if (!(await this.#consumos.buscar(id))) throw new AppError(404, 'Consumo no encontrado');
    if (await this.#consumos.tieneFactura(id)) throw new AppError(409, 'No se puede eliminar: el consumo ya tiene factura');
    await this.#consumos.eliminar(id);
    return { mensaje: 'Consumo eliminado' };
  }
}
module.exports = ConsumoService;
