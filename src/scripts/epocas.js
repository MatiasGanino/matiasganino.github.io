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
  root.toggleAttribute('data-ficha', si);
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
  // En algunas épocas no había nada para desplegar: se muestran todos los proyectos (el teclado los saltea) y al salir
  // vuelven a como estaban
  filas.forEach((f) => (f.firstElementChild.tabIndex = actual.dataset.abiertos ? -1 : 0));
  if (actual.dataset.abiertos && !abiertasAntes) {
    abiertasAntes = filas.map((f) => f.open);
    filas.forEach((f) => (f.open = true));
  } else if (!actual.dataset.abiertos && abiertasAntes) {
    filas.forEach((f, n) => (f.open = abiertasAntes[n]));
    abiertasAntes = null;
  }
}

// ---------- Cambiar de época sin perder el lugar ----------
// Las páginas miden muy distinto: se anota qué se estaba viendo y a qué altura de la pantalla, y después se lo pone ahí.
// Si no se movió desde el cambio anterior sigue valiendo lo anotado: así, pasando varias épocas seguidas, no se corre
const main = document.querySelector('main');
const cartel = document.querySelector('.cartel');
const proyectos = document.querySelector('#proyectos');
const bloques = [...filas, ...$$('section', main)]; // primero los proyectos, que son más precisos que su sección
const px = (el, propiedad) => parseFloat(getComputedStyle(el)[propiedad]) || 0;
let lectura = null;
function medir() {
  // Quién se desplaza: en 2001 no es la página sino el panel del medio
  const caja = getComputedStyle(main).overflowY === 'auto' ? main : document.scrollingElement;
  // "arriba" es donde queda una sección al tocarla en el menú, que en algunas épocas está fijo
  const aire = px(caja, 'scrollPaddingTop') + px(proyectos, 'scrollMarginTop');
  const arriba = (caja === main ? main.getBoundingClientRect().top : 0) + aire;
  return { caja, resto: caja.scrollHeight - caja.clientHeight, arriba, alto: caja.clientHeight - aire };
}
function anotarLugar() {
  const { caja, resto, arriba, alto } = medir();
  const y = caja.scrollTop;
  if (lectura && lectura.ancho === innerWidth && Math.abs(y - lectura.quedo) < 3) return;
  lectura = { epoca: root.dataset.epoca, ancho: innerWidth };
  const anotar = (bloque, r, parte) => Object.assign(lectura, { bloque, parte, altura: (r.top + parte * r.height - arriba) / alto });

  // Mientras se ve media cabecera, se está al principio
  if (y < Math.max(60, caja === main ? 0 : cartel.offsetHeight / 2)) { lectura.margen = y; return; }
  // La sección que eligió en el menú, si sigue a la vista (las últimas a veces no llegan arriba: se acaba la página)
  const elegida = bloques.find((b) => b.id && `#${b.id}` === location.hash);
  const e = elegida?.getBoundingClientRect();
  if (e && e.top > arriba - 12 && e.top < arriba + alto * 0.75) { anotar(elegida, e, 0); return; }
  if (y > resto - 60) { Object.assign(lectura, { alFinal: true, margen: resto - y }); return; }

  // Si no, lo primero que empieza en la mitad de arriba; si no, lo que cruza el renglón que se está leyendo; si no, lo más
  // cercano. Lo que en esta época va al costado cuenta solo cuando en la columna principal no hay nada de eso
  const renglon = arriba + alto * 0.4;
  const columna = proyectos.getBoundingClientRect();
  let menor = Infinity;
  bloques.forEach((bloque) => {
    const r = bloque.getBoundingClientRect();
    const empieza = r.top > arriba - 12 && r.top < arriba + alto / 2;
    const lejos = Math.max(r.top - renglon, renglon - r.bottom, 0);
    const alCostado = r.left > columna.right - 10 || r.right < columna.left + 10;
    const puntos = (empieza ? (r.top - arriba) / alto : lejos ? 2 + lejos / alto : 1) + (alCostado ? 1.5 : 0);
    if (puntos >= menor) return;
    menor = puntos;
    anotar(bloque, r, empieza ? 0 : Math.min(1, Math.max(0, (renglon - r.top) / r.height)));
  });
}
function volverAlLugar() {
  const { epoca, margen, alFinal, bloque, parte, altura } = lectura;
  const { caja, resto, arriba, alto } = medir();
  const r = bloque?.getBoundingClientRect();
  const punta = epoca === root.dataset.epoca ? margen : 0; // al volver a la época de la que salió, exacto donde estaba
  const top = bloque ? caja.scrollTop + r.top + parte * r.height - arriba - altura * alto : alFinal ? resto - punta : punta;
  caja.scrollTo({ top, behavior: 'instant' });
  Object.assign(lectura, { quedo: caja.scrollTop, largo: caja.scrollHeight });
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

// ---------- 2019: el cartel de cookies ----------
let aceptadas = false;
function cookies() {
  document.querySelector('.cookies')?.remove();
  if (actual.value !== '2019' || aceptadas) return;
  const aviso = Object.assign(document.createElement('aside'), { className: 'cookies', ariaLabel: 'Cookies' });
  aviso.innerHTML = '<p>Esta página no usa cookies, pero en 2019 no podía faltar el cartel.</p><button type="button">Aceptar igual</button>';
  document.querySelector('.pagina').append(aviso);
  aviso.querySelector('button').addEventListener('click', () => { aceptadas = true; aviso.remove(); });
}

let pase = null; // el cambio que se está animando
async function ir(id, { ficha = conFicha } = {}) {
  if (id === actual.value) return;
  const anterior = actual;
  actual = opcion(id);
  actual.checked = true;
  let hoja;
  try { hoja = await traer(id); } catch (e) { actual = anterior; acomodar(); return; }
  if (actual.value !== id) return; // mientras cargaba eligieron otra

  const cambiar = async () => {
    anotarLugar();
    $$('link[data-epoca]').forEach((l) => (l.media = l === hoja ? 'all' : 'not all'));
    root.dataset.epoca = id;
    acomodar();
    mostrarFicha(ficha);
    const url = new URL(location);
    if (id === opciones.find((o) => o.defaultChecked).value) url.searchParams.delete('epoca');
    else url.searchParams.set('epoca', id);
    history.replaceState(null, '', url);
    dispatchEvent(new CustomEvent('epoca', { detail: id }));
    volverAlLugar();
    intro();
    cookies();
    // Se le da un momento a la tipografía de esa época: así no aparece cambiando de letra, y el lugar se corrige con la definitiva
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 350))]);
    if (medir().caja.scrollHeight !== lectura.largo) volverAlLugar();
  };
  if (!document.startViewTransition || quieto.matches) return cambiar();
  root.dataset.hacia = opciones.indexOf(actual) > opciones.indexOf(anterior) ? 'adelante' : 'atras';
  const este = document.startViewTransition(cambiar);
  pase = este;
  este.finished.catch(() => {}).then(() => { if (pase === este) pase = null; });
}

// Mientras dura la animación el navegador no deja tocar nada: los clics le llegan al documento. Para que no se pierdan,
// al tocar se corta la animación y el clic se repite sobre lo que haya en ese lugar
let cortado = false;
addEventListener('pointerdown', () => {
  cortado = !!pase;
  pase?.skipTransition();
}, true);
addEventListener('click', (e) => {
  if (!cortado || e.target !== root) return;
  cortado = false;
  const debajo = document.elementFromPoint(e.clientX, e.clientY);
  (debajo === lugar ? barra.elementFromPoint(e.clientX, e.clientY) : debajo)?.click();
}, true);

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
cookies();
mostrarFicha(!actual.defaultChecked); // si se entra directo a otra época, se cuenta cuál es
// Las demás hojas se bajan cuando el navegador no tiene nada que hacer, así el cambio es instantáneo
(window.requestIdleCallback ?? setTimeout)(() => opciones.forEach((o) => traer(o.value).catch(() => {})));
