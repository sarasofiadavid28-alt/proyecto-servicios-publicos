const postgres = require('postgres');
const config = require('../config/env');

// PATRÓN SINGLETON: un único pool de conexiones para todo el servicio.
let sql = null;
function obtenerConexion() {
  if (!sql) {
    sql = postgres(config.databaseUrl, {
      ssl: process.env.DB_SSL === 'false' ? false : 'require', // 'false' solo para pruebas locales
      prepare: config.dbPrepare, // false en Vercel (transaction pooler)
      max: 5,
      idle_timeout: 20,
      connect_timeout: 15,
    });
  }
  return sql;
}
module.exports = { obtenerConexion };
