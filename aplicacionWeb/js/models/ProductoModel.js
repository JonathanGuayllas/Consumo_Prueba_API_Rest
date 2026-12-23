'use strict';

class ProductoModel {
  constructor() {
    this.baseUrl = 'https://dummyjson.com/products';
    this.urlColeccion = `${this.baseUrl}?limit=5`;
    this.urlInexistente = `${this.baseUrl}/999999`;
  }

  async obtenerProductos() {
    return this._consultar(this.urlColeccion);
  }

  async obtenerProductoInexistente() {
    return this._consultar(this.urlInexistente);
  }

  async _consultar(url) {
    const response = await fetch(url);

    if (!response.ok) {
      let detalleServidor = response.statusText || 'Error en la solicitud';
      try {
        const cuerpoError = await response.json();
        if (cuerpoError && typeof cuerpoError.message === 'string') {
          detalleServidor = cuerpoError.message;
        }
      } catch {
        // Si la respuesta de error no contiene JSON válido, se conserva statusText.
      }
      const error = new Error(`Error HTTP ${response.status}: ${detalleServidor}`);
      error.esErrorHttp = true;
      throw error;
    }

    const data = await response.json();

    if (!data || !Array.isArray(data.products) || data.products.length < 5) {
      throw new Error('La respuesta del servicio no contiene una colección válida de al menos 5 productos.');
    }

    return {
      products: data.products,
      total: data.total,
      status: response.status
    };
  }
}
