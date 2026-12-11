import { useEffect, useState } from 'react';
import PaginaCrud from '../components/PaginaCrud.jsx';
import Formulario from '../components/Formulario.jsx';
import { clientes, pqrs } from '../api/servicios.js';

const TIPOS = ['Petición', 'Queja', 'Reclamo', 'Sugerencia'].map((t) => ({ valor: t, texto: t }));

export default function Pqrs() {
  const [lista, setLista] = useState([]);
  const [respondiendo, setRespondiendo] = useState(null);
  const [texto, setTexto] = useState({});
  useEffect(() => { clientes.listar().then(setLista).catch(() => setLista([])); }, []);

  const enviarRespuesta = async (recargar, setError) => {
    try { await pqrs.responder(respondiendo, texto.respuesta); setRespondiendo(null); setTexto({}); await recargar(); } catch (e) { setError(e.message); }
  };

  return (
    <>
      <PaginaCrud
        titulo="PQRS" api={pqrs}
        camposCrear={[
          { nombre: 'cliente_id', etiqueta: 'Cliente', tipo: 'select', opciones: lista.map((c) => ({ valor: c.id, texto: c.nombre })) },
          { nombre: 'tipo', etiqueta: 'Tipo', tipo: 'select', opciones: TIPOS },
          { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea' },
        ]}
        preparar={(v) => ({ ...v, cliente_id: Number(v.cliente_id) })}
        columnas={[
          { clave: 'id', titulo: 'N.º' }, { clave: 'tipo', titulo: 'Tipo' }, { clave: 'estado', titulo: 'Estado' },
          { clave: 'descripcion', titulo: 'Descripción' },
        ]}
        extra={(f, recargar, setError) => f.estado === 'abierta' && (
          respondiendo === f.id ? (
            <div className="en-linea">
              <Formulario
                campos={[{ nombre: 'respuesta', etiqueta: 'Respuesta', tipo: 'textarea' }]}
                valores={texto} onCambio={setTexto} onEnviar={() => enviarRespuesta(recargar, setError)}
                onCancelar={() => setRespondiendo(null)} textoBoton="Responder"
              />
            </div>
          ) : <button onClick={() => setRespondiendo(f.id)}>Responder</button>
        )}
      />
      <p className="nota">Una PQRS nace abierta y solo pasa a respondida al responderla. No se edita ni se elimina.</p>
    </>
  );
}
