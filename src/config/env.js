require('dotenv').config();

const requeridas = ['DATABASE_URL', 'JWT_SECRET', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REDIRECT_URI', 'APP_REDIRECT_URL'];
const faltantes = requeridas.filter((k) => !process.env[k]);
if (faltantes.length) {
  console.error('Faltan variables de entorno:', faltantes.join(', '));
  throw new Error('Configuración incompleta');
}

module.exports = Object.freeze({
  puerto: Number(process.env.PORT) || 3001,
  databaseUrl: process.env.DATABASE_URL,
  dbPrepare: process.env.DB_PREPARE === 'true',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URI,
  },
  appRedirectUrl: process.env.APP_REDIRECT_URL,
  corsOrigin: process.env.CORS_ORIGIN || '*',
});
