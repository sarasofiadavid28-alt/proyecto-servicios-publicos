import { useEffect, useState } from 'react';
import { clientes, servicios, consumos, facturas } from '../api/servicios.js';
import Tabla from '../components/Tabla.jsx';
import Formulario from '../components/Formulario.jsx';
import MensajeError from '../components/MensajeError.jsx';

const vacio = (x) => (x === null || x === undefined ? 'Sin dato' : x);

export default function Consumos() {
  const [listaClientes, setListaClientes] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [listaServicios, setListaServicios] = useState([]);
  const [servicioId, setServicioId] = useState('');
  const [filas, setFilas] = useState([]);
  const [valores, setValores] = useState({});
  const [ultimo, setUltimo] = useState(null); // consumo recién registrado, con el clima de la API externa
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => { clientes.listar().then(setListaClientes).catch((e) => setError(e.message)); }, []);

  const elegirCliente = async (id) => {
    setClienteId(id); setServicioId(''); setFilas([]); setUltimo(null); setError('');
    setListaServicios(id ? await servicios.porCliente(id).catch((e) => { setError(e.message); return []; }) : []);
  };
  const cargar = async (id) => {
    try { setFilas(await consumos.porServicio(id)); } catch (e) { setError(e.message); }
  };
  const elegirServicio = (id) => { setServicioId(id); setUltimo(null); setMensaje(''); if (id) cargar(id); else setFilas([]); };

  const registrar = async () => {
    setEnviando(true); setError(''); setMensaje('');
    try {
      const nuevo = await consumos.crear({
        servicio_id: Number(servicioId), periodo: valores.periodo, fecha_lectura: valores.fecha_lectura, cantidad: Number(valores.cantidad),
      });
      setUltimo(nuevo); setValores({}); await cargar(servicioId);
    } catch (e) { setError(e.message); } finally { setEnviando(false); }
  };
  const eliminar = async (f) => {
    if (!window.confirm('¿Eliminar este consumo?')) return;
    try { await consumos.eliminar(f.id); await cargar(servicioId); } catch (e) { setError(e.message); }
  };
  const facturar = async (f) => {
    setError(''); setMensaje('');
    try { const fac = await facturas.crear(f.id); setMensaje(`Factura n.º ${fac.id} creada por $${fac.valor_total}.`); } catch (e) { setError(e.message); }
  };

  return (
    <section>
      <h2>Consumos</h2>
      <MensajeError mensaje={error} />
      {mensaje && <p className="ok">{mensaje}</p>}
      <div className="panel fila">
        <label>Cliente
          <select value={clienteId} onChange={(e) => elegirCliente(e.target.value)}>
            <option value="">Selecciona…</option>
            {listaClientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </label>
        <label>Servicio
          <select value={servicioId} onChange={(e) => elegirServicio(e.target.value)} disabled={!clienteId}>
            <option value="">Selecciona…</option>
            {listaServicios.map((s) => <option key={s.id} value={s.id}>{s.tipo}</option>)}
          </select>
        </label>
      </div>

      {servicioId && (
        <>
          <div className="panel">
            <h3>Registrar consumo</h3>
            <Formulario
              campos={[
                { nombre: 'periodo', etiqueta: 'Periodo', ayuda: 'AAAA-MM, ej. 2026-11' },
                { nombre: 'fecha_lectura', etiqueta: 'Fecha de lectura', tipo: 'date' },
                { nombre: 'cantidad', etiqueta: 'Cantidad (m³ o kWh)', tipo: 'number' },
              ]}
              valores={valores} onCambio={setValores} onEnviar={registrar} enviando={enviando} textoBoton="Registrar"
            />
          </div>

          {ultimo && (
            <div className="panel clima">
              <h3>Clima del periodo {ultimo.periodo} (API externa)</h3>
              {ultimo.temperatura_promedio === null && ultimo.precipitacion_mm === null ? (
                <p>La API de clima no respondió. El consumo se registró sin ese dato.</p>
              ) : (
                <p>Temperatura promedio: <strong>{vacio(ultimo.temperatura_promedio)} °C</strong> · Lluvia acumulada: <strong>{vacio(ultimo.precipitacion_mm)} mm</strong></p>
              )}
            </div>
          )}

          <Tabla
            columnas={[
              { clave: 'periodo', titulo: 'Periodo' }, { clave: 'fecha_lectura', titulo: 'Lectura' },
              { clave: 'cantidad', titulo: 'Cantidad' },
              { clave: 'temperatura_promedio', titulo: 'Temp. °C', mostrar: (f) => vacio(f.temperatura_promedio) },
              { clave: 'precipitacion_mm', titulo: 'Lluvia mm', mostrar: (f) => vacio(f.precipitacion_mm) },
            ]}
            filas={filas}
            acciones={(f) => (
              <>
                <button className="secundario" onClick={() => facturar(f)}>Facturar</button>
                <button className="peligro" onClick={() => eliminar(f)}>Eliminar</button>
              </>
            )}
          />
        </>
      )}
    </section>
  );
}
