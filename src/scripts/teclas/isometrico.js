// 2019: el teclado gigante de los dibujos isométricos. No hay perspectiva ni luces: cada color tiene tres tonos (arriba,
// costado izquierdo y costado derecho), como hecho con un programa de vectores. La persona que aprieta QA está en 2019.css.
import * as THREE from 'three';
import { letras } from './piezas.js';

const TONOS = {
  blanco: ['#ffffff', '#cfcaff', '#aaa2f2'],
  lila: ['#dcd8ff', '#b8b0fb', '#978deb'],
  violeta: ['#6d5dfc', '#4f40dc', '#3a2db4'],
  coral: ['#ff8279', '#ee5f62', '#c9484f'],
  amarillo: ['#ffcf5c', '#f2ae2e', '#cf8d17'],
  verde: ['#35d0b4', '#17a98f', '#0e8471'],
  base: ['#2b2880', '#1c1b4b', '#131238'],
};
// columna, fila y cuántas columnas ocupa cada una; las que no tienen texto están para completar el teclado
const TECLADO = [
  { texto: 'Go', tono: 'coral', x: 0, z: 0, tinta: '#1c1b4b' },
  { texto: 'SQL', tono: 'blanco', x: 1, z: 0, tinta: '#4f40dc' },
  { tono: 'lila', x: 2, z: 0 },
  { texto: 'QA', tono: 'amarillo', x: 3, z: 0, tinta: '#1c1b4b' },
  { tono: 'lila', x: 0, z: 1 },
  { texto: 'MG', tono: 'violeta', x: 1, z: 1, ocupa: 2, tinta: '#ffffff' },
  { texto: '</>', tono: 'blanco', x: 3, z: 1, tinta: '#4f40dc' },
  { texto: 'Java', tono: 'blanco', x: 0, z: 2, tinta: '#4f40dc' },
  { texto: 'DB', tono: 'verde', x: 1, z: 2, tinta: '#1c1b4b' },
  { tono: 'lila', x: 2, z: 2 },
  { tono: 'coral', x: 3, z: 2 },
];
const ALTO = 0.46;
const AIRE = 0.13;

// Un bloque de puntas redondeadas, apoyado en y = 0. El color de cada cara sale de para dónde mira
function bloque(ancho, fondo, alto, radio, tonos) {
  const [x, y] = [ancho / 2, fondo / 2];
  const forma = new THREE.Shape();
  forma.moveTo(-x + radio, -y);
  forma.absarc(x - radio, -y + radio, radio, -Math.PI / 2, 0);
  forma.absarc(x - radio, y - radio, radio, 0, Math.PI / 2);
  forma.absarc(-x + radio, y - radio, radio, Math.PI / 2, Math.PI);
  forma.absarc(-x + radio, -y + radio, radio, Math.PI, Math.PI * 1.5);
  const geo = new THREE.ExtrudeGeometry(forma, { depth: alto, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2);
  const [arriba, izquierda, derecha] = tonos.map((t) => new THREE.Color(t));
  const normal = geo.attributes.normal;
  const colores = new Float32Array(normal.count * 3);
  const color = new THREE.Color();
  for (let i = 0; i < normal.count; i++) {
    if (normal.getY(i) > 0.5) color.copy(arriba);
    else color.copy(izquierda).lerp(derecha, THREE.MathUtils.clamp(0.5 + (normal.getX(i) - normal.getZ(i)) * 0.7, 0, 1));
    color.toArray(colores, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colores, 3));
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true }));
}

export default function isometrico() {
  const escena = new THREE.Scene();
  const base = bloque(4.5, 3.5, 0.42, 0.34, TONOS.base);
  // La sombra también es una forma plana, corrida hacia un costado
  const sombra = bloque(4.5, 3.5, 0.001, 0.34, ['#5b4cf0', '#5b4cf0', '#5b4cf0']);
  Object.assign(sombra.material, { transparent: true, opacity: 0.2 });
  sombra.position.set(-0.05, -0.02, 0.5);
  escena.add(sombra, base);

  const plano = new THREE.PlaneGeometry(0.86, 0.86).rotateX(-Math.PI / 2);
  const grupo = new THREE.Group();
  TECLADO.forEach(({ texto, tono, x, z, ocupa = 1, tinta }) => {
    const tecla = new THREE.Group().add(bloque(ocupa - AIRE, 1 - AIRE, ALTO, 0.17, TONOS[tono]));
    if (texto) {
      const map = letras(texto, { tinta, fuente: 'Poppins, sans-serif', peso: 600, lado: 256, alto: texto === 'MG' ? 84 : 60, ancho: 100 });
      const letra = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ map, transparent: true }));
      letra.position.y = ALTO + 0.004;
      tecla.add(letra);
    }
    tecla.position.set(x + (ocupa - 1) / 2 - 1.5, 0.42, z - 1);
    tecla.userData = { apretada: -9, hundida: 0 };
    grupo.add(tecla);
  });
  escena.add(grupo);

  const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 60);
  camara.position.set(20, 20, 20);
  camara.lookAt(0, 0.3, 0);

  const dedo = grupo.children[3]; // QA, la que aprieta la persona
  let proxima = 1.2;
  let antes = 0;
  return {
    grupo,
    camara,
    nitidez: 2, // se dibuja al doble y se achica: los bordes en diagonal quedan limpios, como en un SVG
    apretar: (tecla, t) => (tecla.userData.apretada = t),
    mover(t) {
      if (t > proxima) {
        dedo.userData.apretada = t;
        proxima = t + (Math.random() < 0.4 ? 0.42 : 1.7);
      }
      grupo.children.forEach((tecla) => {
        // Baja de golpe y vuelve más despacio
        const p = (t - tecla.userData.apretada) / 0.34;
        const hundida = p < 0 || p > 1 ? 0 : p < 0.25 ? p / 0.25 : 1 - ((p - 0.25) / 0.75) ** 2;
        tecla.position.y = 0.42 - hundida * 0.26;
        tecla.userData.hundida = hundida;
      });
    },
    medir(w, h) {
      // Corrido a la izquierda: a la derecha va la persona
      const ancho = Math.max(7.7, (5.6 * w) / h);
      const alto = (ancho * h) / w;
      camara.left = -ancho * 0.425;
      camara.right = ancho * 0.575;
      camara.top = alto / 2;
      camara.bottom = -alto / 2;
    },
    dibujar(renderer) {
      renderer.render(escena, camara);
      // El brazo baja junto con la tecla
      const { hundida } = dedo.userData;
      if (hundida !== antes) renderer.domElement.parentNode.style.setProperty('--dedo', (antes = hundida).toFixed(2));
    },
  };
}
