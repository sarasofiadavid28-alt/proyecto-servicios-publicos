const PDFDocument = require('pdfkit');

const MARGEN = 50;
const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const formatoFecha = (f, conHora = false) => {
  if (!f) return '—';
  const d = new Date(f);
  if (Number.isNaN(d.getTime())) return String(f);
  return d.toLocaleString('es-CO', { timeZone: 'America/Bogota', dateStyle: 'medium', ...(conHora ? { timeStyle: 'short' } : {}) });
};

function encabezado(doc, titulo, correo) {
  doc.font('Helvetica-Bold').fontSize(18).fillColor('#1a3a5c').text(titulo, MARGEN, MARGEN);
  doc.font('Helvetica').fontSize(9).fillColor('#555555')
    .text(`Generado: ${formatoFecha(new Date(), true)}  ·  Solicitado por: ${correo}`);
  doc.moveDown(0.5);
  doc.moveTo(MARGEN, doc.y).lineTo(doc.page.width - MARGEN, doc.y).strokeColor('#1a3a5c').stroke();
  doc.moveDown(1);
  doc.fillColor('#000000');
}

function seccion(doc, texto) {
  if (doc.y > doc.page.height - 120) doc.addPage();
  doc.moveDown(0.6).font('Helvetica-Bold').fontSize(12).fillColor('#1a3a5c').text(texto, MARGEN);
  doc.moveDown(0.3).font('Helvetica').fontSize(10).fillColor('#000000');
}

function parrafo(doc, texto) {
  doc.font('Helvetica').fontSize(10).fillColor('#000000').text(texto, MARGEN, doc.y, { width: doc.page.width - 2 * MARGEN });
}

function sinRegistros(doc) {
  doc.font('Helvetica-Oblique').fontSize(10).fillColor('#666666').text('Sin registros', MARGEN);
  doc.fillColor('#000000');
}

function campos(doc, pares) {
  pares.forEach(([k, v]) => {
    doc.font('Helvetica-Bold').fontSize(10).text(`${k}: `, MARGEN, doc.y, { continued: true });
    doc.font('Helvetica').text(String(v ?? '—'));
  });
}

// Texto generado por IA, siempre marcado y sujeto a revisión humana
function cajaIA(doc, titulo, { texto, generadoPorIA }) {
  const ancho = doc.page.width - 2 * MARGEN;
  const etiqueta = generadoPorIA
    ? 'SUGERIDO POR IA · requiere revisión humana antes de enviarse al cliente'
    : 'TEXTO AUTOMÁTICO (la IA no estuvo disponible)';
  doc.font('Helvetica').fontSize(10);
  const alto = doc.heightOfString(texto, { width: ancho - 16 }) + 48;
  if (doc.y + alto > doc.page.height - doc.page.margins.bottom - 20) doc.addPage();
  const y = doc.y;
  doc.rect(MARGEN, y, ancho, alto).fillAndStroke('#f3f7fb', '#9db7d1');
  doc.fillColor('#1a3a5c').font('Helvetica-Bold').fontSize(10).text(titulo, MARGEN + 8, y + 6, { width: ancho - 16 });
  doc.fillColor('#b45309').font('Helvetica-Oblique').fontSize(8).text(etiqueta, MARGEN + 8, y + 20, { width: ancho - 16 });
  doc.fillColor('#000000').font('Helvetica').fontSize(10).text(texto, MARGEN + 8, y + 34, { width: ancho - 16 });
  doc.y = y + alto + 8;
  doc.x = MARGEN;
}

// Tabla con salto de página y encabezado repetido; la altura de cada fila se calcula (sin textos cortados)
function tabla(doc, columnas, filas) {
  const total = columnas.reduce((a, c) => a + c.ancho, 0);
  const limite = () => doc.page.height - doc.page.margins.bottom - 20;
  const fila = (celdas, esEncabezado) => {
    doc.font(esEncabezado ? 'Helvetica-Bold' : 'Helvetica').fontSize(9);
    const alto = Math.max(...celdas.map((t, i) => doc.heightOfString(String(t), { width: columnas[i].ancho - 8 }))) + 8;
    if (doc.y + alto > limite()) {
      doc.addPage();
      if (!esEncabezado) fila(columnas.map((c) => c.titulo), true);
    }
    const y = doc.y;
    let x = MARGEN;
    if (esEncabezado) doc.rect(MARGEN, y, total, alto).fill('#e8eef5');
    celdas.forEach((t, i) => {
      doc.fillColor('#000000').font(esEncabezado ? 'Helvetica-Bold' : 'Helvetica').fontSize(9)
        .text(String(t), x + 4, y + 4, { width: columnas[i].ancho - 8 });
      x += columnas[i].ancho;
    });
    doc.moveTo(MARGEN, y + alto).lineTo(MARGEN + total, y + alto).strokeColor('#cccccc').stroke();
    doc.y = y + alto;
    doc.x = MARGEN;
  };
  fila(columnas.map((c) => c.titulo), true);
  filas.forEach((f) => fila(f, false));
  doc.moveDown(0.5);
}

function pie(doc) {
  const r = doc.bufferedPageRange();
  for (let i = 0; i < r.count; i += 1) {
    doc.switchToPage(r.start + i);
    const mb = doc.page.margins.bottom;
    doc.page.margins.bottom = 0; // evita que el pie genere una página nueva
    doc.font('Helvetica').fontSize(8).fillColor('#666666')
      .text(`Página ${i + 1} de ${r.count}`, MARGEN, doc.page.height - 35, { width: doc.page.width - 2 * MARGEN, align: 'center', lineBreak: false });
    doc.page.margins.bottom = mb;
  }
}

// Genera el PDF en memoria (sin escribir archivos en el servidor)
function construirPdf({ titulo, correo, dibujar }) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: MARGEN, bufferPages: true, info: { Title: titulo, Author: 'Empresa de Servicios Públicos' } });
      const trozos = [];
      doc.on('data', (t) => trozos.push(t));
      doc.on('end', () => resolve(Buffer.concat(trozos)));
      doc.on('error', reject);
      encabezado(doc, titulo, correo);
      dibujar(doc);
      pie(doc);
      doc.end();
    } catch (e) { reject(e); }
  });
}

module.exports = { construirPdf, seccion, parrafo, sinRegistros, campos, cajaIA, tabla, cop, formatoFecha };
