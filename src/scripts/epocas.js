// Selector de épocas: el HTML es siempre el mismo y cambiar de época es cambiar la hoja de estilos.
import estilo from '../styles/selector.css?inline';

const root = document.documentElement;
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- La barra ----------
const lugar = document.querySelector('.epocas');
const barra = lugar.attachShadow({ mode: 'open' });
const hojaBarra = document.createElement('style');
hojaBarra.textContent = estilo;
barra.append(hojaBarra, lugar.querySelector('template').content);

const opciones = $$('input', barra);
const fichas = barra.querySelector('.fichas');
const pasar = barra.querySelector('.pasar');
const info = barra.querySelector('.info');
const pasos = $$('.paso', barra);
const opcion = (id) => opciones.find((o) => o.value === id);
let actual = opcion(root.dataset.epoca);
let conFicha = true; // hasta que la cierren
const mostrarFicha = (si) => {
  fichas.hidden = !si;
  info.setAttribute('aria-expanded', si);
};
// Qué acabado llevan las teclas 3D en esta época
export const teclas = () => actual.dataset.teclas;

// ---------- Las hojas de estilo ----------
// Se cargan apagadas (media="not all") y se prenden recién cuando están enteras: así nunca se ve la página pelada
const hojas = new Map([[actual.value, Promise.resolve(document.querySelector('link[data-epoca]'))]]);
function traer(id) {
  if (!hojas.has(id)) {
    hojas.set(id, new Promise((listo, error) => {
      const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', media: 'not all', href: opcion(id).dataset.css });
      link.dataset.epoca = id;
      link.onload = () => listo(link);
      link.onerror = () => { hojas.delete(id); link.remove(); error(new Error(`No cargó la época ${id}`)); };
      document.head.append(link);
    }));
  }
  return hojas.get(id);
}

// ---------- Lo que cambia además del CSS ----------
const filas = $$('.fila');
let abiertasAntes = null;
export function pintarBarraDelNavegador() {
  const { color, noche } = actual.dataset;
  document.querySelector('meta[name="theme-color"]').content = (root.dataset.theme === 'dark' && noche) || color;
}
function acomodar() {
  const i = opciones.indexOf(actual);
  actual.checked = true;
  pasos[0].disabled = i === 0;
  pasos[1].disabled = i === opciones.length - 1;
  $$('article', barra).forEach((a) => (a.hidden = a.dataset.epoca !== actual.value));
  pintarBarraDelNavegador();
  document.querySelector('.js-parece').textContent = actual.value === 'hoy'
    ? 'Parece de hoy y es de hoy: por dentro es Astro y Three.js.'
    : `Parece de ${actual.value}, pero por dentro es Astro y Three.js.`;
  // En algunas épocas no había nada para desplegar: se muestran todos los proyectos, y al salir vuelven a como estaban
  if (actual.dataset.abiertos && !abiertasAntes) {
    abiertasAntes = filas.map((f) => f.open);
    filas.forEach((f) => (f.open = true));
  } else if (!actual.dataset.abiertos && abiertasAntes) {
    filas.forEach((f, n) => (f.open = abiertasAntes[n]));
    abiertasAntes = null;
  }
}

// ---------- Cambiar de época sin perder el lugar ----------
// Las páginas miden muy distinto: se anota qué bloque se estaba leyendo y por qué parte iba, y después se vuelve ahí
const bloques = $$('main section');
const main = document.querySelector('main');
// Quién se desplaza y a qué altura se está leyendo. En 2001 no es la página sino el panel del medio
function vista() {
  const panel = getComputedStyle(main).overflowY === 'auto';
  return {
    caja: panel ? main : document.scrollingElement,
    linea: panel ? main.getBoundingClientRect().top + main.clientHeight * 0.3 : innerHeight * 0.3,
  };
}
function anotarLugar() {
  const { caja, linea } = vista();
  if (caja.scrollTop < 60) return () => vista().caja.scrollTo({ top: 0, behavior: 'instant' });
  const distancia = (b) => { const r = b.getBoundingClientRect(); return Math.max(r.top - linea, linea - r.bottom, 0); };
  const bloque = bloques.reduce((a, b) => (distancia(b) < distancia(a) ? b : a));
  const antes = bloque.getBoundingClientRect();
  const parte = Math.min(1, Math.max(0, (linea - antes.top) / antes.height));
  return () => {
    const ahora = bloque.getBoundingClientRect();
    const nueva = vista();
    nueva.caja.scrollBy({ top: ahora.top + parte * ahora.height - nueva.linea, behavior: 'instant' });
  };
}

// ---------- 2001: la intro que todos salteaban ----------
function intro() {
  document.querySelector('.intro')?.remove();
  if (actual.value !== '2001' || quieto.matches) return;
  const tapa = Object.assign(document.createElement('div'), { className: 'intro' });
  tapa.innerHTML = '<p>cargando <b>0</b>%</p><i></i><button type="button">saltar intro »</button>';
  document.querySelector('.pagina').append(tapa);
  const inicio = performance.now();
  const sacar = () => tapa.remove();
  tapa.querySelector('button').addEventListener('click', sacar);
  (function avanzar() {
    if (!tapa.isConnected) return;
    // Carga a los saltos, como cargaban
    const t = (performance.now() - inicio) / 2200;
    const n = Math.min(100, Math.round(100 * (t + Math.sin(t * 9) * 0.06)));
    tapa.querySelector('b').textContent = n;
    tapa.style.setProperty('--carga', n / 100);
    if (t < 1) setTimeout(avanzar, 70);
    else { tapa.classList.add('intro--lista'); setTimeout(sacar, 450); }
  })();
}

async function ir(id, { ficha = conFicha } = {}) {
  if (id === actual.value) return;
  const anterior = actual;
  actual = opcion(id);
  actual.checked = true;
  let hoja;
  try { hoja = await traer(id); } catch (e) { actual = anterior; acomodar(); return; }
  if (actual.value !== id) return; // mientras cargaba eligieron otra

  const cambiar = () => {
    const volver = anotarLugar();
    $$('link[data-epoca]').forEach((l) => (l.media = l === hoja ? 'all' : 'not all'));
    root.dataset.epoca = id;
    acomodar();
    mostrarFicha(ficha);
    const url = new URL(location);
    if (id === opciones.find((o) => o.defaultChecked).value) url.searchParams.delete('epoca');
    else url.searchParams.set('epoca', id);
    history.replaceState(null, '', url);
    dispatchEvent(new CustomEvent('epoca', { detail: id }));
    volver();
    intro();
  };
  if (!document.startViewTransition || quieto.matches) return cambiar();
  root.dataset.hacia = opciones.indexOf(actual) > opciones.indexOf(anterior) ? 'adelante' : 'atras';
  document.startViewTransition(async () => {
    cambiar();
    // Se le da un momento a la tipografía de esa época, para que no aparezca cambiando de letra
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 350))]);
  });
}

// ---------- Controles ----------
const vecina = (n) => opciones[opciones.indexOf(actual) + n];
opciones.forEach((o) => o.addEventListener('change', () => { parar(); ir(o.value); }));
pasos.forEach((b) => b.addEventListener('click', () => { parar(); const v = vecina(+b.dataset.paso); if (v) ir(v.value); }));
barra.querySelector('form').addEventListener('submit', (e) => e.preventDefault());

const cerrarFicha = () => { mostrarFicha(false); conFicha = false; };
info.addEventListener('click', () => {
  if (!fichas.hidden) return cerrarFicha();
  conFicha = true;
  mostrarFicha(true);
});
barra.querySelector('.cerrar').addEventListener('click', cerrarFicha);
barra.addEventListener('keydown', (e) => e.key === 'Escape' && cerrarFicha());
// En el celular la ficha tapa bastante: se guarda sola al seguir leyendo
let desde = 0;
addEventListener('scroll', () => {
  if (fichas.hidden || innerWidth > 860) { desde = scrollY; return; }
  if (Math.abs(scrollY - desde) > 160) mostrarFicha(false);
}, { passive: true });
addEventListener('epoca', () => requestAnimationFrame(() => (desde = scrollY)));

// "Ver pasar los años": las recorre todas, de la primera a hoy
let reloj = null;
function parar() {
  clearInterval(reloj);
  reloj = null;
  pasar.textContent = 'ver pasar los años';
}
pasar.addEventListener('click', () => {
  if (reloj) return parar();
  pasar.textContent = 'parar';
  ir(opciones[0].value, { ficha: true });
  reloj = setInterval(() => {
    const v = vecina(1);
    if (v) ir(v.value, { ficha: true });
    if (!vecina(1)) parar();
  }, 5000);
});

acomodar();
intro();
mostrarFicha(!actual.defaultChecked); // si se entra directo a otra época, se cuenta cuál es
// Las demás hojas se bajan cuando el navegador no tiene nada que hacer, así el cambio es instantáneo
(window.requestIdleCallback ?? setTimeout)(() => opciones.forEach((o) => traer(o.value).catch(() => {})));
