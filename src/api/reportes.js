import { pedir } from './http.js';

// Pide el PDF con el token (fetch, no enlace directo) y lo descarga como blob.
async function descargar(ruta) {
  const { blob, nombre } = await pedir('VITE_REPORTES_URL', ruta, { blob: true });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const pdfFactura = (id) => descargar(`/api/reportes/factura/${id}`);
export const pdfConsumos = (clienteId) => descargar(`/api/reportes/consumos/${clienteId}`);
export const pdfPqrs = () => descargar('/api/reportes/pqrs');
