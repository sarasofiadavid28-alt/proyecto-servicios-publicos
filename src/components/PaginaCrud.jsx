import { useCallback, useEffect, useState } from 'react';
import Tabla from './Tabla.jsx';
import Formulario from './Formulario.jsx';
import MensajeError from './MensajeError.jsx';

// Pantalla reutilizable de listar / crear / editar / eliminar.
// api: { listar, crear, actualizar?, eliminar? }; preparar(valores) convierte el formulario al cuerpo de la petición.
export default function PaginaCrud({ titulo, api, columnas, camposCrear, camposEditar, preparar = (v) => v, aFormulario = (f) => f, extra }) {
  const [filas, setFilas] = useState([]);
  const [valores, setValores] = useState({});
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    try { setFilas(await api.listar()); setError(''); } catch (e) { setError(e.message); }
  }, [api]);
  useEffect(() => { cargar(); }, [cargar]);

  const guardar = async () => {
    setEnviando(true);
    try {
      if (editando) await api.actualizar(editando, preparar(valores));
      else await api.crear(preparar(valores));
      setValores({}); setEditando(null); await cargar();
    } catch (e) { setError(e.message); } finally { setEnviando(false); }
  };
  const eliminar = async (fila) => {
    if (!window.confirm('¿Eliminar este registro?')) return;
    try { await api.eliminar(fila.id); await cargar(); } catch (e) { setError(e.message); }
  };
  const editar = (fila) => { setEditando(fila.id); setValores(aFormulario(fila)); setError(''); };
  const cancelar = () => { setEditando(null); setValores({}); };

  const campos = editando && camposEditar ? camposEditar : camposCrear;
  return (
    <section>
      <h2>{titulo}</h2>
      <MensajeError mensaje={error} />
      <div className="panel">
        <h3>{editando ? 'Editar' : 'Nuevo'}</h3>
        <Formulario
          campos={campos} valores={valores} onCambio={setValores} onEnviar={guardar} enviando={enviando}
          textoBoton={editando ? 'Guardar cambios' : 'Crear'} onCancelar={editando ? cancelar : undefined}
        />
      </div>
      <Tabla
        columnas={columnas} filas={filas}
        acciones={(f) => (
          <>
            {api.actualizar && <button className="secundario" onClick={() => editar(f)}>Editar</button>}
            {api.eliminar && <button className="peligro" onClick={() => eliminar(f)}>Eliminar</button>}
            {extra && extra(f, cargar, setError)}
          </>
        )}
      />
    </section>
  );
}
