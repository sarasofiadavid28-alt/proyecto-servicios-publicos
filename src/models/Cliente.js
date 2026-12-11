const v = require('../utils/validar');

class Cliente {
  #nombre; #documento; #direccion; #ciudad; #latitud = null; #longitud = null;

  // estado y cuenta_id NO se toman de la entrada: los controla el servidor
  static desdeEntrada(b) {
    v.objeto(b);
    const c = new Cliente();
    c.nombre = b.nombre; c.documento = b.documento; c.direccion = b.direccion; c.ciudad = b.ciudad;
    c.latitud = b.latitud; c.longitud = b.longitud;
    return c;
  }
  get nombre() { return this.#nombre; }
  set nombre(x) { this.#nombre = v.texto(x, 'nombre', { max: 150 }); }
  get documento() { return this.#documento; }
  set documento(x) {
    const t = v.texto(x, 'documento', { max: 20 });
    if (!/^[A-Za-z0-9-]+$/.test(t)) throw new (require('../utils/errores').AppError)(400, 'documento: solo letras, números y guion');
    this.#documento = t;
  }
  get direccion() { return this.#direccion; }
  set direccion(x) { this.#direccion = v.texto(x, 'direccion', { max: 200 }); }
  get ciudad() { return this.#ciudad; }
  set ciudad(x) { this.#ciudad = v.texto(x, 'ciudad', { max: 100 }); }
  get latitud() { return this.#latitud; }
  set latitud(x) { this.#latitud = v.coordenada(x, 'latitud', -90, 90); }
  get longitud() { return this.#longitud; }
  set longitud(x) { this.#longitud = v.coordenada(x, 'longitud', -180, 180); }
}
module.exports = Cliente;
