const { obtenerConexion } = require('../db/conexion');

// state y códigos de un solo uso viven en la BD (no en memoria): el servicio puede
// reiniciarse o tener varias instancias en la nube.
class OAuthRepository {
  async guardarState(state, minutos) {
    const sql = obtenerConexion();
    await sql`delete from authentication.oauth_state where expira_en < now()`;
    await sql`insert into authentication.oauth_state (state, expira_en)
              values (${state}, now() + make_interval(mins => ${minutos}::int))`;
  }

  // Borrado atómico: devuelve true solo si existía y no estaba vencido (un solo uso).
  async consumirState(state) {
    const sql = obtenerConexion();
    const filas = await sql`delete from authentication.oauth_state
                            where state = ${state} and expira_en > now() returning state`;
    return filas.length === 1;
  }

  async crearCodigo(cuentaId, codigo, minutos) {
    const sql = obtenerConexion();
    await sql`delete from authentication.codigo_unico where expira_en < now() or usado = true`;
    await sql`insert into authentication.codigo_unico (codigo, cuenta_id, expira_en)
              values (${codigo}, ${cuentaId}, now() + make_interval(mins => ${minutos}::int))`;
  }

  // UPDATE atómico: un código solo se puede canjear una vez y mientras no haya vencido.
  async canjearCodigo(codigo) {
    const sql = obtenerConexion();
    const [fila] = await sql`update authentication.codigo_unico set usado = true
                             where codigo = ${codigo} and usado = false and expira_en > now()
                             returning cuenta_id`;
    return fila ? fila.cuenta_id : null;
  }
}
module.exports = OAuthRepository;
