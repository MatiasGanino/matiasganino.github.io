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
// Las páginas miden muy distinto: se anota qué bloque se estaba leyendo y por qué parte iba, y después se vuelve ahí.
// Si no se movió desde el cambio anterior sigue valiendo lo anotado: así, pasando varias épocas seguidas, no se corre
const main = document.querySelector('main');
const bloques = [...filas, ...$$('section', main)]; // primero los proyectos, que son más precisos que su sección
let lectura = null;
function medir() {
  // Quién se desplaza: en 2001 no es la página sino el panel del medio
  const caja = getComputedStyle(main).overflowY === 'auto' ? main : document.scrollingElement;
  const resto = caja.scrollHeight - caja.clientHeight;
  const comienzo = caja.getBoundingClientRect().top - (caja === main ? main.scrollTop : 0);
  return { caja, resto, comienzo };
}
function anotarLugar() {
  const { caja, resto, comienzo } = medir();
  if (lectura && Math.abs(caja.scrollTop - lectura.quedo) < 3) return;
  // En las puntas se queda en la punta: arriba de todo o al final
  lectura = { punta: caja.scrollTop < 60 ? 0 : 1 };
  if (caja.scrollTop < 60 || caja.scrollTop > resto - 60) return;
  // El renglón que se lee baja por la pantalla a medida que se avanza: al final de la página es el último
  const renglon = comienzo + (caja.scrollTop / resto) * caja.scrollHeight;
  const distancia = (b) => { const r = b.getBoundingClientRect(); return Math.max(r.top - renglon, renglon - r.bottom, 0); };
  const bloque = bloques.reduce((a, b) => (distancia(b) < distancia(a) ? b : a));
  const r = bloque.getBoundingClientRect();
  lectura = { bloque, parte: Math.min(1, Math.max(0, (renglon - r.top) / r.height)) };
}
function volverAlLugar() {
  const { bloque, parte, punta } = lectura;
  const { caja, resto, comienzo } = medir();
  const r = bloque?.getBoundingClientRect();
  const avance = bloque ? (r.top + parte * r.height - comienzo) / caja.scrollHeight : punta;
  caja.scrollTo({ top: avance * resto, behavior: 'instant' });
  lectura.quedo = caja.scrollTop;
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

let pase = null; // el cambio que se está animando
async function ir(id, { ficha = conFicha } = {}) {
  if (id === actual.value) return;
  const anterior = actual;
  actual = opcion(id);
  actual.checked = true;
  let hoja;
  try { hoja = await traer(id); } catch (e) { actual = anterior; acomodar(); return; }
  if (actual.value !== id) return; // mientras cargaba eligieron otra

  const cambiar = () => {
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
  };
  if (!document.startViewTransition || quieto.matches) return cambiar();
  root.dataset.hacia = opciones.indexOf(actual) > opciones.indexOf(anterior) ? 'adelante' : 'atras';
  const este = document.startViewTransition(async () => {
    cambiar();
    // Se le da un momento a la tipografía de esa época, para que no aparezca cambiando de letra
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 350))]);
  });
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
mostrarFicha(!actual.defaultChecked); // si se entra directo a otra época, se cuenta cuál es
// Las demás hojas se bajan cuando el navegador no tiene nada que hacer, así el cambio es instantáneo
(window.requestIdleCallback ?? setTimeout)(() => opciones.forEach((o) => traer(o.value).catch(() => {})));
