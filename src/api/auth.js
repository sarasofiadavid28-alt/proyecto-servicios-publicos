import { pedir, urlBase } from './http.js';

export const urlLoginGoogle = () => `${urlBase('VITE_AUTH_URL')}/api/auth/google`;
export const canjearCodigo = (codigo) =>
  pedir('VITE_AUTH_URL', '/api/auth/oauth/token', { metodo: 'POST', cuerpo: { codigo }, conToken: false });
export const perfil = () => pedir('VITE_AUTH_URL', '/api/auth/perfil');
