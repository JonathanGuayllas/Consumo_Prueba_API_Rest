'use strict';

class ProductoView {
  constructor() {
    this.btnConsultar = document.getElementById('btn-consultar');
    this.btnError = document.getElementById('btn-error');
    this.estadoEl = document.getElementById('estado');
    this.listaProductosEl = document.getElementById('lista-productos');
    this.contadorEl = document.getElementById('contador-productos');

    this.formateadorPrecio = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    });
  }

  vincularEventos(onConsultar, onProbarError) {
    this.btnConsultar.addEventListener('click', onConsultar);
    this.btnError.addEventListener('click', onProbarError);
  }

  alternarControles(deshabilitar) {
    this.btnConsultar.disabled = deshabilitar;
    this.btnError.disabled = deshabilitar;
  }

  mostrarEstado(mensaje, tipo) {
    this.estadoEl.hidden = false;
    this.estadoEl.className = `estado estado--${tipo}`;
    this.estadoEl.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
    this.estadoEl.textContent = mensaje;
  }

  limpiarLista() {
    this.listaProductosEl.replaceChildren();
    this.contadorEl.hidden = true;
    this.contadorEl.textContent = '';
  }

  renderizarProductos(productos) {
    const fragmento = document.createDocumentFragment();

    for (const producto of productos) {
      fragmento.appendChild(this._crearTarjetaProducto(producto));
    }

    this.listaProductosEl.replaceChildren(fragmento);
    this.contadorEl.hidden = false;
    this.contadorEl.textContent = `${productos.length} productos mostrados`;
  }

  _esUrlHttpsSegura(url) {
    return typeof url === 'string' && url.startsWith('https://');
  }

  _crearTarjetaProducto(producto) {
    const item = document.createElement('li');
    item.className = 'producto-card';

    const contenedorImagen = document.createElement('div');
    contenedorImagen.className = 'producto-imagen-wrap';

    if (this._esUrlHttpsSegura(producto.thumbnail)) {
      const imagen = document.createElement('img');
      imagen.className = 'producto-imagen';
      imagen.src = producto.thumbnail;
      imagen.alt = typeof producto.title === 'string' ? producto.title : 'Imagen de producto';
      imagen.loading = 'lazy';
      contenedorImagen.appendChild(imagen);
    } else {
      const textoSinImagen = document.createElement('span');
      textoSinImagen.className = 'producto-sin-imagen';
      textoSinImagen.textContent = 'Sin imagen disponible';
      contenedorImagen.appendChild(textoSinImagen);
    }

    const cuerpo = document.createElement('div');
    cuerpo.className = 'producto-cuerpo';

    const categoria = document.createElement('span');
    categoria.className = 'producto-categoria';
    categoria.textContent = typeof producto.category === 'string' ? producto.category : 'Sin categoría';

    const titulo = document.createElement('h3');
    titulo.className = 'producto-titulo';
    titulo.textContent = typeof producto.title === 'string' ? producto.title : 'Producto sin nombre';

    const precio = document.createElement('p');
    precio.className = 'producto-precio';
    const valorPrecio = Number(producto.price);
    precio.textContent = Number.isFinite(valorPrecio)
      ? this.formateadorPrecio.format(valorPrecio)
      : 'Precio no disponible';

    cuerpo.append(categoria, titulo, precio);
    item.append(contenedorImagen, cuerpo);

    return item;
  }
}
