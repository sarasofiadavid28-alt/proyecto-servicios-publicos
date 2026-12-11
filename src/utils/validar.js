const { AppError } = require('./errores');
const bad = (msg) => new AppError(400, msg);

const objeto = (b) => {
  if (b === null || typeof b !== 'object' || Array.isArray(b)) throw bad('El cuerpo debe ser un objeto JSON');
  return b;
};
const texto = (v, campo, { max, obligatorio = true } = {}) => {
  if (v === undefined || v === null || v === '') {
    if (obligatorio) throw bad(`${campo}: es obligatorio`);
    return null;
  }
  if (typeof v !== 'string') throw bad(`${campo}: debe ser texto`);
  const t = v.trim();
  if (!t) { if (obligatorio) throw bad(`${campo}: es obligatorio`); return null; }
  if (t.length > max) throw bad(`${campo}: máximo ${max} caracteres`);
  return t;
};
const entero = (v, campo) => {
  const n = typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : v;
  if (!Number.isInteger(n) || n <= 0) throw bad(`${campo}: debe ser un entero positivo`);
  return n;
};
const positivo = (v, campo) => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0) throw bad(`${campo}: debe ser un número positivo`);
  return n;
};
const enLista = (v, campo, lista) => {
  if (!lista.includes(v)) throw bad(`${campo}: debe ser uno de ${lista.join(', ')}`);
  return v;
};
const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
const fechaNoFutura = (v, campo) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw bad(`${campo}: formato AAAA-MM-DD`);
  const d = new Date(`${v}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) throw bad(`${campo}: fecha inválida`);
  if (v > hoy()) throw bad(`${campo}: no puede ser futura`);
  return v;
};
const periodo = (v, campo) => {
  if (typeof v !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) throw bad(`${campo}: formato AAAA-MM`);
  return v;
};
const coordenada = (v, campo, min, max) => {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw bad(`${campo}: debe estar entre ${min} y ${max}`);
  return n;
};

module.exports = { objeto, texto, entero, positivo, enLista, fechaNoFutura, periodo, coordenada };
