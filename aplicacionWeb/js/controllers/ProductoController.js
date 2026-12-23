'use strict';

class ProductoController {
  constructor(model, view) {
    this.model = model;
    this.view = view;
  }

  iniciar() {
    this.view.vincularEventos(
      () => this.manejarConsultaProductos(),
      () => this.manejarPruebaError()
    );
  }

  async manejarConsultaProductos() {
    await this._ejecutarAccion(() => this.model.obtenerProductos());
  }

  async manejarPruebaError() {
    await this._ejecutarAccion(() => this.model.obtenerProductoInexistente());
  }

  async _ejecutarAccion(operacion) {
    this.view.alternarControles(true);
    this.view.mostrarEstado('Consultando productos en el servicio…', 'cargando');

    try {
      const resultado = await operacion();
      this.view.renderizarProductos(resultado.products);
      this.view.mostrarEstado(
        `Solicitud completada (HTTP ${resultado.status}). Se muestran ${resultado.products.length} productos de un total de ${resultado.total}.`,
        'exito'
      );
    } catch (error) {
      this.view.limpiarLista();
      const mensaje =
        error && error.esErrorHttp
          ? `${error.message} El servidor respondió correctamente, pero no pudo satisfacer la consulta solicitada.`
          : `No fue posible conectar con el servicio web: ${error instanceof Error ? error.message : 'error desconocido'}.`;
      this.view.mostrarEstado(mensaje, 'error');
    } finally {
      this.view.alternarControles(false);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const modelo = new ProductoModel();
  const vista = new ProductoView();
  const controlador = new ProductoController(modelo, vista);
  controlador.iniciar();
});
