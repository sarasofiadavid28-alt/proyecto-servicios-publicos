const { AppError } = require('../utils/errores');
const ServicioContratado = require('../models/ServicioContratado');
const ServicioRepository = require('../repositories/ServicioRepository');
const ClienteRepository = require('../repositories/ClienteRepository');

class ServicioService {
  #servicios = new ServicioRepository();
  #clientes = new ClienteRepository();

  listar() { return this.#servicios.listar(); }

  async porCliente(clienteId) {
    if (!(await this.#clientes.buscarActivo(clienteId))) throw new AppError(404, 'Cliente no encontrado');
    return this.#servicios.porCliente(clienteId);
  }
  async crear(body) {
    const s = ServicioContratado.desdeEntrada(body);
    if (!(await this.#clientes.buscarActivo(s.clienteId))) throw new AppError(400, 'cliente_id: el cliente no existe');
    return this.#servicios.crear(s); // índice único parcial → 409 si ya tiene ese tipo activo
  }
  async actualizar(id, body) {
    const actual = await this.#servicios.buscarConCliente(id);
    if (!actual) throw new AppError(404, 'Servicio no encontrado');
    return this.#servicios.actualizar(id, ServicioContratado.desdeEntrada(body, { clienteIdFijo: actual.cliente_id }));
  }
  async eliminar(id) {
    if (!(await this.#servicios.buscarConCliente(id))) throw new AppError(404, 'Servicio no encontrado');
    const { consumos, facturas } = await this.#servicios.contarRelacionados(id);
    if (consumos > 0 || facturas > 0) {
      throw new AppError(409, 'No se puede eliminar: el servicio tiene consumos o facturas asociados');
    }
    await this.#servicios.eliminar(id);
    return { mensaje: 'Servicio eliminado' };
  }
}
module.exports = ServicioService;
