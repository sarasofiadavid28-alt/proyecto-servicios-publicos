// PATRÓN CIRCUIT BREAKER: tras N fallos seguidos "abre" el circuito y rechaza las llamadas
// durante un tiempo, evitando insistir en una API de IA que está fallando o sin cuota.
class CircuitBreaker {
  #umbral;
  #enfriamientoMs;
  #fallos = 0;
  #abiertoHasta = 0;

  constructor({ umbral = 3, enfriamientoMs = 60000 } = {}) {
    this.#umbral = umbral;
    this.#enfriamientoMs = enfriamientoMs;
  }

  async ejecutar(fn) {
    if (Date.now() < this.#abiertoHasta) {
      const e = new Error('Circuito abierto: servicio externo en enfriamiento');
      e.reintentable = false;
      throw e;
    }
    try {
      const r = await fn();
      this.#fallos = 0;
      return r;
    } catch (e) {
      this.#fallos += 1;
      if (this.#fallos >= this.#umbral) {
        this.#abiertoHasta = Date.now() + this.#enfriamientoMs;
        this.#fallos = 0;
      }
      throw e;
    }
  }
}
module.exports = CircuitBreaker;
