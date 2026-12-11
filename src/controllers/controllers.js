const { envolver } = require('../utils/http');
const { entero } = require('../utils/validar');
const ClienteService = require('../services/ClienteService');
const ServicioService = require('../services/ServicioService');
const ConsumoService = require('../services/ConsumoService');
const FacturaService = require('../services/FacturaService');
const PqrsService = require('../services/PqrsService');

const clientes = new ClienteService();
const servicios = new ServicioService();
const consumos = new ConsumoService();
const facturas = new FacturaService();
const pqrs = new PqrsService();
const id = (req, campo = 'id') => entero(req.params[campo], campo);

// Los controladores solo traducen HTTP ↔ services (sin SQL).
module.exports = {
  clientes: {
    listar: envolver(() => clientes.listar()),
    obtener: envolver((req) => clientes.obtener(id(req))),
    crear: envolver((req) => clientes.crear(req.body, Number(req.usuario.id)), 201),
    actualizar: envolver((req) => clientes.actualizar(id(req), req.body)),
    eliminar: envolver((req) => clientes.eliminar(id(req))),
  },
  servicios: {
    listar: envolver(() => servicios.listar()),
    porCliente: envolver((req) => servicios.porCliente(id(req, 'clienteId'))),
    crear: envolver((req) => servicios.crear(req.body), 201),
    actualizar: envolver((req) => servicios.actualizar(id(req), req.body)),
    eliminar: envolver((req) => servicios.eliminar(id(req))),
  },
  consumos: {
    porServicio: envolver((req) => consumos.porServicio(id(req, 'servicioId'))),
    crear: envolver((req) => consumos.crear(req.body), 201),
    actualizar: envolver((req) => consumos.actualizar(id(req), req.body)),
    eliminar: envolver((req) => consumos.eliminar(id(req))),
  },
  facturas: {
    porCliente: envolver((req) => facturas.porCliente(id(req, 'clienteId'))),
    obtener: envolver((req) => facturas.obtener(id(req))),
    crear: envolver((req) => facturas.crear(req.body), 201),
    pagar: envolver((req) => facturas.pagar(id(req))),
  },
  pqrs: {
    listar: envolver(() => pqrs.listar()),
    obtener: envolver((req) => pqrs.obtener(id(req))),
    crear: envolver((req) => pqrs.crear(req.body), 201),
    responder: envolver((req) => pqrs.responder(id(req), req.body)),
  },
};
