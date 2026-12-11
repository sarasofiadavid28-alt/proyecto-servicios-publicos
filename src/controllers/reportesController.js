const { AppError } = require('../utils/errores');
const ReportesService = require('../services/ReportesService');

const servicio = new ReportesService();
const idPositivo = (v, campo) => {
  if (!/^[1-9]\d*$/.test(String(v))) throw new AppError(400, `${campo}: debe ser un entero positivo`);
  return Number(v);
};

const descargar = (tipo, leerParams) => async (req, res, next) => {
  try {
    const params = leerParams(req);
    const { buffer, nombreArchivo } = await servicio.generar(tipo, params, req.usuario, req.token);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${nombreArchivo}"`,
      'Content-Length': buffer.length,
    });
    res.status(200).send(buffer);
  } catch (e) { next(e); }
};

exports.factura = descargar('factura', (req) => ({ facturaId: idPositivo(req.params.facturaId, 'facturaId') }));
exports.consumos = descargar('consumos', (req) => ({ clienteId: idPositivo(req.params.clienteId, 'clienteId') }));
exports.pqrs = descargar('pqrs', () => ({}));
