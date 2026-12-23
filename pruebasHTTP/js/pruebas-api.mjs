import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://dummyjson.com';

const PRODUCTO_FICTICIO = {
  title: 'Teclado Mecánico Compacto',
  price: 59.99,
  category: 'electronics',
  description: 'Producto ficticio para práctica de API REST'
};

function escaparHtml(texto) {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function ejecutarSolicitud({ id, actividad, descripcion, method, url, body = null }) {
  const opciones = { method };
  if (body !== null) {
    opciones.headers = { 'Content-Type': 'application/json' };
    opciones.body = JSON.stringify(body);
  }

  const inicio = Date.now();
  const response = await fetch(url, opciones);
  const duracionMs = Date.now() - inicio;
  const texto = await response.text();

  let json = null;
  try {
    json = JSON.parse(texto);
  } catch {
    json = null;
  }

  return {
    id,
    actividad,
    descripcion,
    method,
    url,
    requestBody: body,
    status: response.status,
    statusText: response.statusText,
    ok: response.ok,
    duracionMs,
    contentType: response.headers.get('content-type') || '',
    responseBody: json ?? texto
  };
}

function resumirRespuestaParaHtml(resultado) {
  const data = resultado.responseBody;
  if (data && typeof data === 'object' && Array.isArray(data.products)) {
    return {
      ...data,
      products: data.products.slice(0, 2).map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        price: p.price
      })),
      _nota: `Vista resumida: se muestran 2 de ${data.products.length} productos devueltos (respuesta completa en resultados-pruebas.json).`
    };
  }
  return data;
}

function generarHtmlReporte(fechaEjecucion, resultados) {
  const tarjetas = resultados
    .map((r) => {
      const claseMetodo = `metodo--${r.method.toLowerCase()}`;
      const claseEstado =
        r.status >= 200 && r.status < 300
          ? 'estado-badge--ok'
          : r.status >= 400
            ? 'estado-badge--error'
            : 'estado-badge--info';

      const bloqueRequest =
        r.requestBody !== null
          ? `<div class="bloque">
              <h4>Cuerpo enviado (JSON)</h4>
              <pre>${escaparHtml(JSON.stringify(r.requestBody, null, 2))}</pre>
            </div>`
          : '';

      const respuestaFormateada =
        typeof resumirRespuestaParaHtml(r) === 'string'
          ? resumirRespuestaParaHtml(r)
          : JSON.stringify(resumirRespuestaParaHtml(r), null, 2);

      return `<article class="prueba-card">
        <header class="prueba-header">
          <div class="prueba-meta">
            <span class="actividad-tag">${escaparHtml(r.actividad)}</span>
            <h3>${escaparHtml(r.descripcion)}</h3>
          </div>
          <div class="prueba-badges">
            <span class="estado-badge ${claseEstado}">${r.status} ${escaparHtml(r.statusText)}</span>
            <span class="tiempo-badge">${r.duracionMs} ms</span>
          </div>
        </header>
        <div class="url-barra">
          <span class="metodo-badge ${claseMetodo}">${escaparHtml(r.method)}</span>
          <code class="url-texto">${escaparHtml(r.url)}</code>
        </div>
        ${bloqueRequest}
        <div class="bloque">
          <h4>Respuesta recibida</h4>
          <pre>${escaparHtml(respuestaFormateada)}</pre>
        </div>
      </article>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reporte de Pruebas HTTP — DummyJSON API</title>
  <link rel="stylesheet" href="css/reporte-pruebas.css">
</head>
<body>
  <header class="header">
    <h1>Reporte de Pruebas HTTP — DummyJSON Products API</h1>
    <p>UTPL · Ingeniería Web · Ejecutado el ${escaparHtml(fechaEjecucion)} (Actividades A, C y D)</p>
  </header>
  <main class="container">
    <table class="resumen-tabla">
      <thead>
        <tr>
          <th>#</th>
          <th>Actividad</th>
          <th>Método</th>
          <th>Endpoint</th>
          <th>Estado HTTP</th>
        </tr>
      </thead>
      <tbody>
        ${resultados
          .map(
            (r, idx) => `<tr>
              <td>${idx + 1}</td>
              <td>${escaparHtml(r.actividad)}</td>
              <td><strong>${escaparHtml(r.method)}</strong></td>
              <td><code>${escaparHtml(r.url)}</code></td>
              <td>${r.status} ${escaparHtml(r.statusText)}</td>
            </tr>`
          )
          .join('\n')}
      </tbody>
    </table>
    ${tarjetas}
  </main>
</body>
</html>
`;
}

async function main() {
  const resultados = [];

  // Actividad A: Exploración de endpoints GET
  resultados.push(
    await ejecutarSolicitud({
      id: 'A1',
      actividad: 'Actividad A',
      descripcion: 'Colección de productos (límite 5)',
      method: 'GET',
      url: `${BASE_URL}/products?limit=5`
    })
  );

  resultados.push(
    await ejecutarSolicitud({
      id: 'A2',
      actividad: 'Actividad A',
      descripcion: 'Detalle de un producto específico (ID 1)',
      method: 'GET',
      url: `${BASE_URL}/products/1`
    })
  );

  resultados.push(
    await ejecutarSolicitud({
      id: 'A3',
      actividad: 'Actividad A',
      descripcion: 'Búsqueda de productos (q=phone)',
      method: 'GET',
      url: `${BASE_URL}/products/search?q=phone`
    })
  );

  resultados.push(
    await ejecutarSolicitud({
      id: 'A4',
      actividad: 'Actividad A',
      descripcion: 'Consulta de identificador inexistente (ID 999999)',
      method: 'GET',
      url: `${BASE_URL}/products/999999`
    })
  );

  // Actividad C: POST, verificación, DELETE y verificación
  const resultadoPost = await ejecutarSolicitud({
    id: 'C1',
    actividad: 'Actividad C',
    descripcion: 'Crear producto ficticio (simulación POST)',
    method: 'POST',
    url: `${BASE_URL}/products/add`,
    body: PRODUCTO_FICTICIO
  });
  resultados.push(resultadoPost);

  const idCreado =
    resultadoPost.responseBody && typeof resultadoPost.responseBody === 'object'
      ? resultadoPost.responseBody.id
      : 195;

  resultados.push(
    await ejecutarSolicitud({
      id: 'C2',
      actividad: 'Actividad C',
      descripcion: `Consultar producto recién "creado" (ID ${idCreado})`,
      method: 'GET',
      url: `${BASE_URL}/products/${idCreado}`
    })
  );

  resultados.push(
    await ejecutarSolicitud({
      id: 'C3',
      actividad: 'Actividad C',
      descripcion: 'Eliminar producto (simulación DELETE sobre ID 1)',
      method: 'DELETE',
      url: `${BASE_URL}/products/1`
    })
  );

  resultados.push(
    await ejecutarSolicitud({
      id: 'C4',
      actividad: 'Actividad C',
      descripcion: 'Consultar nuevamente el producto ID 1 tras DELETE',
      method: 'GET',
      url: `${BASE_URL}/products/1`
    })
  );

  const fechaEjecucion = new Date().toISOString();
  const salidaJson = { fechaEjecucion, resultados };

  const baseDir = path.resolve(__dirname, '..');

  await writeFile(
    path.join(baseDir, 'resultados-pruebas.json'),
    JSON.stringify(salidaJson, null, 2),
    'utf-8'
  );

  await writeFile(
    path.join(baseDir, 'reporte-pruebas-http.html'),
    generarHtmlReporte(fechaEjecucion, resultados),
    'utf-8'
  );

  console.log('Resumen de pruebas ejecutadas:');
  for (const r of resultados) {
    console.log(`[${r.id}] ${r.method} ${r.url} -> ${r.status} ${r.statusText} (${r.duracionMs} ms)`);
  }
}

main().catch((err) => {
  console.error('Error al ejecutar las pruebas:', err);
  process.exitCode = 1;
});
