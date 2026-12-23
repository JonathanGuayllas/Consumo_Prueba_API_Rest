# Registro de actividades — Práctica API REST (DummyJSON)

Fecha de ejecución de pruebas: `2026-12-23`

## Actividad A. Exploración de endpoints

Se probaron los cuatro endpoints solicitados mediante solicitudes `GET` (registradas en [resultados-pruebas.json](./resultados-pruebas.json) y visualizables en [reporte-pruebas-http.html](./reporte-pruebas-http.html)).

| Método | Endpoint | Código HTTP | Tiempo | Campos de interés y observación |
| --- | --- | --- | --- | --- |
| `GET` | `https://dummyjson.com/products?limit=5` | `200 OK` | 374 ms | Colección con `products` (5 elementos), `total: 194`, `skip: 0`, `limit: 5`. Cada producto incluye `id`, `title`, `category`, `price` y `thumbnail`. |
| `GET` | `https://dummyjson.com/products/1` | `200 OK` | 32 ms | Recurso único: `#1 Essence Mascara Lash Princess`, categoría `beauty`, precio `9.99`. No viene dentro de un arreglo `products`. |
| `GET` | `https://dummyjson.com/products/search?q=phone` | `200 OK` | 232 ms | Colección filtrada por búsqueda (`total: 23`, `skip: 0`, `limit: 23`), primer elemento: `#101 Apple AirPods Max Silver` (`mobile-accessories`, `549.99`). |
| `GET` | `https://dummyjson.com/products/999999` | `404 Not Found` | 1113 ms | Respuesta de error controlado: `{"message":"Product with id '999999' not found"}`. |

---

## Actividad C. Prueba de métodos HTTP (`POST` y `DELETE`)

Se utilizaron únicamente datos ficticios sin información personal real.

### 1. Creación simulada (`POST /products/add`)
- **Solicitud:** `POST https://dummyjson.com/products/add`
- **Cabecera:** `Content-Type: application/json`
- **Cuerpo enviado:**
  ```json
  {
    "title": "Teclado Mecánico Compacto",
    "price": 59.99,
    "category": "electronics",
    "description": "Producto ficticio para práctica de API REST"
  }
  ```
- **Respuesta recibida:** `201 Created` (259 ms)
  ```json
  {
    "id": 195,
    "title": "Teclado Mecánico Compacto",
    "price": 59.99,
    "description": "Producto ficticio para práctica de API REST",
    "category": "electronics"
  }
  ```
- **Verificación posterior (`GET /products/195`):** `404 Not Found` (215 ms) → `{"message":"Product with id '195' not found"}`.

### 2. Eliminación simulada (`DELETE /products/1`)
- **Solicitud:** `DELETE https://dummyjson.com/products/1`
- **Respuesta recibida:** `200 OK` (224 ms). Devuelve el objeto del producto `#1` añadiendo los campos de eliminación simulada (`isDeleted: true` y `deletedOn`).
- **Verificación posterior (`GET /products/1`):** `200 OK` (23 ms). El producto `#1` (*Essence Mascara Lash Princess*) sigue existiendo intacto.

### Explicación de la simulación frente a persistencia real
En DummyJSON las operaciones de escritura (`POST`, `PUT`/`PATCH` y `DELETE`) devuelven respuestas HTTP con la estructura y códigos esperados en una API REST real, pero **no modifican la fuente de datos subyacente**. Por eso, el nuevo ID (`195`) no existe al volverlo a consultar con `GET` y el producto `1` no desaparece tras el `DELETE`. Esto no equivale a persistencia real en una base de datos.

---

## Actividad D. Interpretación de resultados (`200 OK` vs. `404 Not Found`)

| Aspecto | Solicitud correcta (`GET /products?limit=5`) | Recurso inexistente (`GET /products/999999`) |
| --- | --- | --- |
| Estado de transporte HTTP | Respuesta recibida del servidor (`200 OK`). | Respuesta recibida del servidor (`404 Not Found`). |
| ¿`fetch()` rechaza la promesa? | **No.** `response.ok === true`. | **No.** `response.ok === false` (no lanza excepción automáticamente). |
| Tratamiento en la interfaz | Convierte el JSON con `response.json()`, valida `data.products` y construye las 5 tarjetas de producto usando `createElement` y `textContent`. | Detecta `if (!response.ok)`, lee el campo `message` del JSON de error, limpia el listado previo y muestra una alerta clara al usuario (`role="alert"`). |

Distinguir ambos casos evita que la aplicación falle silenciosamente o confunda un recurso ausente con una caída total del servicio.
