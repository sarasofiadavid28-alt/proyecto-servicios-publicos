const { obtenerConexion } = require('../db/conexion');

const COLS = (sql) => sql`id, cliente_id, tipo, descripcion, estado, respuesta, fecha, fecha_respuesta`;

class PqrsRepository {
  async listar() {
    const sql = obtenerConexion();
    return sql`select ${COLS(sql)} from servicios_publicos.pqrs order by fecha desc, id desc`;
  }
  async buscar(id) {
    const sql = obtenerConexion();
    const [f] = await sql`select ${COLS(sql)} from servicios_publicos.pqrs where id = ${id}`;
    return f || null;
  }
  async crear(p) {
    const sql = obtenerConexion();
    const [f] = await sql`insert into servicios_publicos.pqrs (cliente_id, tipo, descripcion, estado)
      values (${p.clienteId}, ${p.tipo}, ${p.descripcion}, 'abierta') returning ${COLS(sql)}`;
    return f;
  }
  // Solo una PQRS abierta puede responderse; el cambio de estado ocurre aquí, no por la entrada del cliente
  async responder(id, respuesta) {
    const sql = obtenerConexion();
    const [f] = await sql`update servicios_publicos.pqrs
      set estado = 'respondida', respuesta = ${respuesta}, fecha_respuesta = now()
      where id = ${id} and estado = 'abierta' returning ${COLS(sql)}`;
    return f || null;
  }
}
module.exports = PqrsRepository;
