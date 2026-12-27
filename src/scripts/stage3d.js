// Las teclas del encabezado. Acá está lo que no cambia (medir, animar, el mouse); cómo se ven depende de la época
// y cada acabado tiene su archivo en teclas/.
import * as THREE from 'three';
import brillo from './teclas/brillo.js';
import flash from './teclas/flash.js';
import gif from './teclas/gif.js';
import isometrico from './teclas/isometrico.js';
import { papel, plano } from './teclas/laminas.js';
import mesa from './teclas/mesa.js';
import vidrio from './teclas/vidrio.js';

const ACABADOS = { gif, flash, brillo, mesa, plano, papel, isometrico, vidrio };

// pixel: en los acabados pixelados, cuántos px de pantalla mide cada píxel del dibujo
export function createStage(canvas, { acabado = 'gif', reduced = false, pixel } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true; // solo trabaja en los acabados con luces que hacen sombra
  // x, y: el mouse en la ventana, con un poco de retraso · enX, enY: el mouse sobre el dibujo, en el momento
  const puntero = { x: 0, y: 0, haciaX: 0, haciaY: 0, enX: 9, enY: 9 };
  const hechos = {}; // los acabados que ya se armaron
  let actual;

  let segundos = 0;
  function dibujar(dt = 0) {
    puntero.x += (puntero.haciaX - puntero.x) * (1 - Math.exp(-3.4 * dt));
    puntero.y += (puntero.haciaY - puntero.y) * (1 - Math.exp(-3.4 * dt));
    actual.mover(segundos, puntero, dt);
    actual.dibujar(renderer);
  }

  function medir() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    // En el celular las teclas son más chicas: con el píxel fino se siguen leyendo las letras
    const escala = actual.pixelado ? 1 / (pixel ?? (clientWidth < 440 ? 1 : 2)) : Math.min(Math.max(devicePixelRatio, actual.nitidez ?? 1), 2);
    const w = Math.round(clientWidth * escala);
    const h = Math.round(clientHeight * escala);
    renderer.setSize(w, h, false);
    actual.medir(w, h);
    actual.camara.aspect = w / h;
    actual.camara.updateProjectionMatrix();
    dibujar();
  }

  function acabar(nombre) {
    if (!ACABADOS[nombre]) return; // hay épocas sin teclas
    actual = hechos[nombre] ??= ACABADOS[nombre]();
    medir();
    // Con el dibujo quieto hay que repetirlo cuando llega la tipografía de las letras
    if (reduced) document.fonts.ready.then(() => requestAnimationFrame(medir));
  }
  acabar(ACABADOS[acabado] ? acabado : 'gif');
  new ResizeObserver(medir).observe(canvas);

  // Con reduced motion queda el dibujo quieto
  if (reduced) return { acabar };

  const seguir = (e) => {
    puntero.haciaX = (e.clientX / window.innerWidth) * 2 - 1;
    puntero.haciaY = (e.clientY / window.innerHeight) * 2 - 1;
    const r = canvas.getBoundingClientRect();
    puntero.enX = ((e.clientX - r.left) / r.width) * 2 - 1;
    puntero.enY = 1 - ((e.clientY - r.top) / r.height) * 2;
  };
  window.addEventListener('pointermove', seguir);

  // Las teclas se pueden apretar
  const rayo = new THREE.Raycaster();
  const tocada = () => {
    rayo.setFromCamera(new THREE.Vector2(puntero.enX, puntero.enY), actual.camara);
    const [toque] = rayo.intersectObjects(actual.grupo.children);
    let tecla = toque?.object;
    while (tecla && tecla.parent !== actual.grupo) tecla = tecla.parent;
    return { tecla, uv: toque?.uv };
  };
  canvas.addEventListener('pointerdown', (e) => {
    seguir(e);
    const { tecla, uv } = tocada();
    if (tecla) actual.apretar(tecla, segundos, uv);
  });
  canvas.addEventListener('pointermove', () => (canvas.style.cursor = tocada().tecla ? 'pointer' : ''));

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  let ultimo = 0;
  requestAnimationFrame(function cuadro(ms) {
    requestAnimationFrame(cuadro);
    const paso = ms - ultimo;
    if (!visible || paso < 1000 / (actual.cuadros ?? 60) - 4) return;
    ultimo = ms;
    segundos = ms / 1000;
    // El tiempo entre cuadros cambia según el acabado y la pantalla: todo lo que se mueve depende del tiempo real
    dibujar(Math.min(paso, 100) / 1000);
  });
  return { acabar };
}
