const { obtenerConexion } = require('../db/conexion');

const SELECT = (sql) => sql`select f.id, f.cliente_id, f.servicio_id, f.consumo_id, f.tarifa::float8 as tarifa,
  f.valor_total::float8 as valor_total, f.estado, f.fecha_emision::text as fecha_emision, f.fecha_pago,
  c.nombre, c.documento, c.direccion, c.ciudad, s.tipo, co.periodo, co.cantidad::float8 as cantidad
  from servicios_publicos.factura f
  join servicios_publicos.cliente c on c.id = f.cliente_id
  join servicios_publicos.servicio_contratado s on s.id = f.servicio_id
  join servicios_publicos.consumo co on co.id = f.consumo_id`;

class FacturaRepository {
  async porCliente(clienteId) {
    const sql = obtenerConexion();
    return sql`${SELECT(sql)} where f.cliente_id = ${clienteId} order by f.id`;
  }
  async detalle(id) {
    const sql = obtenerConexion();
    const [f] = await sql`${SELECT(sql)} where f.id = ${id}`;
    return f || null;
  }
  // Datos necesarios para facturar un consumo
  async consumoParaFacturar(consumoId) {
    const sql = obtenerConexion();
    const [f] = await sql`select co.id as consumo_id, co.cantidad::float8 as cantidad, s.id as servicio_id, s.tipo,
                                 s.estado as servicio_estado, s.cliente_id
                          from servicios_publicos.consumo co
                          join servicios_publicos.servicio_contratado s on s.id = co.servicio_id where co.id = ${consumoId}`;
    return f || null;
  }
  async crear(f) {
    const sql = obtenerConexion();
    const [r] = await sql`insert into servicios_publicos.factura (cliente_id, servicio_id, consumo_id, tarifa, valor_total, estado)
      values (${f.clienteId}, ${f.servicioId}, ${f.consumoId}, ${f.tarifa}, ${f.valorTotal}, ${f.estado}) returning id`;
    return r.id;
  }
  async pagar(id) {
    const sql = obtenerConexion();
    const filas = await sql`update servicios_publicos.factura set estado = 'pagada', fecha_pago = now()
                            where id = ${id} and estado = 'pendiente' returning id`;
    return filas.length === 1;
  }
}
module.exports = FacturaRepository;
