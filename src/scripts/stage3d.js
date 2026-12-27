// Las teclas del encabezado. Acá está lo que no cambia (medir, animar, el mouse); cómo se ven depende de la época
// y cada acabado tiene su archivo en teclas/.
import * as THREE from 'three';
import flash from './teclas/flash.js';
import gif from './teclas/gif.js';

const ACABADOS = { gif, flash };

// pixel: en los acabados pixelados, cuántos px de pantalla mide cada píxel del dibujo
export function createStage(canvas, { acabado = 'gif', reduced = false, pixel } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const puntero = { x: 0, y: 0, haciaX: 0, haciaY: 0 };
  const hechos = {}; // los acabados que ya se armaron
  let actual;

  function dibujar(t, suavidad = 1) {
    puntero.x += (puntero.haciaX - puntero.x) * suavidad;
    puntero.y += (puntero.haciaY - puntero.y) * suavidad;
    actual.mover(t, puntero);
    actual.dibujar(renderer);
  }

  let segundos = 0;
  function medir() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    // En el celular las teclas son más chicas: con el píxel fino se siguen leyendo las letras
    const escala = actual.pixelado ? 1 / (pixel ?? (clientWidth < 440 ? 1 : 2)) : Math.min(devicePixelRatio, 2);
    const w = Math.round(clientWidth * escala);
    const h = Math.round(clientHeight * escala);
    renderer.setSize(w, h, false);
    actual.medir(w, h);
    actual.camara.aspect = w / h;
    actual.camara.updateProjectionMatrix();
    dibujar(segundos);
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

  window.addEventListener('pointermove', (e) => {
    puntero.haciaX = (e.clientX / window.innerWidth) * 2 - 1;
    puntero.haciaY = (e.clientY / window.innerHeight) * 2 - 1;
  });

  // Las teclas se pueden apretar
  const rayo = new THREE.Raycaster();
  const enEl = (e) => {
    const r = canvas.getBoundingClientRect();
    rayo.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), actual.camara);
    let toque = rayo.intersectObjects(actual.grupo.children)[0]?.object;
    while (toque && toque.parent !== actual.grupo) toque = toque.parent;
    return toque;
  };
  canvas.addEventListener('pointerdown', (e) => {
    const tecla = enEl(e);
    if (tecla) tecla.userData.hundida = 0.45;
  });
  canvas.addEventListener('pointermove', (e) => (canvas.style.cursor = enEl(e) ? 'pointer' : ''));

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  let ultimo = 0;
  requestAnimationFrame(function cuadro(ms) {
    requestAnimationFrame(cuadro);
    const paso = ms - ultimo;
    if (!visible || paso < 1000 / (actual.cuadros ?? 60) - 4) return;
    ultimo = ms;
    segundos = ms / 1000;
    // El tiempo entre cuadros cambia según el acabado y la pantalla: el rebote y el seguimiento del mouse dependen del tiempo real
    const cuanto = Math.min(paso, 100) / 1000;
    actual.grupo.children.forEach(({ userData: u }) => (u.hundida = u.hundida < 0.02 ? 0 : u.hundida * Math.exp(-6 * cuanto)));
    dibujar(segundos, 1 - Math.exp(-3.4 * cuanto));
  });
  return { acabar };
}
