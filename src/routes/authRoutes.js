const { Router } = require('express');
const c = require('../controllers/authController');
const verificarToken = require('../middleware/verificarToken');

const r = Router();
r.get('/google', c.iniciar);
r.get('/google/callback', c.callback);
r.post('/oauth/token', c.token);
r.get('/oauth/resultado', c.resultado);
r.get('/perfil', verificarToken, c.perfil);
module.exports = r;
