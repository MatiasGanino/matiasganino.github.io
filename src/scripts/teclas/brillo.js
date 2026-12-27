// 2007: plástico brilloso en fila sobre la "mesa mojada", como el dock del Mac OS X Leopard, que salió ese año.
import * as THREE from 'three';
import { cara, letras, redondeada } from './piezas.js';

const FILA = [
  { texto: 'DB', color: '#66b01c' },
  { texto: 'Go', color: '#12a5dc' },
  { texto: 'Java', color: '#e0368c' },
  { texto: 'MG', color: '#1b74cf', tamanio: 1.38 },
  { texto: 'SQL', color: '#ff9500' },
  { texto: '</>', color: '#8a4fd0' },
  { texto: 'QA', color: '#e3341f' },
];
const AIRE = 0.2;
const PISO = -0.62;

// Lo que se refleja en las teclas. El corte seco entre lo claro y lo oscuro es el que hace el brillo de vidrio
function cielo() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  for (const [lugar, tono] of [[0, 255], [0.225, 235], [0.24, 96], [0.48, 88], [0.52, 170], [1, 255]]) g.addColorStop(lugar, `rgb(${tono}, ${tono}, ${tono})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const textura = new THREE.CanvasTexture(c);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.mapping = THREE.EquirectangularReflectionMapping;
  return textura;
}

// La capa blanca de arriba, con el borde de abajo curvo: el brillo de los botones "gel"
function gel(ctx, lado) {
  const g = ctx.createLinearGradient(0, 0, 0, lado * 0.56);
  g.addColorStop(0, 'rgba(255, 255, 255, .72)');
  g.addColorStop(1, 'rgba(255, 255, 255, .1)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, lado * 0.16);
  ctx.quadraticCurveTo(0, 0, lado * 0.16, 0);
  ctx.lineTo(lado * 0.84, 0);
  ctx.quadraticCurveTo(lado, 0, lado, lado * 0.16);
  ctx.lineTo(lado, lado * 0.4);
  ctx.quadraticCurveTo(lado * 0.5, lado * 0.62, 0, lado * 0.4);
  ctx.fill();
}

// El reflejo se hacía copiando la imagen, dándola vuelta y desvaneciéndola. Acá también
const PASADA = {
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D dibujo;
    uniform float linea;
    varying vec2 vUv;
    void main() {
      float hondo = linea - vUv.y;
      vec4 c = texture2D(dibujo, vec2(vUv.x, linea + abs(hondo)));
      if (c.a < 0.004) discard;
      gl_FragColor = vec4(c.rgb / c.a, c.a);
      if (hondo > 0.0) gl_FragColor.a *= 0.42 * pow(max(0.0, 1.0 - hondo / linea), 1.6);
      #include <colorspace_fragment>
      gl_FragColor.rgb *= gl_FragColor.a;
    }`,
};

export default function brillo() {
  const escena = new THREE.Scene();
  escena.environment = cielo();
  escena.environmentIntensity = 1.5;
  const luz = new THREE.DirectionalLight('#ffffff', 1.7);
  luz.position.set(-2, 5, 7);
  escena.add(luz);

  const forma = { radio: 0.15, panza: 0.09 };
  const geo = redondeada(forma);
  const geoCara = cara({ ...forma, lado: 0.68 });
  const grupo = new THREE.Group();
  const teclas = FILA.map((t) => {
    // Un poco de luz propia: los colores de 2007 eran de caramelo
    const material = new THREE.MeshPhysicalMaterial({ color: t.color, emissive: t.color, emissiveIntensity: 0.32, roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.02 });
    const letra = new THREE.MeshBasicMaterial({ map: letras(t.texto, { tinta: '#ffffff', fuente: "Fredoka, 'Trebuchet MS', sans-serif", peso: 600, lado: 256, alto: 70, ancho: 106, encima: gel }), transparent: true });
    const tecla = new THREE.Group().add(new THREE.Mesh(geo, material), new THREE.Mesh(geoCara, letra));
    tecla.rotation.x = 1.16;
    tecla.userData = { tamanio: t.tamanio ?? 1, aumento: 1, salto: -9 };
    grupo.add(tecla);
    return tecla;
  });
  escena.add(grupo);
  // El punto más bajo de la tecla inclinada: ahí apoya y ahí empieza el reflejo
  const apoyo = new THREE.Vector3(0, 9, 0);
  const punto = new THREE.Vector3();
  for (let i = 0; i < geo.attributes.position.count; i++) {
    punto.fromBufferAttribute(geo.attributes.position, i).applyEuler(teclas[0].rotation);
    if (punto.y < apoyo.y) apoyo.copy(punto);
  }
  // El lugar de cada una sin aumento: el del mouse se compara con este, así no tiemblan
  const largo = (escala) => teclas.reduce((x, k) => x + k.userData.tamanio * escala(k) + AIRE, -AIRE);
  let borde = -largo(() => 1) / 2;
  teclas.forEach(({ userData: u }) => {
    u.x = borde + u.tamanio / 2;
    borde += u.tamanio + AIRE;
  });

  const dibujo = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
  const linea = { value: 0 };
  const pasada = new THREE.Scene().add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ ...PASADA, uniforms: { dibujo: { value: dibujo.texture }, linea }, depthTest: false, blending: THREE.NoBlending }),
    ),
  );
  // El plano de corte va cerca de las teclas: con más distancia faltaba precisión y la cara tapaba a su letra
  const camara = new THREE.PerspectiveCamera(26, 1, 4, 60);

  return {
    grupo,
    camara,
    apretar: (tecla, t) => (tecla.userData.salto = t),
    mover(t, puntero, dt) {
      const x = puntero.enX * Math.tan(Math.PI * (13 / 180)) * camara.aspect * camara.position.z;
      const adentro = Math.abs(puntero.enX) < 1 && Math.abs(puntero.enY) < 1;
      // Como en el dock: crece la que está abajo del mouse y, un poco menos, las de al lado
      teclas.forEach(({ userData: u }) => {
        const hacia = adentro ? 1 + 0.42 * Math.exp(-(((x - u.x) / 1.15) ** 2)) : 1;
        u.aumento += (hacia - u.aumento) * (1 - Math.exp(-14 * dt));
      });
      let donde = -largo((k) => k.userData.aumento) / 2;
      teclas.forEach((tecla) => {
        const { tamanio, aumento, salto } = tecla.userData;
        const mide = tamanio * aumento;
        const pasaron = t - salto;
        const enElAire = pasaron < 0.84 ? Math.abs(Math.sin((pasaron / 0.42) * Math.PI)) * 0.62 * (1 - pasaron / 1.2) : 0;
        tecla.scale.setScalar(mide);
        tecla.position.set(donde + mide / 2, PISO - apoyo.y * mide + enElAire, 0);
        donde += mide + AIRE;
      });
    },
    medir(w, h) {
      dibujo.setSize(w, h);
      camara.position.set(0, 0.12, Math.max(7.4, 19.6 / (w / h)));
      camara.updateMatrixWorld();
      camara.aspect = w / h;
      camara.updateProjectionMatrix();
      linea.value = new THREE.Vector3(0, PISO, apoyo.z).project(camara).y / 2 + 0.5;
    },
    dibujar(renderer) {
      renderer.setRenderTarget(dibujo);
      renderer.clear();
      renderer.render(escena, camara);
      renderer.setRenderTarget(null);
      renderer.render(pasada, camara);
    },
  };
}
