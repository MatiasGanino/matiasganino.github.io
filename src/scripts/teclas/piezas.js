// Lo que comparten todos los acabados: qué teclas hay, sus formas y las letras.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const TECLAS = [
  { texto: 'MG', color: '#4b66c4', tinta: '#ffffff', pos: [0, 0.1, 0.8], tamanio: 1.5 },
  { texto: 'Go', color: '#f4f6fb', tinta: '#23336a', pos: [-2, 1.05, -0.2], tamanio: 1.15 },
  { texto: 'SQL', color: '#f5b841', tinta: '#101a3d', pos: [1.95, 1.1, -0.1], tamanio: 1.2 },
  { texto: '</>', color: '#f4f6fb', tinta: '#23336a', pos: [1.75, -0.92, 0.3], tamanio: 1.2 },
  { texto: 'Java', color: '#a9b5dd', tinta: '#101a3d', pos: [-1.85, -1.12, 0.2], tamanio: 1.3 },
  { texto: 'QA', color: '#e0364a', tinta: '#ffffff', pos: [3.65, 0.1, -0.4], tamanio: 1.05 },
  { texto: 'DB', color: '#2fbf71', tinta: '#101a3d', pos: [-3.65, 0, -0.4], tamanio: 1.05 },
];

// El texto de una tecla, en una textura cuadrada. Si la tipografía todavía no bajó, se vuelve a dibujar cuando llega.
// alto y ancho: el tamaño de la letra y lo máximo que puede ocupar el texto, sobre una tecla de 128
// fondo y encima: para dibujar algo más, antes o después de la letra
export function letras(texto, { tinta, fuente = "Verdana, 'DejaVu Sans', sans-serif", peso = 'bold', lado = 128, alto = 78, ancho = 116, fondo, encima }) {
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const ctx = c.getContext('2d');
  const textura = new THREE.CanvasTexture(c);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  const letra = (px) => `${peso} ${px}px ${fuente}`;
  const dibujar = () => {
    ctx.clearRect(0, 0, lado, lado);
    // El texto más grande que entre en la tecla
    ctx.font = letra(100);
    ctx.font = letra((Math.min(alto, (ancho * 100) / ctx.measureText(texto).width) * lado) / 128);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const escribir = (dx = 0, dy = 0) => ctx.fillText(texto, lado / 2 + dx, lado / 2 + lado / 64 + dy);
    fondo?.(ctx, lado, escribir);
    ctx.fillStyle = tinta;
    escribir();
    encima?.(ctx, lado);
    textura.needsUpdate = true;
  };
  dibujar();
  document.fonts.load(letra(20), texto).then((f) => f.length && dibujar(), () => {});
  return textura;
}

// Una tecla de verdad se angosta hacia arriba. Esta es la versión de caras planas
export function facetada() {
  const geo = new THREE.BoxGeometry(1, 0.62, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) pos.setXYZ(i, pos.getX(i) * 0.76, pos.getY(i), pos.getZ(i) * 0.76 - 0.03);
  }
  geo.computeVertexNormals();
  return geo;
}

// La misma tecla con las puntas redondeadas. panza: cuánto se infla la cara de arriba (en negativo, se hunde)
const ALTO = 0.62;
const ARRIBA = 0.78;
const inflar = (x, z) => (1 - (2 * x) ** 2) * (1 - (2 * z) ** 2);
export function redondeada({ radio = 0.14, panza = 0, lados = 28 } = {}) {
  let geo = new THREE.BoxGeometry(1, ALTO, 1, lados, lados / 2, lados);
  geo.deleteAttribute('normal');
  geo.deleteAttribute('uv');
  geo = mergeVertices(geo); // sin vértices repetidos la luz no marca las aristas
  const pos = geo.attributes.position;
  const p = new THREE.Vector3();
  const adentro = new THREE.Vector3(0.5 - radio, ALTO / 2 - radio, 0.5 - radio);
  const afuera = adentro.clone().negate();
  const centro = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    centro.copy(p).clamp(afuera, adentro);
    p.sub(centro).setLength(radio).add(centro);
    const h = p.y / ALTO + 0.5; // 0 abajo, 1 arriba
    const k = 1 + (ARRIBA - 1) * h;
    pos.setXYZ(i, p.x * k, p.y + (h > 0.5 ? panza * inflar(p.x, p.z) * (h - 0.5) * 2 : 0), p.z * k - 0.03 * h);
  }
  geo.computeVertexNormals();
  return geo;
}
// La superficie donde va escrita la letra: acompaña la curva de la tecla redondeada
export function cara({ panza = 0, lado = 0.62 } = {}) {
  const geo = new THREE.PlaneGeometry(lado, lado, 12, 12).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, ALTO / 2 + 0.004 + panza * inflar(pos.getX(i) / ARRIBA, pos.getZ(i) / ARRIBA));
    pos.setZ(i, pos.getZ(i) - 0.03);
  }
  geo.computeVertexNormals();
  return geo;
}

// Las siete teclas flotando, inclinadas hacia la cámara para que se lean las letras
export function flotando(armar) {
  const grupo = new THREE.Group();
  const teclas = TECLAS.map((t, i) => {
    const tecla = armar(t);
    tecla.scale.setScalar(t.tamanio);
    tecla.rotation.set(1.1 + (i % 3) * 0.08, (i % 2 ? -1 : 1) * 0.28, (i % 4) * 0.07 - 0.1);
    tecla.userData = { base: new THREE.Vector3(...t.pos), giro: tecla.rotation.clone(), fase: i * 1.37, hundida: 0 };
    grupo.add(tecla);
    return tecla;
  });
  return {
    grupo,
    apretar: (tecla) => (tecla.userData.hundida = 0.45),
    mover(t, puntero, dt) {
      grupo.rotation.set(puntero.y * 0.2, puntero.x * 0.35, 0);
      teclas.forEach((tecla) => {
        const { base, giro, fase, hundida } = tecla.userData;
        tecla.position.copy(base);
        tecla.position.y += Math.sin(t * 0.9 + fase) * 0.12;
        tecla.rotation.x = giro.x + Math.sin(t * 0.6 + fase) * 0.08;
        tecla.rotation.z = giro.z + Math.cos(t * 0.5 + fase) * 0.06;
        tecla.translateY(-hundida);
        tecla.userData.hundida = hundida < 0.02 ? 0 : hundida * Math.exp(-6 * dt);
      });
    },
  };
}

// Si el lugar es angosto se aleja la cámara, para que entren todas las teclas a lo ancho
export function camaraDeFrente() {
  const camara = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  return { camara, encuadrar: (proporcion) => camara.position.set(0, 0.2, Math.max(10.4, 20.4 / proporcion)) };
}
