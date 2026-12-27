# CV — Matías Ganino

Sitio personal, con aire de página de principios de los 2000: Verdana, bordes de un píxel, links azules y dibujos en pixel art.

- **[Astro](https://astro.build)**: sitio estático, sin frameworks de UI.
- **[Three.js](https://threejs.org)**: las teclas 3D del encabezado. Se dibujan en baja resolución y con pocos colores, como un GIF, siguen al mouse y se pueden apretar.
- Lo demás es HTML, CSS y un poco de JavaScript. Sin JavaScript se lee todo igual.

## Editar el contenido

Todo el texto del CV está en [`src/data/cv.js`](src/data/cv.js). De ahí salen el sitio y el CV en PDF.

- **Dibujos**: están en [`src/data/dibujos.js`](src/data/dibujos.js), píxel por píxel, como grillas de letras. Cada proyecto y cada especialidad elige el suyo con `dibujo`.
- **Botoncitos de tecnologías**: una tecnología nueva en `stack` sale con un botón gris. Para darle estilo propio, se agrega en [`src/data/botones.js`](src/data/botones.js) y en [`src/styles/botones.css`](src/styles/botones.css).
- **Estado**: el "Disponible" al lado del nombre es `estado`, en `cv.js`.

## CV en PDF

[`src/pages/cv.astro`](src/pages/cv.astro) es una versión simple del CV, pensada para RRHH y para que la lean bien los ATS.
`npm run pdf` la imprime a `dist/CV-Matias-Ganino.pdf` con Chrome o Edge en modo headless. El deploy lo hace solo, y el sitio lo enlaza en "Descargar CV".

## Imagen de vista previa

`public/og.jpg` es la imagen que muestran LinkedIn y otras redes al compartir el link.
Va en JPEG para que pese poco (WhatsApp no muestra imágenes pesadas).
Se captura de la página [`src/pages/og.astro`](src/pages/og.astro) con el servidor de desarrollo levantado:

```sh
chrome --headless=new --hide-scrollbars --window-size=1200,627 --force-device-scale-factor=2 --virtual-time-budget=6000 --screenshot=public/og.jpg http://localhost:4321/og
```

## Desarrollo

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run pdf      # genera el CV en PDF (después del build)
```

## Deploy

Cada push a `main` publica el sitio en GitHub Pages con el workflow de `.github/workflows/deploy.yml`.
En el repo: **Settings → Pages → Source: GitHub Actions**.
