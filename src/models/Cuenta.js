const { AppError } = require('../utils/errores');

// Clase de dominio con campos privados (#) y setters que validan.
class Cuenta {
  #id;
  #correo;
  #nombre;
  #fotoUrl;

  constructor({ id = null, correo, nombre = null, foto_url = null }) {
    this.#id = id;
    this.correo = correo;
    this.nombre = nombre;
    this.fotoUrl = foto_url;
  }

  get id() { return this.#id; }
  get correo() { return this.#correo; }
  get nombre() { return this.#nombre; }
  get fotoUrl() { return this.#fotoUrl; }

  set correo(valor) {
    if (typeof valor !== 'string' || valor.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
      throw new AppError(400, 'correo: formato inválido');
    }
    this.#correo = valor.trim().toLowerCase();
  }

  set nombre(valor) {
    if (valor == null || valor === '') { this.#nombre = null; return; }
    if (typeof valor !== 'string' || valor.length > 150) throw new AppError(400, 'nombre: excede 150 caracteres');
    this.#nombre = valor.trim();
  }

  set fotoUrl(valor) {
    this.#fotoUrl = typeof valor === 'string' && valor.length <= 500 ? valor : null;
  }

  // Solo datos no sensibles (nunca google_sub ni secretos)
  aPerfil() {
    return { id: this.#id, correo: this.#correo, nombre: this.#nombre, foto: this.#fotoUrl };
  }
}
module.exports = Cuenta;
