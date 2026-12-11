const { AppError } = require('../utils/errores');
const Cliente = require('../models/Cliente');
const ClienteRepository = require('../repositories/ClienteRepository');
const ServicioRepository = require('../repositories/ServicioRepository');

class ClienteService {
  #clientes = new ClienteRepository();
  #servicios = new ServicioRepository();

  listar() { return this.#clientes.listarActivos(); }

  async obtener(id) {
    const c = await this.#clientes.buscarActivo(id);
    if (!c) throw new AppError(404, 'Cliente no encontrado');
    return { ...c, servicios: await this.#servicios.porCliente(id) };
  }
  crear(body, cuentaId) { return this.#clientes.crear(Cliente.desdeEntrada(body), cuentaId); }

  async actualizar(id, body) {
    const c = await this.#clientes.actualizar(id, Cliente.desdeEntrada(body));
    if (!c) throw new AppError(404, 'Cliente no encontrado');
    return c;
  }
  async eliminar(id) {
    if (!(await this.#clientes.desactivar(id))) throw new AppError(404, 'Cliente no encontrado');
    return { mensaje: 'Cliente eliminado' };
  }
}
module.exports = ClienteService;
