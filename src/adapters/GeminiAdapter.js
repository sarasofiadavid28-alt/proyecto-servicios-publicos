const config = require('../config/env');
const CircuitBreaker = require('../patterns/CircuitBreaker');
const conReintentos = require('../patterns/conReintentos');

// PATRÓN ADAPTER: convierte la respuesta de Gemini ({candidates:[{content:{parts:[{text}]}}]})
// al formato del dominio {texto, generadoPorIA}. Si el proveedor cambia, solo se toca esta clase.
// Combina DECORATOR (reintentos) + CIRCUIT BREAKER. Nunca lanza: ante cualquier falla devuelve el texto de respaldo.
class GeminiAdapter {
  #breaker = new CircuitBreaker({ umbral: 3, enfriamientoMs: 60000 });
  #generar;

  constructor() {
    this.#generar = conReintentos(this.#llamar.bind(this), { intentos: 2, esperaMs: 800 });
  }

  async #llamar(prompt) {
    let r;
    try {
      r = await fetch(`${config.ia.baseUrl}/models/${config.ia.modelo}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.ia.apiKey },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
        }),
        signal: AbortSignal.timeout(config.ia.timeoutMs),
      });
    } catch (e) {
      const err = new Error(`IA sin respuesta: ${e.message}`);
      err.reintentable = true;
      throw err;
    }
    if (!r.ok) {
      const err = new Error(`IA respondió HTTP ${r.status}`); // 429 = cuota agotada
      err.reintentable = r.status >= 500;
      throw err;
    }
    const json = await r.json();
    const partes = json && json.candidates && json.candidates[0] && json.candidates[0].content
      ? json.candidates[0].content.parts : null;
    const texto = Array.isArray(partes) ? partes.map((p) => p.text || '').join('').trim() : '';
    if (!texto) {
      const err = new Error('IA devolvió una respuesta vacía');
      err.reintentable = false;
      throw err;
    }
    return texto.replace(/[*#`_]/g, '').trim();
  }

  async generarTexto(prompt, textoRespaldo) {
    if (!config.ia.apiKey) {
      console.error('[IA] AI_API_KEY no configurada');
      return { texto: textoRespaldo, generadoPorIA: false };
    }
    try {
      const texto = await this.#breaker.ejecutar(() => this.#generar(prompt));
      return { texto, generadoPorIA: true };
    } catch (e) {
      console.error('[IA] falla controlada:', e.message);
      return { texto: textoRespaldo, generadoPorIA: false };
    }
  }
}
module.exports = GeminiAdapter;
