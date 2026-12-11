const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// PATRÓN DECORATOR: envuelve una función asíncrona añadiéndole reintentos con espera creciente,
// sin modificar su código. Solo reintenta si el error se marcó como `reintentable`.
function conReintentos(fn, { intentos = 3, esperaMs = 1000 } = {}) {
  return async (...args) => {
    let ultimo;
    for (let i = 1; i <= intentos; i += 1) {
      try {
        return await fn(...args);
      } catch (e) {
        ultimo = e;
        if (e.reintentable !== true || i === intentos) break;
        await esperar(esperaMs * i);
      }
    }
    throw ultimo;
  };
}
module.exports = conReintentos;
