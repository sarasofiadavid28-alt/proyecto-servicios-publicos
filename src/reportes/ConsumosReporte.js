const ServiciosClient = require('../clients/ServiciosClient');
const IAService = require('../services/IAService');
const { seccion, campos, sinRegistros, cajaIA, tabla } = require('../utils/pdf');

class ConsumosReporte {
  titulo = 'Historial de consumos';
  nombreArchivo({ clienteId }) { return `historial_consumos_cliente_${clienteId}.pdf`; }

  // GET /api/clientes/:id (con servicios) + GET /api/consumos/servicio/:id por cada servicio
  async obtenerDatos({ clienteId }, token) {
    const api = ServiciosClient.instancia();
    const cliente = await api.get(`/api/clientes/${clienteId}`, token);
    const servicios = await Promise.all((cliente.servicios || []).map(async (s) => {
      const consumos = await api.get(`/api/consumos/servicio/${s.id}`, token);
      return { ...s, consumos: [...consumos].sort((a, b) => String(a.periodo).localeCompare(String(b.periodo))) };
    }));
    return { cliente, servicios };
  }

  async enriquecer(datos) {
    const hayLecturas = datos.servicios.some((s) => s.consumos.length > 0);
    return hayLecturas ? IAService.explicarConsumos(datos) : null;
  }

  dibujar(doc, datos, ia) {
    seccion(doc, 'Cliente');
    campos(doc, [['Nombre', datos.cliente.nombre], ['Ciudad', datos.cliente.ciudad]]);
    seccion(doc, 'Consumos por periodo y servicio');
    const filas = datos.servicios.flatMap((s) => s.consumos.map((c) => [
      s.tipo, c.periodo, c.cantidad, c.temperatura_promedio ?? '—', c.precipitacion_mm ?? '—']));
    if (filas.length === 0) sinRegistros(doc);
    else {
      tabla(doc, [
        { titulo: 'Servicio', ancho: 120 }, { titulo: 'Periodo', ancho: 90 }, { titulo: 'Consumo', ancho: 90 },
        { titulo: 'Temp. prom. (°C)', ancho: 110 }, { titulo: 'Lluvia (mm)', ancho: 85 },
      ], filas);
      seccion(doc, 'Análisis');
      cajaIA(doc, 'Tendencia de consumo y recomendación de ahorro', ia);
    }
  }
}
module.exports = ConsumosReporte;
