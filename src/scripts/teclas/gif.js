// 1997 y 2004: un GIF. Caras planas, pocos colores con tramado, píxeles a la vista y 12 cuadros por segundo.
import * as THREE from 'three';
import { camaraDeFrente, facetada, flotando, letras } from './piezas.js';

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

export default function gif() {
  const escena = new THREE.Scene();
  const luz = new THREE.DirectionalLight('#ffffff', 2.6);
  luz.position.set(-3, 6, 5);
  escena.add(luz, new THREE.AmbientLight('#ffffff', 0.75));

  const geo = facetada();
  const plano = new THREE.PlaneGeometry(0.74, 0.74);
  const { grupo, mover, apretar } = flotando((t) => {
    const cuerpo = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: t.color, flatShading: true }));
    // alphaTest: las letras salen con el borde duro, sin medios tonos que las laven
    const cara = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ map: letras(t.texto, { tinta: t.tinta }), alphaTest: 0.42 }));
    cara.rotation.x = -Math.PI / 2;
    cara.position.set(0, 0.315, -0.03);
    return new THREE.Group().add(cuerpo, cara);
  });
  escena.add(grupo);

  const dibujo = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const paso = new THREE.Vector2();
  const pasada = new THREE.Scene().add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ ...PASADA, uniforms: { dibujo: { value: dibujo.texture }, paso: { value: paso } }, depthTest: false }),
    ),
  );
  const { camara, encuadrar } = camaraDeFrente();

  return {
    cuadros: 12,
    pixelado: true,
    grupo,
    camara,
    mover,
    apretar,
    medir(w, h) {
      dibujo.setSize(w, h);
      paso.set(1 / w, 1 / h);
      encuadrar(w / h);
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
