import { pedir } from './http.js';

const S = (ruta, opciones) => pedir('VITE_SERVICIOS_URL', `/api${ruta}`, opciones);

export const clientes = {
  listar: () => S('/clientes'),
  crear: (d) => S('/clientes', { metodo: 'POST', cuerpo: d }),
  actualizar: (id, d) => S(`/clientes/${id}`, { metodo: 'PUT', cuerpo: d }),
  eliminar: (id) => S(`/clientes/${id}`, { metodo: 'DELETE' }),
};
export const servicios = {
  listar: () => S('/servicios'),
  porCliente: (clienteId) => S(`/servicios/cliente/${clienteId}`),
  crear: (d) => S('/servicios', { metodo: 'POST', cuerpo: d }),
  actualizar: (id, d) => S(`/servicios/${id}`, { metodo: 'PUT', cuerpo: d }),
  eliminar: (id) => S(`/servicios/${id}`, { metodo: 'DELETE' }),
};
export const consumos = {
  porServicio: (servicioId) => S(`/consumos/servicio/${servicioId}`),
  crear: (d) => S('/consumos', { metodo: 'POST', cuerpo: d }),
  eliminar: (id) => S(`/consumos/${id}`, { metodo: 'DELETE' }),
};
export const facturas = {
  porCliente: (clienteId) => S(`/facturas/cliente/${clienteId}`),
  crear: (consumoId) => S('/facturas', { metodo: 'POST', cuerpo: { consumo_id: consumoId } }),
  pagar: (id) => S(`/facturas/${id}/pagar`, { metodo: 'PUT' }),
};
export const pqrs = {
  listar: () => S('/pqrs'),
  crear: (d) => S('/pqrs', { metodo: 'POST', cuerpo: d }),
  responder: (id, respuesta) => S(`/pqrs/${id}/responder`, { metodo: 'PUT', cuerpo: { respuesta } }),
};
