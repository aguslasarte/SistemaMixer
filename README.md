# NEXO · Sistema Mixer

Prototipo académico interactivo de Lasarte – Luna. Sitio estático en HTML, CSS y JavaScript; no requiere instalación, compilación ni backend.

## Archivos

- `index.html`: estructura y contenido de las tres secciones.
- `styles.css`: apariencia, diseño adaptable y animaciones.
- `script.js`: lógica del simulador, gráficos SVG y navegación.
- `assets/`: siete imágenes JPG originales extraídas del HTML.
- `.nojekyll`: permite servir los archivos directamente en GitHub Pages.

## Publicación en GitHub Pages

1. Crear un repositorio en GitHub o abrir uno existente.
2. Subir todos los archivos y la carpeta `assets` a la raíz de la rama `main` (no subir el ZIP sin descomprimir).
3. Ir a **Settings → Pages**.
4. En **Build and deployment**, seleccionar **Deploy from a branch**.
5. Elegir `main` y `/(root)` y guardar.
6. Cuando GitHub termine de publicar, la URL aparecerá en la sección Pages.

Para probar en local, abrir `index.html` o usar un servidor estático, por ejemplo Live Server en VS Code. Se conservan las fuentes externas de Google Fonts del original; si no están disponibles, se usan las fuentes de respaldo.
