const ReporteFactory = require('../reportes/ReporteFactory');
const { construirPdf } = require('../utils/pdf');
const { AppError } = require('../utils/errores');

// PATRÓN FACADE: una sola operación (generar) oculta los pasos: elegir el reporte (Factory),
// consultar datos por HTTPS, pedir texto a la IA y dibujar el PDF.
class ReportesService {
  async generar(tipo, params, usuario, token) {
    const reporte = ReporteFactory.crear(tipo);
    const datos = await reporte.obtenerDatos(params, token);
    const ia = await reporte.enriquecer(datos);
    try {
      const buffer = await construirPdf({
        titulo: reporte.titulo,
        correo: usuario.correo,
        dibujar: (doc) => reporte.dibujar(doc, datos, ia),
      });
      return { buffer, nombreArchivo: reporte.nombreArchivo(params) };
    } catch (e) {
      console.error('[PDF]', e);
      throw new AppError(500, 'No fue posible generar el PDF');
    }
  }
}
module.exports = ReportesService;
