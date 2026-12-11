// campos: [{ nombre, etiqueta, tipo: 'text'|'number'|'date'|'select'|'textarea', opciones?: [{valor, texto}], ... }]
export default function Formulario({ campos, valores, onCambio, onEnviar, onCancelar, enviando, textoBoton = 'Guardar' }) {
  const cambiar = (nombre) => (e) => onCambio({ ...valores, [nombre]: e.target.value });
  return (
    <form className="formulario" onSubmit={(e) => { e.preventDefault(); onEnviar(); }}>
      {campos.map((c) => (
        <label key={c.nombre}>
          {c.etiqueta}
          {c.tipo === 'select' ? (
            <select value={valores[c.nombre] ?? ''} onChange={cambiar(c.nombre)} required={c.requerido !== false}>
              <option value="">Selecciona…</option>
              {c.opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
            </select>
          ) : c.tipo === 'textarea' ? (
            <textarea rows={3} value={valores[c.nombre] ?? ''} onChange={cambiar(c.nombre)} required={c.requerido !== false} />
          ) : (
            <input
              type={c.tipo || 'text'}
              step={c.tipo === 'number' ? 'any' : undefined}
              placeholder={c.ayuda}
              value={valores[c.nombre] ?? ''}
              onChange={cambiar(c.nombre)}
              required={c.requerido !== false}
            />
          )}
        </label>
      ))}
      <div className="botones">
        <button type="submit" disabled={enviando}>{enviando ? 'Guardando…' : textoBoton}</button>
        {onCancelar && <button type="button" className="secundario" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  );
}
