require('dotenv').config();
const requeridas = ['DATABASE_URL', 'JWT_SECRET'];
const faltantes = requeridas.filter((k) => !process.env[k]);
if (faltantes.length) {
  console.error('Faltan variables de entorno:', faltantes.join(', '));
  throw new Error('Configuración incompleta');
}
module.exports = Object.freeze({
  puerto: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL,
  dbPrepare: process.env.DB_PREPARE === 'true',
  jwtSecret: process.env.JWT_SECRET,
  corsOrigin: process.env.CORS_ORIGIN || '*',
  clima: {
    baseUrl: process.env.CLIMA_BASE_URL || 'https://archive-api.open-meteo.com/v1/archive',
    timeoutMs: Number(process.env.CLIMA_TIMEOUT_MS) || 5000,
  },
});
