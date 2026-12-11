const app = require('./app');
const config = require('./config/env');

if (!process.env.VERCEL) {
  app.listen(config.puerto, () => console.log(`srv-autenticacion escuchando en el puerto ${config.puerto}`));
}
module.exports = app; // Vercel usa la exportación
