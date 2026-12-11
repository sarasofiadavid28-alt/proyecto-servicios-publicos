import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { canjearCodigo } from '../api/auth.js';
import { guardarToken } from '../api/http.js';
import MensajeError from '../components/MensajeError.jsx';

export default function Callback({ alIniciar }) {
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const [error, setError] = useState('');
  const usado = useRef(false); // el código es de un solo uso: evita canjearlo dos veces (StrictMode)

  useEffect(() => {
    if (usado.current) return;
    usado.current = true;
    const codigo = params.get('codigo');
    const fallo = params.get('error');
    if (fallo) { setError(fallo); return; }
    if (!codigo) { setError('No llegó el código de acceso. Intenta iniciar sesión de nuevo.'); return; }
    canjearCodigo(codigo)
      .then(({ token }) => { guardarToken(token); alIniciar(); navegar('/', { replace: true }); }) // replace limpia el código de la URL
      .catch((e) => setError(e.message));
  }, [params, navegar, alIniciar]);

  return (
    <main className="login">
      {error ? <><MensajeError mensaje={error} /><a href="/">Volver al inicio</a></> : <p>Iniciando sesión…</p>}
    </main>
  );
}
