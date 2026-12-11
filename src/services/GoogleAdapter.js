const config = require('../config/env');
const { AppError } = require('../utils/errores');

const URL_AUTORIZACION = 'https://accounts.google.com/o/oauth2/v2/auth';
const URL_TOKEN = 'https://oauth2.googleapis.com/token';
const URL_USERINFO = 'https://openidconnect.googleapis.com/v1/userinfo';

// PATRÓN ADAPTER: traduce las respuestas de Google ({sub, email, email_verified, name, picture})
// al formato propio del dominio ({sub, correo, correoVerificado, nombre, foto}).
class GoogleAdapter {
  urlAutorizacion(state) {
    const params = new URLSearchParams({
      client_id: config.google.clientId,
      redirect_uri: config.google.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account',
    });
    return `${URL_AUTORIZACION}?${params}`;
  }

  async obtenerPerfil(code) {
    try {
      const rToken = await fetch(URL_TOKEN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: config.google.clientId,
          client_secret: config.google.clientSecret,
          redirect_uri: config.google.redirectUri,
          grant_type: 'authorization_code',
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (!rToken.ok) throw new AppError(401, 'Google rechazó el código de autorización');
      const { access_token: accessToken } = await rToken.json();

      const rInfo = await fetch(URL_USERINFO, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(10000),
      });
      if (!rInfo.ok) throw new AppError(502, 'No fue posible obtener el perfil desde Google');
      const d = await rInfo.json();
      return { sub: d.sub, correo: d.email, correoVerificado: d.email_verified === true, nombre: d.name, foto: d.picture };
    } catch (e) {
      if (e instanceof AppError) throw e;
      console.error('[GoogleAdapter]', e.message);
      throw new AppError(502, 'No fue posible comunicarse con Google');
    }
  }
}
module.exports = GoogleAdapter;
