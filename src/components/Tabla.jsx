// columnas: [{ clave, titulo, mostrar?(fila) }]; acciones?(fila) devuelve botones
export default function Tabla({ columnas, filas, acciones, vacio = 'Aún no hay registros.' }) {
  if (!filas || filas.length === 0) return <p className="vacio">{vacio}</p>;
  return (
    <div className="tabla-scroll">
      <table>
        <thead>
          <tr>
            {columnas.map((c) => <th key={c.clave}>{c.titulo}</th>)}
            {acciones && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.id}>
              {columnas.map((c) => <td key={c.clave}>{c.mostrar ? c.mostrar(f) : (f[c.clave] ?? '—')}</td>)}
              {acciones && <td className="acciones">{acciones(f)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
