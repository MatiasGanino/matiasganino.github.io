import { pintarBarraDelNavegador, teclas } from './epocas.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------- Tema claro / oscuro ----------
const root = document.documentElement;
$('.js-theme').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
  pintarBarraDelNavegador();
});

// ---------- Copiar el mail (para quien no tiene un programa de correo configurado) ----------
$$('.js-copy').forEach((btn) => {
  const texto = btn.textContent;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = 'copiado!';
    } catch (e) {
      btn.textContent = 'no se pudo, copialo a mano';
    }
    setTimeout(() => (btn.textContent = texto), 2000);
  });
});

// ---------- Proyectos: abrir o cerrar todas las filas juntas ----------
const filas = $$('.fila');
const todos = $('.js-todos');
const hayCerradas = () => filas.some((f) => !f.open);
todos.addEventListener('click', () => {
  const abrir = hayCerradas();
  filas.forEach((f) => (f.open = abrir));
});
filas.forEach((f) => f.addEventListener('toggle', () => (todos.textContent = hayCerradas() ? 'abrir todos' : 'cerrar todos')));

// ---------- Contador de visitas (las de este navegador) ----------
try {
  const visitas = Number(localStorage.getItem('visitas')) + 1;
  localStorage.setItem('visitas', visitas);
  $('.js-visitas b').textContent = String(visitas).padStart(6, '0');
  $('.js-visitas').hidden = false;
} catch (e) {} // sin localStorage no hay contador

// ---------- Teclas 3D (se cargan aparte para no frenar la primera pintura) ----------
const canvas = $('.cartel__teclas');
import('./stage3d.js')
  .then((m) => {
    const escenario = m.createStage(canvas, { reduced, acabado: teclas() });
    addEventListener('epoca', () => escenario.acabar(teclas()));
  })
  // Sin WebGL (equipos viejos o GPU deshabilitada) el encabezado queda sin teclas, sin errores
  .catch(() => canvas.classList.add('is-off'));
