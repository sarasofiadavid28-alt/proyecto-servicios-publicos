const { Router } = require('express');
const c = require('../controllers/reportesController');
const verificarToken = require('../middleware/verificarToken');

const r = Router();
r.use(verificarToken); // las tres rutas exigen token
r.get('/factura/:facturaId', c.factura);
r.get('/consumos/:clienteId', c.consumos);
r.get('/pqrs', c.pqrs);
module.exports = r;
