const ServiciosClient = require('../clients/ServiciosClient');
const { seccion, campos, cop, formatoFecha } = require('../utils/pdf');

// Espera de GET /api/facturas/:id →
// { id, cliente:{nombre,documento,direccion,ciudad}, servicio:{tipo}, consumo:{periodo,cantidad,unidad},
//   tarifa, valor_total, estado, fecha_emision }
class FacturaReporte {
  titulo = 'Factura de servicios públicos';
  nombreArchivo({ facturaId }) { return `factura_${facturaId}.pdf`; }

  obtenerDatos({ facturaId }, token) {
    return ServiciosClient.instancia().get(`/api/facturas/${facturaId}`, token);
  }
  async enriquecer() { return null; } // la factura no usa IA

  dibujar(doc, f) {
    seccion(doc, 'Datos del cliente');
    campos(doc, [['Nombre', f.cliente?.nombre], ['Documento', f.cliente?.documento],
      ['Dirección', f.cliente?.direccion], ['Ciudad', f.cliente?.ciudad]]);
    seccion(doc, 'Detalle del servicio');
    campos(doc, [['Servicio', f.servicio?.tipo], ['Periodo', f.consumo?.periodo],
      ['Consumo', `${f.consumo?.cantidad ?? '—'} ${f.consumo?.unidad ?? ''}`.trim()],
      ['Tarifa unitaria', cop.format(f.tarifa)], ['Fecha de emisión', formatoFecha(f.fecha_emision)]]);
    seccion(doc, 'Valor a pagar');
    doc.font('Helvetica-Bold').fontSize(16).text(cop.format(f.valor_total), 50);
    doc.font('Helvetica').fontSize(10).moveDown(0.3);
    campos(doc, [['Estado de pago', String(f.estado || '').toUpperCase()]]);
  }
}
module.exports = FacturaReporte;
