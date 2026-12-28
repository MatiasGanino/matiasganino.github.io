# CV — Matías Ganino

Sitio personal que se puede ver con los diseños de cada época de la web: el mismo contenido en 1993, 1997, 2001, 2004, 2007, 2011, 2013, 2015, 2019 y hoy.
Abre en 2004, como una página personal de esos años: Verdana, bordes de un píxel, links azules y dibujos en pixel art.

- **[Astro](https://astro.build)**: sitio estático, sin frameworks de UI.
- **[Three.js](https://threejs.org)**: las teclas 3D del encabezado, dibujadas distinto en cada época. Siguen al mouse y se pueden apretar.
- Lo demás es HTML, CSS y un poco de JavaScript. Sin JavaScript se lee todo igual, en la versión de 2004.

## Las épocas

El HTML es siempre el mismo y cada época es una hoja de estilos completa: es la idea del [CSS Zen Garden](https://csszengarden.com/pages/about), de 2003.
Se eligen con la barra de abajo, y cada una tiene su dirección: `/?epoca=1997`.

| Qué | Dónde |
| --- | --- |
| Lista de épocas: año, nombre, texto de la ficha y fuente | [`src/data/epocas.js`](src/data/epocas.js) |
| Diseño de cada una | [`src/styles/epocas/`](src/styles/epocas) |
| Lo poco que comparten | [`src/styles/comun.css`](src/styles/comun.css) |
| Cómo se dibujan las teclas 3D | [`src/scripts/teclas/`](src/scripts/teclas) |
| La barra | [`Epocas.astro`](src/components/Epocas.astro), [`epocas.js`](src/scripts/epocas.js) y [`selector.css`](src/styles/selector.css) |

Para **cambiar con cuál abre** el sitio, está `inicial` en `src/data/epocas.js`.

Para **sumar una época**:

1. Crear su hoja en `src/styles/epocas/`, por ejemplo copiando la más parecida. Cada una se usa sola: tocar una no cambia las demás.
2. Agregarla a la lista de `src/data/epocas.js`, en orden. El lugar en la barra sale de `anio`.
3. Si las teclas se tienen que ver de otra manera, sumar un archivo en `src/scripts/teclas/` y anotarlo en `ACABADOS`, en [`stage3d.js`](src/scripts/stage3d.js). Una época sin `teclas` va sin 3D, como 1993.

## Editar el contenido

Todo el texto del CV está en [`src/data/cv.js`](src/data/cv.js). De ahí salen el sitio, en todas sus épocas, y el CV en PDF.

- **Dibujos**: están en [`src/data/dibujos.js`](src/data/dibujos.js), píxel por píxel, como grillas de letras. Cada proyecto y cada especialidad elige el suyo con `dibujo`. Desde 2007 se usa su silueta: un dibujo nuevo necesita también la suya en [`siluetas.css`](src/styles/siluetas.css) y [`siluetas-linea.css`](src/styles/siluetas-linea.css).
- **Botoncitos de tecnologías** (1997 y 2004): una tecnología nueva en `stack` sale con un botón gris. Para darle estilo propio, se agrega en [`src/data/botones.js`](src/data/botones.js) y en [`src/styles/botones.css`](src/styles/botones.css).
- **Estado**: el "Disponible" al lado del nombre es `estado`, en `cv.js`.
- **En números**: son los `stats`. El total de proyectos (`totalProyectos`) también aparece al pie de la grilla.

## CV en PDF

[`src/pages/cv.astro`](src/pages/cv.astro) es una versión simple del CV, pensada para RRHH y para que la lean bien los ATS.
Los proyectos van adentro del trabajo actual, que es el primero de `experiencia`; los que tienen `freelance` van en una sección aparte.
`npm run pdf` la imprime a `dist/CV-Matias-Ganino.pdf` con Chrome o Edge en modo headless, y avisa si pasa de 2 páginas. El deploy lo hace solo, y el sitio lo enlaza en "Descargar CV".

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
