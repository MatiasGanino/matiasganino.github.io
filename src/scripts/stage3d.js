import * as THREE from 'three';

// Las teclas del encabezado, dibujadas como un GIF de los 2000: caras planas, pocos colores con tramado,
// píxeles a la vista y 12 cuadros por segundo.
const CUADROS = 12;

const KEYS = [
  { label: 'MG', color: '#4b66c4', ink: '#ffffff', pos: [0, 0.1, 0.8], size: 1.5 },
  { label: 'Go', color: '#f4f6fb', ink: '#23336a', pos: [-2, 1.05, -0.2], size: 1.15 },
  { label: 'SQL', color: '#f5b841', ink: '#101a3d', pos: [1.95, 1.1, -0.1], size: 1.2 },
  { label: '</>', color: '#f4f6fb', ink: '#23336a', pos: [1.75, -0.92, 0.3], size: 1.2 },
  { label: 'Java', color: '#a9b5dd', ink: '#101a3d', pos: [-1.85, -1.12, 0.2], size: 1.3 },
  { label: 'QA', color: '#e0364a', ink: '#ffffff', pos: [3.65, 0.1, -0.4], size: 1.05 },
  { label: 'DB', color: '#2fbf71', ink: '#101a3d', pos: [-3.65, 0, -0.4], size: 1.05 },
];

function labelTexture(text, ink) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const letra = (px) => `bold ${px}px Verdana, 'DejaVu Sans', sans-serif`;
  // El texto más grande que entre en la tecla
  ctx.font = letra(100);
  ctx.font = letra(Math.min(78, 11600 / ctx.measureText(text).width));
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Una tecla de verdad se angosta hacia arriba
function keycap() {
  const geo = new THREE.BoxGeometry(1, 0.62, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) pos.setXYZ(i, pos.getX(i) * 0.76, pos.getY(i), pos.getZ(i) * 0.76 - 0.03);
  }
  geo.computeVertexNormals();
  return geo;
}

// Segunda pasada: contorno oscuro de un píxel y menos colores, con el tramado de los GIF (matriz de Bayer de 4 x 4)
const PASADA = {
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D dibujo;
    uniform vec2 paso;
    varying vec2 vUv;
    float bayer(vec2 p) {
      vec2 a = mod(floor(p), 2.0), b = mod(floor(p / 2.0), 2.0);
      return (4.0 * mod(2.0 * a.x + 3.0 * a.y, 4.0) + mod(2.0 * b.x + 3.0 * b.y, 4.0)) / 16.0;
    }
    float hay(vec2 d) { return texture2D(dibujo, vUv + d * paso).a; }
    void main() {
      vec4 c = texture2D(dibujo, vUv);
      if (c.a < 0.5) {
        if (max(max(hay(vec2(1, 0)), hay(vec2(-1, 0))), max(hay(vec2(0, 1)), hay(vec2(0, -1)))) < 0.5) discard;
        gl_FragColor = vec4(0.043, 0.071, 0.188, 1.0);
        return;
      }
      vec3 s = pow(c.rgb, vec3(1.0 / 2.2));
      gl_FragColor = vec4(floor(s * 5.0 + bayer(gl_FragCoord.xy)) / 5.0, 1.0);
    }`,
};

// pixel: cuántos px de pantalla mide cada píxel del dibujo
export function createStage(canvas, { reduced = false, pixel = 2 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
  renderer.setPixelRatio(1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  const luz = new THREE.DirectionalLight('#ffffff', 2.6);
  luz.position.set(-3, 6, 5);
  scene.add(luz, new THREE.AmbientLight('#ffffff', 0.75));

  const group = new THREE.Group();
  scene.add(group);

  const geo = keycap();
  const plano = new THREE.PlaneGeometry(0.74, 0.74);
  const keys = KEYS.map((k, i) => {
    const holder = new THREE.Group();
    const cap = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: k.color, flatShading: true }));
    // alphaTest: las letras salen con el borde duro, sin medios tonos que las laven
    const label = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ map: labelTexture(k.label, k.ink), alphaTest: 0.42 }));
    label.rotation.x = -Math.PI / 2;
    label.position.set(0, 0.315, -0.03);
    holder.add(cap, label);
    holder.scale.setScalar(k.size);
    // Inclinadas hacia la cámara para que se lean las letras
    holder.rotation.set(1.1 + (i % 3) * 0.08, (i % 2 ? -1 : 1) * 0.28, (i % 4) * 0.07 - 0.1);
    group.add(holder);
    return { holder, base: new THREE.Vector3(...k.pos), rot: holder.rotation.clone(), phase: i * 1.37, hundida: 0 };
  });

  const dibujo = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const paso = new THREE.Vector2();
  const pasada = new THREE.Scene().add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ ...PASADA, uniforms: { dibujo: { value: dibujo.texture }, paso: { value: paso } }, depthTest: false }),
    ),
  );

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  function dibujar(t) {
    pointer.x += (pointer.tx - pointer.x) * 0.25;
    pointer.y += (pointer.ty - pointer.y) * 0.25;
    group.rotation.set(pointer.y * 0.2, pointer.x * 0.35, 0);
    keys.forEach((k) => {
      k.holder.position.copy(k.base);
      k.holder.position.y += Math.sin(t * 0.9 + k.phase) * 0.12;
      k.holder.rotation.x = k.rot.x + Math.sin(t * 0.6 + k.phase) * 0.08;
      k.holder.rotation.z = k.rot.z + Math.cos(t * 0.5 + k.phase) * 0.06;
      k.holder.translateY(-k.hundida);
      k.hundida = k.hundida < 0.02 ? 0 : k.hundida * 0.6;
    });
    renderer.setRenderTarget(dibujo);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(pasada, camera);
  }

  function resize() {
    const w = Math.round(canvas.clientWidth / pixel);
    const h = Math.round(canvas.clientHeight / pixel);
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    dibujo.setSize(w, h);
    paso.set(1 / w, 1 / h);
    camera.aspect = w / h;
    // Si el lugar es angosto se aleja la cámara, para que entren todas las teclas a lo ancho
    camera.position.set(0, 0.2, Math.max(10.4, 20.4 / camera.aspect));
    camera.updateProjectionMatrix();
    dibujar(0);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Con reduced motion queda el dibujo quieto
  if (reduced) return;

  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  });

  // Las teclas se pueden apretar
  const rayo = new THREE.Raycaster();
  const enEl = (e) => {
    const r = canvas.getBoundingClientRect();
    rayo.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const toque = rayo.intersectObjects(group.children)[0];
    return toque && keys.find((k) => k.holder === toque.object.parent);
  };
  canvas.addEventListener('pointerdown', (e) => {
    const tecla = enEl(e);
    if (tecla) tecla.hundida = 0.45;
  });
  canvas.addEventListener('pointermove', (e) => (canvas.style.cursor = enEl(e) ? 'pointer' : ''));

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  let ultimo = 0;
  requestAnimationFrame(function tick(ms) {
    requestAnimationFrame(tick);
    if (!visible || ms - ultimo < 1000 / CUADROS) return;
    ultimo = ms;
    dibujar(ms / 1000);
  });
}
