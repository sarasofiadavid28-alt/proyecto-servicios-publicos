require('dotenv').config();

function requerida(k) {
  if (!process.env[k]) throw new Error(`Falta la variable de entorno ${k}`);
  return process.env[k];
}

module.exports = Object.freeze({
  puerto: Number(process.env.PORT) || 3002,
  jwtSecret: requerida('JWT_SECRET'),
  serviciosUrl: requerida('SERVICIOS_URL'),
  serviciosTimeoutMs: Number(process.env.SERVICIOS_TIMEOUT_MS) || 70000,
  corsOrigin: process.env.CORS_ORIGIN || '*',
  ia: {
    apiKey: process.env.AI_API_KEY || '',
    baseUrl: process.env.AI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta',
    modelo: process.env.AI_MODEL || 'gemini-2.5-flash',
    timeoutMs: Number(process.env.AI_TIMEOUT_MS) || 20000,
    maxPqrs: Number(process.env.AI_MAX_PQRS) || 5,
  },
});
