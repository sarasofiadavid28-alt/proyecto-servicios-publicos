const { obtenerConexion } = require('../db/conexion');
const Cuenta = require('../models/Cuenta');

// PATRÓN REPOSITORY: aísla el SQL de la entidad Cuenta. Consultas siempre parametrizadas.
class CuentaRepository {
  async buscarPorId(id) {
    const sql = obtenerConexion();
    const [fila] = await sql`select id, correo, nombre, foto_url from authentication.cuenta where id = ${id}`;
    return fila ? new Cuenta(fila) : null;
  }

  // El correo identifica la cuenta: si existe se reutiliza, si no se crea (sin duplicar).
  async crearOReutilizar(cuenta, googleSub) {
    const sql = obtenerConexion();
    const [fila] = await sql`
      insert into authentication.cuenta (correo, nombre, foto_url, google_sub)
      values (${cuenta.correo}, ${cuenta.nombre}, ${cuenta.fotoUrl}, ${googleSub})
      on conflict (correo) do update
        set nombre = excluded.nombre,
            foto_url = excluded.foto_url,
            google_sub = coalesce(authentication.cuenta.google_sub, excluded.google_sub)
      returning id, correo, nombre, foto_url`;
    return new Cuenta(fila);
  }
}
module.exports = CuentaRepository;
