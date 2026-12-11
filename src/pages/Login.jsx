import { useSearchParams } from 'react-router-dom';
import { urlLoginGoogle } from '../api/auth.js';
import MensajeError from '../components/MensajeError.jsx';

export default function Login() {
  const [params] = useSearchParams();
  let destino = '';
  let errorConfig = '';
  try { destino = urlLoginGoogle(); } catch (e) { errorConfig = e.message; }
  return (
    <main className="login">
      <h1>Servicios públicos</h1>
      <p>Gestiona clientes, consumos, facturas y PQRS.</p>
      <MensajeError mensaje={params.get('error') || errorConfig} />
      <a className="boton" href={destino}>Iniciar sesión con Google</a>
    </main>
  );
}
