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

// Una mancha difusa para apoyar abajo de cada papel. Se dibuja afuera del canvas y se deja caer adentro solo su sombra
function manchada() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetX = 1000;
  ctx.fillRect(-1000 + 56, 56, 144, 144);
  return new THREE.CanvasTexture(c);
}

export function papel() {
  // lugar, tamaño y altura: cuanto más arriba está el papel, más lejos y más grande es su sombra
  const HOJAS = [
    { texto: 'MG', color: '#ff4081', tinta: '#ffffff', x: 0, y: 0, lado: 1.95, alto: 0.12 },
    { texto: 'DB', color: '#4caf50', tinta: '#ffffff', x: -2.95, y: -0.2, lado: 1, alto: 0.2 },
    { texto: 'QA', color: '#00bcd4', tinta: '#ffffff', x: 2.95, y: -0.12, lado: 1, alto: 0.24 },
    { texto: 'Go', color: '#fafafa', tinta: '#3f51b5', x: -1.6, y: 0.88, lado: 1.2, alto: 0.34 },
    { texto: '</>', color: '#ffc107', tinta: '#3e2723', x: 1.42, y: -0.98, lado: 1.12, alto: 0.4 },
    { texto: 'Java', color: '#ff5722', tinta: '#ffffff', x: -1.46, y: -0.92, lado: 1.25, alto: 0.5 },
    { texto: 'SQL', color: '#fafafa', tinta: '#3f51b5', x: 1.62, y: 0.9, lado: 1.25, alto: 0.58 },
  ];
  const geo = new THREE.PlaneGeometry(1, 1);
  const mancha = manchada();
  const grupo = new THREE.Group();
  HOJAS.forEach((h) => {
    const map = letras(h.texto, {
      tinta: h.tinta,
      fuente: 'Roboto, Helvetica, Arial, sans-serif',
      peso: 500,
      lado: 256,
      alto: 56,
      ancho: 88,
      fondo(ctx, lado) {
        redondeado(ctx, 0, 0, lado, lado, lado * 0.022);
        ctx.fillStyle = h.color;
        ctx.fill();
      },
    });
    // La onda de Material: un círculo que crece desde donde se tocó, sin salirse del papel
    const onda = { centro: { value: new THREE.Vector2() }, radio: { value: 0 }, fuerza: { value: 0 }, tinta: { value: new THREE.Color(h.tinta) } };
    const hoja = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { map: { value: map }, ...onda },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform sampler2D map;
        uniform vec2 centro;
        uniform float radio, fuerza;
        uniform vec3 tinta;
        varying vec2 vUv;
        void main() {
          gl_FragColor = texture2D(map, vUv);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, tinta, (1.0 - smoothstep(radio - 0.012, radio, distance(vUv, centro))) * fuerza);
          #include <colorspace_fragment>
        }`,
    }));
    const sombra = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false }));
    sombra.raycast = () => {};
    const papel = new THREE.Group().add(sombra, hoja);
    papel.position.set(h.x, h.y, 0);
    papel.userData = { ...h, onda, sube: 0, toque: -9 };
    grupo.add(papel);
  });
  const escena = new THREE.Scene().add(grupo);
  const camara = new THREE.PerspectiveCamera(20, 1, 2, 60);
  return {
    grupo,
    camara,
    apretar(papel, t, uv) {
      papel.userData.toque = t;
      papel.userData.onda.centro.value.copy(uv);
    },
    mover(t, puntero, dt) {
      camara.position.x = puntero.x * 0.9;
      camara.position.y = -puntero.y * 0.5;
      camara.lookAt(0, 0, 0);
      const alto = Math.tan(Math.PI / 18) * camara.position.z;
      const x = puntero.enX * alto * camara.aspect;
      const y = puntero.enY * alto;
      grupo.children.forEach(({ children: [sombra, hoja], userData: u }) => {
        const encima = Math.abs(x - u.x) < u.lado / 2 && Math.abs(y - u.y) < u.lado / 2;
        // El grande no sube: taparía a los demás
        u.sube += ((encima && u.lado < 1.9 ? 0.4 : 0) - u.sube) * (1 - Math.exp(-12 * dt));
        const altura = u.alto + u.sube;
        hoja.scale.setScalar(u.lado);
        hoja.position.z = altura;
        sombra.scale.setScalar((u.lado * 256 * (1 + altura * 0.09)) / 144);
        sombra.position.set(0, -0.03 - altura * 0.16, altura - 0.01);
        sombra.material.opacity = 0.5 - altura * 0.16;
        const p = (t - u.toque) / 0.6;
        u.onda.radio.value = p < 1 ? 1.45 * (1 - (1 - p) ** 2) : 1.45;
        u.onda.fuerza.value = p < 1 ? 0.3 * (1 - p) : 0;
      });
    },
    medir: (w, h) => (camara.position.z = Math.max(7.4 / (w / h), 3.7) / (2 * Math.tan(Math.PI / 18))),
    dibujar: (renderer) => renderer.render(escena, camara),
  };
}
