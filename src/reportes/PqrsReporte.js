const config = require('../config/env');
const ServiciosClient = require('../clients/ServiciosClient');
const IAService = require('../services/IAService');
const { seccion, sinRegistros, cajaIA, tabla, formatoFecha } = require('../utils/pdf');

class PqrsReporte {
  titulo = 'Reporte de PQRS';
  nombreArchivo() { return 'reporte_pqrs.pdf'; }

  obtenerDatos(_params, token) {
    return ServiciosClient.instancia().get('/api/pqrs', token);
  }

  // Borradores solo para PQRS abiertas (máx. AI_MAX_PQRS, en serie, para cuidar la cuota). No cambian el estado.
  async enriquecer(lista) {
    const borradores = new Map();
    const abiertas = lista.filter((p) => p.estado === 'abierta').slice(0, config.ia.maxPqrs);
    for (const p of abiertas) borradores.set(p.id, await IAService.borradorPqrs(p));
    return borradores;
  }

  dibujar(doc, lista, borradores) {
    seccion(doc, 'Listado de PQRS');
    if (lista.length === 0) return sinRegistros(doc);
    tabla(doc, [
      { titulo: 'N.º', ancho: 35 }, { titulo: 'Tipo', ancho: 75 }, { titulo: 'Estado', ancho: 75 },
      { titulo: 'Fecha', ancho: 95 }, { titulo: 'Descripción', ancho: 220 },
    ], lista.map((p) => [p.id, p.tipo, p.estado, formatoFecha(p.fecha), p.descripcion]));
    const abiertas = lista.filter((p) => borradores.has(p.id));
    if (abiertas.length) seccion(doc, 'Borradores de respuesta para PQRS abiertas');
    abiertas.forEach((p) => cajaIA(doc, `PQRS n.º ${p.id} (${p.tipo})`, borradores.get(p.id)));
    return undefined;
  }
}
module.exports = PqrsReporte;
