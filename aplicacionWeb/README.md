# Programa 1 — Catálogo de Productos (MVC + API REST)

Aplicación web responsiva organizada bajo el patrón **Modelo–Vista–Controlador (MVC)** que consume la API pública de DummyJSON.

## Estructura

```text
programa1/
├── index.html                        # Punto de entrada de la interfaz web
├── css/
│   └── estilos.css                   # Estilos responsivos y estados visuales
└── js/
    ├── models/
    │   └── ProductoModel.js          # Modelo: consultas fetch a DummyJSON y validación HTTP
    ├── views/
    │   └── ProductoView.js           # Vista: renderizado DOM seguro (sin innerHTML)
    └── controllers/
        └── ProductoController.js     # Controlador: coordinación de eventos y estados
```

## Cómo ejecutar

- Abre `index.html` directamente en tu navegador, o ejecuta desde esta carpeta:
  ```powershell
  python -m http.server 8766
  ```
  y visita `http://localhost:8766/index.html`.
- Haz clic en **«Consultar productos»** (`GET /products?limit=5`) o **«Probar error (ID inexistente)»** (`GET /products/999999`).
