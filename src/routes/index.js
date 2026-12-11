const { Router } = require('express');
const c = require('../controllers/controllers');
const verificarToken = require('../middleware/verificarToken');

const r = Router();
r.use(verificarToken); // TODOS los endpoints exigen token (401 si falta, es falso o expiró)

r.get('/clientes', c.clientes.listar);
r.get('/clientes/:id', c.clientes.obtener);
r.post('/clientes', c.clientes.crear);
r.put('/clientes/:id', c.clientes.actualizar);
r.delete('/clientes/:id', c.clientes.eliminar);

r.get('/servicios', c.servicios.listar);
r.get('/servicios/cliente/:clienteId', c.servicios.porCliente);
r.post('/servicios', c.servicios.crear);
r.put('/servicios/:id', c.servicios.actualizar);
r.delete('/servicios/:id', c.servicios.eliminar);

r.get('/consumos/servicio/:servicioId', c.consumos.porServicio);
r.post('/consumos', c.consumos.crear);
r.put('/consumos/:id', c.consumos.actualizar);
r.delete('/consumos/:id', c.consumos.eliminar);

r.get('/facturas/cliente/:clienteId', c.facturas.porCliente);
r.get('/facturas/:id', c.facturas.obtener); // lo usa srv-reportes
r.post('/facturas', c.facturas.crear);
r.put('/facturas/:id/pagar', c.facturas.pagar);

r.get('/pqrs', c.pqrs.listar);
r.get('/pqrs/:id', c.pqrs.obtener);
r.post('/pqrs', c.pqrs.crear);
r.put('/pqrs/:id/responder', c.pqrs.responder);
module.exports = r;
