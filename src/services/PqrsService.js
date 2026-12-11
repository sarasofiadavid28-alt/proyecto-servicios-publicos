const { AppError } = require('../utils/errores');
const Pqrs = require('../models/Pqrs');
const PqrsRepository = require('../repositories/PqrsRepository');
const ClienteRepository = require('../repositories/ClienteRepository');

class PqrsService {
  #pqrs = new PqrsRepository();
  #clientes = new ClienteRepository();

  listar() { return this.#pqrs.listar(); }
  async obtener(id) {
    const p = await this.#pqrs.buscar(id);
    if (!p) throw new AppError(404, 'PQRS no encontrada');
    return p;
  }
  async crear(body) {
    const p = Pqrs.desdeEntrada(body);
    if (!(await this.#clientes.buscarActivo(p.clienteId))) throw new AppError(400, 'cliente_id: el cliente no existe');
    return this.#pqrs.crear(p);
  }
  async responder(id, body) {
    const respuesta = Pqrs.validarRespuesta(body);
    const p = await this.#pqrs.responder(id, respuesta);
    if (!p) {
      if (!(await this.#pqrs.buscar(id))) throw new AppError(404, 'PQRS no encontrada');
      throw new AppError(409, 'La PQRS ya fue respondida');
    }
    return p;
  }
}
module.exports = PqrsService;
