import { useEffect, useState } from 'react';
import PaginaCrud from '../components/PaginaCrud.jsx';
import { clientes, servicios } from '../api/servicios.js';

const TIPOS = ['Acueducto', 'Energía', 'Gas'].map((t) => ({ valor: t, texto: t }));

export default function Servicios() {
  const [lista, setLista] = useState([]);
  useEffect(() => { clientes.listar().then(setLista).catch(() => setLista([])); }, []);
  const opcionesCliente = lista.map((c) => ({ valor: c.id, texto: `${c.id} · ${c.nombre}` }));
  const nombreDe = (id) => (lista.find((c) => c.id === id) || {}).nombre || `Cliente ${id}`;

  return (
    <PaginaCrud
      titulo="Servicios contratados" api={servicios}
      camposCrear={[
        { nombre: 'cliente_id', etiqueta: 'Cliente', tipo: 'select', opciones: opcionesCliente },
        { nombre: 'tipo', etiqueta: 'Tipo de servicio', tipo: 'select', opciones: TIPOS },
      ]}
      camposEditar={[
        { nombre: 'tipo', etiqueta: 'Tipo de servicio', tipo: 'select', opciones: TIPOS },
        { nombre: 'estado', etiqueta: 'Estado', tipo: 'select', opciones: [{ valor: 1, texto: 'Activo' }, { valor: 0, texto: 'Inactivo' }] },
      ]}
      preparar={(v) => ({ ...v, ...(v.cliente_id ? { cliente_id: Number(v.cliente_id) } : {}), ...(v.estado !== undefined ? { estado: Number(v.estado) } : {}) })}
      aFormulario={(f) => ({ cliente_id: f.cliente_id, tipo: f.tipo, estado: f.estado })}
      columnas={[
        { clave: 'id', titulo: 'N.º' },
        { clave: 'cliente_id', titulo: 'Cliente', mostrar: (f) => nombreDe(f.cliente_id) },
        { clave: 'tipo', titulo: 'Tipo' },
        { clave: 'estado', titulo: 'Estado', mostrar: (f) => (f.estado === 1 ? 'Activo' : 'Inactivo') },
      ]}
    />
  );
}
