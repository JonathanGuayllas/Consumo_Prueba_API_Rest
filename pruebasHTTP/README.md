# Programa 2 — Pruebas HTTP de la API y Reporte Visual

Módulo autocontenido para ejecutar, registrar y visualizar las pruebas HTTP de las **Actividades A, C y D** contra DummyJSON (`GET`, `POST`, `DELETE` y verificación de no persistencia).

## Estructura

```text
programa2/
├── reporte-pruebas-http.html                   # Reporte visual con método, URL, estado y JSON
├── css/
│   └── reporte-pruebas.css                     # Estilos dedicados del reporte HTTP
├── js/
│   └── pruebas-api.mjs                         # Script Node.js que ejecuta las 8 pruebas HTTP
├── resultados-pruebas.json                     # Respuestas reales guardadas en JSON
├── dummyjson-practica.postman_collection.json  # Colección lista para importar en Postman
└── registro-actividades.md                     # Tablas y análisis de Actividades A, C y D
```

## Cómo ejecutar

- **Ejecutar pruebas reales con Node.js (v18+):**
  ```powershell
  node js/pruebas-api.mjs
  ```
  Actualiza automáticamente `resultados-pruebas.json` y `reporte-pruebas-http.html`.
- **Ver reporte visual:** abre `reporte-pruebas-http.html` en tu navegador.
- **Probar en Postman:** importa `dummyjson-practica.postman_collection.json`.
