const { obtenerConexion } = require('../db/conexion');

const COLS = (sql) => sql`id, servicio_id, periodo, fecha_lectura::text as fecha_lectura, cantidad::float8 as cantidad,
  temperatura_promedio::float8 as temperatura_promedio, precipitacion_mm::float8 as precipitacion_mm`;

class ConsumoRepository {
  async porServicio(servicioId) {
    const sql = obtenerConexion();
    return sql`select ${COLS(sql)} from servicios_publicos.consumo where servicio_id = ${servicioId} order by periodo`;
  }
  async buscar(id) {
    const sql = obtenerConexion();
    const [f] = await sql`select ${COLS(sql)} from servicios_publicos.consumo where id = ${id}`;
    return f || null;
  }
  async crear(c) {
    const sql = obtenerConexion();
    const [f] = await sql`insert into servicios_publicos.consumo
      (servicio_id, periodo, fecha_lectura, cantidad, temperatura_promedio, precipitacion_mm)
      values (${c.servicioId}, ${c.periodo}, ${c.fechaLectura}, ${c.cantidad}, ${c.temperatura}, ${c.precipitacion})
      returning ${COLS(sql)}`;
    return f;
  }
  async actualizar(id, c) {
    const sql = obtenerConexion();
    const [f] = await sql`update servicios_publicos.consumo
      set periodo = ${c.periodo}, fecha_lectura = ${c.fechaLectura}, cantidad = ${c.cantidad}
      where id = ${id} returning ${COLS(sql)}`;
    return f || null;
  }
  async tieneFactura(id) {
    const sql = obtenerConexion();
    const filas = await sql`select 1 from servicios_publicos.factura where consumo_id = ${id}`;
    return filas.length > 0;
  }
  async eliminar(id) {
    const sql = obtenerConexion();
    const filas = await sql`delete from servicios_publicos.consumo where id = ${id} returning id`;
    return filas.length === 1;
  }
}
module.exports = ConsumoRepository;
