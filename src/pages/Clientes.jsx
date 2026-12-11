import PaginaCrud from '../components/PaginaCrud.jsx';
import { clientes } from '../api/servicios.js';

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre' },
  { nombre: 'documento', etiqueta: 'Documento', ayuda: '5 a 15 dígitos' },
  { nombre: 'direccion', etiqueta: 'Dirección' },
  { nombre: 'ciudad', etiqueta: 'Ciudad' },
  { nombre: 'latitud', etiqueta: 'Latitud', tipo: 'number', ayuda: 'Ej. 6.2442' },
  { nombre: 'longitud', etiqueta: 'Longitud', tipo: 'number', ayuda: 'Ej. -75.5812' },
];
const aNumeros = (v) => ({ ...v, latitud: Number(v.latitud), longitud: Number(v.longitud) });

export default function Clientes() {
  return (
    <PaginaCrud
      titulo="Clientes" api={clientes} camposCrear={campos} preparar={aNumeros}
      columnas={[
        { clave: 'id', titulo: 'N.º' }, { clave: 'nombre', titulo: 'Nombre' },
        { clave: 'documento', titulo: 'Documento' }, { clave: 'ciudad', titulo: 'Ciudad' },
      ]}
    />
  );
}
