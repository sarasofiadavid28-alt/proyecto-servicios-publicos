// Capa única de acceso a los backends: adjunta el JWT y traduce errores a mensajes legibles.
const CLAVE = 'token';
export const obtenerToken = () => localStorage.getItem(CLAVE);
export const guardarToken = (t) => localStorage.setItem(CLAVE, t);
export const borrarToken = () => localStorage.removeItem(CLAVE);

export class ApiError extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

const MENSAJES = {
  400: 'Los datos enviados no son válidos.',
  401: 'Tu sesión venció o no es válida. Inicia sesión de nuevo.',
  404: 'No se encontró lo que buscas.',
  409: 'La operación entra en conflicto con datos existentes.',
  500: 'El servidor tuvo un problema. Intenta de nuevo.',
  502: 'Un servicio del que depende esta operación no respondió.',
  503: 'El servicio no está disponible en este momento.',
};

export const urlBase = (nombre) => {
  const url = import.meta.env[nombre];
  if (!url) throw new ApiError(0, `Falta configurar ${nombre} en el archivo .env`);
  return url.replace(/\/+$/, '');
};

async function mensajeDe(res) {
  try {
    const cuerpo = await res.json();
    if (cuerpo && typeof cuerpo.error === 'string') return cuerpo.error;
  } catch { /* la respuesta no era JSON */ }
  return MENSAJES[res.status] || 'Ocurrió un error inesperado.';
}

export async function pedir(base, ruta, { metodo = 'GET', cuerpo, blob = false, conToken = true } = {}) {
  const headers = {};
  if (cuerpo !== undefined) headers['Content-Type'] = 'application/json';
  const token = obtenerToken();
  if (conToken && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${urlBase(base)}${ruta}`, {
      method: metodo,
      headers,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(0, 'No se pudo conectar con el servidor. Si está en Render gratuito, espera un minuto a que despierte.');
  }

  if (!res.ok) {
    if (res.status === 401 && conToken) {
      borrarToken();
      window.dispatchEvent(new Event('sesion-vencida'));
    }
    throw new ApiError(res.status, await mensajeDe(res));
  }
  if (blob) {
    const disp = res.headers.get('Content-Disposition') || '';
    const nombre = (/filename="?([^";]+)"?/.exec(disp) || [])[1] || 'reporte.pdf';
    return { blob: await res.blob(), nombre };
  }
  return res.json();
}
