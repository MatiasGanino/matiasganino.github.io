// 2011: teclas de verdad, de plástico viejo, apoyadas en el escritorio de madera. La madera es el fondo del encabezado
// (CSS): acá se dibujan las teclas y la sombra que le hacen.
import * as THREE from 'three';
import { TECLAS, cara, letras, redondeada } from './piezas.js';

const COLORES = { MG: ['#a5321f', '#fff1dc'], QA: ['#3f5f86', '#f6ecd9'], SQL: ['#c98a2b', '#33210f'], Java: ['#8b8377', '#fdf6e8'] };

export default function mesa() {
  const escena = new THREE.Scene();
  const luz = new THREE.DirectionalLight('#fff0d8', 3.4);
  luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048);
  luz.shadow.radius = 7;
  luz.shadow.bias = -0.0006;
  luz.shadow.normalBias = 0.02;
  Object.assign(luz.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  escena.add(luz, new THREE.HemisphereLight('#fff4e0', '#5a3a20', 1.5));

  const forma = { radio: 0.09, panza: -0.055 };
  const geo = redondeada(forma);
  const geoCara = cara(forma);
  const grupo = new THREE.Group();
  TECLAS.forEach((t, i) => {
    const [color, tinta] = COLORES[t.texto] ?? ['#e9dcc0', '#3a2a1b'];
    const cuerpo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.62 }));
    cuerpo.castShadow = cuerpo.receiveShadow = true;
    const letra = new THREE.Mesh(geoCara, new THREE.MeshStandardMaterial({
      map: letras(t.texto, { tinta, fuente: "'Helvetica Neue', Helvetica, Arial, sans-serif", lado: 256, alto: 62, ancho: 104 }),
      transparent: true,
      roughness: 0.7,
    }));
    letra.receiveShadow = true;
    const tecla = new THREE.Group().add(cuerpo, letra);
    const tamanio = t.tamanio * 1.12;
    tecla.scale.setScalar(tamanio);
    tecla.position.set(t.pos[0] * 1.02, 0.31 * tamanio, -t.pos[1] * 1.42);
    // Tiradas en la mesa, cada una para su lado
    tecla.rotation.y = [0.16, -0.34, 0.27, -0.2, 0.3, 0.42, -0.25][i];
    tecla.userData = { alto: tecla.position.y, hundida: 0 };
    grupo.add(tecla);
  });
  const madera = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#140800', opacity: 0.62 }));
  madera.receiveShadow = true;
  escena.add(grupo, madera);

  const camara = new THREE.PerspectiveCamera(24, 1, 2, 60);
  return {
    grupo,
    camara,
    apretar: (tecla) => (tecla.userData.hundida = 0.2),
    mover(t, puntero, dt) {
      // El mouse mueve la lámpara: cambian las sombras, las teclas se quedan donde están
      luz.position.set(-5 - puntero.x * 2.4, 9, -4.5 + puntero.y * 1.8);
      grupo.children.forEach(({ position, userData: u }) => {
        position.y = u.alto - u.hundida;
        u.hundida = u.hundida < 0.005 ? 0 : u.hundida * Math.exp(-7 * dt);
      });
    },
    medir(w, h) {
      const lejos = Math.max(1, 1.78 / (w / h));
      camara.position.set(0, 11.6 * lejos, 7 * lejos);
      camara.lookAt(0, 0, 0.15);
    },
    dibujar: (renderer) => renderer.render(escena, camara),
  };
}
