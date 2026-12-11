import { useEffect, useState } from 'react';
import { clientes, facturas } from '../api/servicios.js';
import { pdfFactura, pdfConsumos, pdfPqrs } from '../api/reportes.js';
import Tabla from '../components/Tabla.jsx';
import MensajeError from '../components/MensajeError.jsx';

export default function Reportes() {
  const [lista, setLista] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [listaFacturas, setListaFacturas] = useState([]);
  const [ocupado, setOcupado] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { clientes.listar().then(setLista).catch((e) => setError(e.message)); }, []);

  const elegir = async (id) => {
    setClienteId(id); setListaFacturas([]); setError('');
    if (id) setListaFacturas(await facturas.porCliente(id).catch((e) => { setError(e.message); return []; }));
  };
  const descargar = async (clave, accion) => {
    setOcupado(clave); setError('');
    try { await accion(); } catch (e) { setError(e.message); } finally { setOcupado(''); }
  };
  const pagar = async (f) => {
    try { await facturas.pagar(f.id); await elegir(clienteId); } catch (e) { setError(e.message); }
  };

  return (
    <section>
      <h2>Reportes en PDF</h2>
      <p className="nota">El PDF lo genera el servicio de reportes. Los textos sugeridos por IA salen marcados y requieren revisión humana. Si el servicio estaba dormido, la primera descarga puede tardar cerca de un minuto.</p>
      <MensajeError mensaje={error} />

      <div className="panel">
        <h3>Reporte de PQRS</h3>
        <button disabled={ocupado === 'pqrs'} onClick={() => descargar('pqrs', pdfPqrs)}>{ocupado === 'pqrs' ? 'Generando…' : 'Descargar PDF de PQRS'}</button>
      </div>

      <div className="panel">
        <h3>Por cliente</h3>
        <label>Cliente
          <select value={clienteId} onChange={(e) => elegir(e.target.value)}>
            <option value="">Selecciona…</option>
            {lista.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </label>
        {clienteId && (
          <p><button disabled={ocupado === 'consumos'} onClick={() => descargar('consumos', () => pdfConsumos(clienteId))}>
            {ocupado === 'consumos' ? 'Generando…' : 'Descargar PDF de consumos'}
          </button></p>
        )}
      </div>

      {clienteId && (
        <>
          <h3>Facturas del cliente</h3>
          <Tabla
            vacio="Este cliente no tiene facturas. Crea una desde la pantalla de consumos."
            columnas={[
              { clave: 'id', titulo: 'N.º' }, { clave: 'servicio', titulo: 'Servicio', mostrar: (f) => f.servicio.tipo },
              { clave: 'periodo', titulo: 'Periodo', mostrar: (f) => f.consumo.periodo },
              { clave: 'valor_total', titulo: 'Valor', mostrar: (f) => `$${f.valor_total}` }, { clave: 'estado', titulo: 'Estado' },
            ]}
            filas={listaFacturas}
            acciones={(f) => (
              <>
                <button disabled={ocupado === `f${f.id}`} onClick={() => descargar(`f${f.id}`, () => pdfFactura(f.id))}>
                  {ocupado === `f${f.id}` ? 'Generando…' : 'Descargar PDF'}
                </button>
                {f.estado !== 'pagada' && <button className="secundario" onClick={() => pagar(f)}>Marcar pagada</button>}
              </>
            )}
          />
        </>
      )}
    </section>
  );
}
