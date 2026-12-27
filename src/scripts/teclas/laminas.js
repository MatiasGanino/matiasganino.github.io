// 2013 y 2015: las teclas dejan de tener volumen. En 2013 son azulejos de color pleno con la letra haciendo una sombra
// larga, que cada tanto se dan vuelta como los de Windows 8; en 2015, papeles que se levantan al pasar el mouse.
import * as THREE from 'three';
import { letras } from './piezas.js';

const LADO = 1;
const AIRE = 0.24;
const TEXTOS = ['DB', 'Go', 'Java', 'MG', 'SQL', '</>', 'QA'];

function fila({ colores, armar }) {
  const grupo = new THREE.Group();
  TEXTOS.forEach((texto, i) => {
    const lamina = armar(texto, colores[i]);
    lamina.position.x = (i - (TEXTOS.length - 1) / 2) * (LADO + AIRE);
    grupo.add(lamina);
  });
  const escena = new THREE.Scene().add(grupo);
  const camara = new THREE.PerspectiveCamera(20, 1, 2, 60);
  return {
    grupo,
    camara,
    medir(w, h) {
      // A lo ancho entran las siete; si el lugar es bajo, manda el alto
      const ancho = TEXTOS.length * (LADO + AIRE) + 0.3;
      camara.position.z = Math.max(ancho / (w / h), LADO * 1.7) / (2 * Math.tan(Math.PI / 18));
    },
    dibujar: (renderer) => renderer.render(escena, camara),
  };
}

const redondeado = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
};

export function plano() {
  const geo = new THREE.PlaneGeometry(LADO, LADO);
  const partes = fila({
    colores: [['#3498db', '#2a7ab0'], ['#e74c3c', '#b93d30'], ['#f39c12', '#c27d0e'], ['#2c3e50', '#1c2833'], ['#9b59b6', '#7c4792'], ['#f1c40f', '#c19d0c'], ['#e67e22', '#b8651b']],
    armar(texto, [color, sombra]) {
      const tinta = color === '#f1c40f' ? '#2c3e50' : '#ffffff';
      const map = letras(texto, {
        tinta,
        fuente: "Lato, 'Helvetica Neue', Arial, sans-serif",
        peso: texto === 'MG' ? 300 : 400,
        lado: 256,
        alto: 58,
        ancho: 84,
        // Primero el azulejo; después la letra corrida de a un píxel hasta salirse, que es la sombra; y arriba, la letra
        fondo(ctx, lado, escribir) {
          redondeado(ctx, 0, 0, lado, lado, lado * 0.09);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.save();
          ctx.clip();
          ctx.fillStyle = sombra;
          for (let i = 1; i < lado; i++) escribir(i, i);
          ctx.restore();
        },
      });
      const lamina = new THREE.Group().add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide })));
      lamina.userData = { giro: -9 };
      return lamina;
    },
  });
  let proxima = 2.5;
  let cual = 0;
  return {
    ...partes,
    apretar: (lamina, t) => (lamina.userData.giro = t),
    mover(t) {
      if (t > proxima && t > 0) {
        cual = (cual + 3) % TEXTOS.length;
        partes.grupo.children[cual].userData.giro = t;
        proxima = t + 2.2;
      }
      partes.grupo.children.forEach((lamina) => {
        const p = Math.min(1, Math.max(0, (t - lamina.userData.giro) / 0.7));
        const vuelta = p < 1 ? (1 - Math.cos(p * Math.PI)) * 0.5 * Math.PI : 0;
        lamina.rotation.x = vuelta > Math.PI / 2 ? vuelta - Math.PI : vuelta;
      });
    },
  };
}
