const { obtenerConexion } = require('../db/conexion');

class ServicioRepository {
  async listar() {
    const sql = obtenerConexion();
    return sql`select id, cliente_id, tipo, estado, fecha_contrato::text as fecha_contrato
               from servicios_publicos.servicio_contratado where estado = 1 order by id`;
  }
  async porCliente(clienteId) {
    const sql = obtenerConexion();
    return sql`select id, cliente_id, tipo, estado, fecha_contrato::text as fecha_contrato
               from servicios_publicos.servicio_contratado where cliente_id = ${clienteId} and estado = 1 order by id`;
  }
  // Servicio + datos del cliente que necesita el consumo (coordenadas para el clima)
  async buscarConCliente(id) {
    const sql = obtenerConexion();
    const [f] = await sql`select s.id, s.cliente_id, s.tipo, s.estado, c.estado as cliente_estado,
                                 c.latitud::float8 as latitud, c.longitud::float8 as longitud
                          from servicios_publicos.servicio_contratado s
                          join servicios_publicos.cliente c on c.id = s.cliente_id where s.id = ${id}`;
    return f || null;
  }
  async crear(s) {
    const sql = obtenerConexion();
    const [f] = await sql`insert into servicios_publicos.servicio_contratado (cliente_id, tipo, estado)
      values (${s.clienteId}, ${s.tipo}, ${s.estado ?? 1})
      returning id, cliente_id, tipo, estado, fecha_contrato::text as fecha_contrato`;
    return f;
  }
  async actualizar(id, s) {
    const sql = obtenerConexion();
    const [f] = await sql`update servicios_publicos.servicio_contratado
      set tipo = ${s.tipo}, estado = coalesce(${s.estado}::smallint, estado) where id = ${id}
      returning id, cliente_id, tipo, estado, fecha_contrato::text as fecha_contrato`;
    return f || null;
  }
  async contarRelacionados(id) {
    const sql = obtenerConexion();
    const [f] = await sql`select
      (select count(*) from servicios_publicos.consumo where servicio_id = ${id})::int as consumos,
      (select count(*) from servicios_publicos.factura where servicio_id = ${id})::int as facturas`;
    return f;
  }
  async eliminar(id) {
    const sql = obtenerConexion();
    const filas = await sql`delete from servicios_publicos.servicio_contratado where id = ${id} returning id`;
    return filas.length === 1;
  }
}
module.exports = ServicioRepository;
