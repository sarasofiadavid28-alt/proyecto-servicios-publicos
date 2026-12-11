const { obtenerConexion } = require('../db/conexion');

// PATRÓN REPOSITORY
class ClienteRepository {
  async listarActivos() {
    const sql = obtenerConexion();
    return sql`select id, nombre, documento, direccion, ciudad, latitud::float8 as latitud, longitud::float8 as longitud, estado
               from servicios_publicos.cliente where estado = 1 order by id`;
  }
  async buscarActivo(id) {
    const sql = obtenerConexion();
    const [f] = await sql`select id, nombre, documento, direccion, ciudad, latitud::float8 as latitud, longitud::float8 as longitud, estado
                          from servicios_publicos.cliente where id = ${id} and estado = 1`;
    return f || null;
  }
  async crear(c, cuentaId) {
    const sql = obtenerConexion();
    const [f] = await sql`insert into servicios_publicos.cliente (cuenta_id, nombre, documento, direccion, ciudad, latitud, longitud)
      values (${cuentaId}, ${c.nombre}, ${c.documento}, ${c.direccion}, ${c.ciudad}, ${c.latitud}, ${c.longitud})
      returning id, nombre, documento, direccion, ciudad, latitud::float8 as latitud, longitud::float8 as longitud, estado`;
    return f;
  }
  async actualizar(id, c) {
    const sql = obtenerConexion();
    const [f] = await sql`update servicios_publicos.cliente
      set nombre = ${c.nombre}, documento = ${c.documento}, direccion = ${c.direccion}, ciudad = ${c.ciudad},
          latitud = ${c.latitud}, longitud = ${c.longitud}
      where id = ${id} and estado = 1
      returning id, nombre, documento, direccion, ciudad, latitud::float8 as latitud, longitud::float8 as longitud, estado`;
    return f || null;
  }
  // Borrado LÓGICO
  async desactivar(id) {
    const sql = obtenerConexion();
    const filas = await sql`update servicios_publicos.cliente set estado = 0 where id = ${id} and estado = 1 returning id`;
    return filas.length === 1;
  }
}
module.exports = ClienteRepository;
