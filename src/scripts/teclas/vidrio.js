// Hoy: teclas de vidrio de color. Calcular de verdad lo que se ve a través del vidrio es caro para un celular; alcanza
// con lo que lo delata: el borde más denso que el centro, el color que cambia según el ángulo y las luces reflejadas.
import * as THREE from 'three';
import { camaraDeFrente, cara, flotando, letras, redondeada } from './piezas.js';

const PANZA = -0.06;
const TINTES = { MG: '#6d4dff', Go: '#22a7f2', SQL: '#ff5fa8', '</>': '#8b5cff', Java: '#ff8a3d', QA: '#19c3b2', DB: '#3f7bff' };

const vertexShader = `
  varying vec3 vNormal, vPos;
  varying float vAlto;
  void main() {
    vNormal = normalMatrix * normal;
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    vPos = p.xyz;
    vAlto = position.y / 0.62 + 0.5;
    gl_Position = projectionMatrix * p;
  }`;
const fragmentShader = `
  uniform vec3 tinte;
  uniform float lado; // 1 las caras de adelante, -1 las de atrás, vistas a través
  varying vec3 vNormal, vPos;
  varying float vAlto;
  vec3 tornasol(float t) { return 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.66))); }
  void main() {
    vec3 n = normalize(vNormal) * lado;
    vec3 v = normalize(-vPos);
    float frente = clamp(dot(n, v), 0.0, 1.0);
    float canto = pow(1.0 - frente, 2.4);
    vec3 r = reflect(-v, n);
    // Dos luces: una ventana grande arriba y un tubo parado a la derecha
    float ventana = smoothstep(0.62, 0.72, r.y) * smoothstep(-0.75, -0.55, r.x) * smoothstep(0.55, 0.35, r.x);
    float tira = smoothstep(0.09, 0.05, abs(dot(r, vec3(-0.42, 0.0, 0.91)))) * smoothstep(0.3, 0.6, r.x) * smoothstep(-0.75, -0.3, r.y);
    vec3 color = mix(tinte * (0.72 + 0.5 * vAlto), tornasol(frente * 0.9 + vPos.x * 0.05 + vPos.y * 0.04), 0.2 + 0.55 * canto);
    float alfa = lado > 0.0 ? mix(0.5, 0.95, canto) : 0.34 + 0.4 * canto;
    float luz = lado > 0.0 ? max(ventana * 0.42, tira * 0.8) + canto * 0.18 : 0.0;
    color = mix(color, vec3(1.0), luz);
    gl_FragColor = vec4(color, max(alfa, luz));
    #include <colorspace_fragment>
  }`;

export default function vidrio() {
  const cuerpo = redondeada({ radio: 0.2, panza: PANZA, lados: 36 });
  const tapa = cara({ panza: PANZA });
  const escena = new THREE.Scene();
  const partes = flotando(({ texto }) => {
    const tinte = { value: new THREE.Color(TINTES[texto]) };
    const pared = (side, lado) => new THREE.Mesh(cuerpo, new THREE.ShaderMaterial({ vertexShader, fragmentShader, side, transparent: true, depthWrite: false, uniforms: { tinte, lado: { value: lado } } }));
    const map = letras(texto, { tinta: '#ffffff', fuente: 'Inter, system-ui, sans-serif', peso: 600, lado: 256, alto: 70, ancho: 104 });
    return new THREE.Group().add(
      pared(THREE.BackSide, -1),
      pared(THREE.FrontSide, 1),
      new THREE.Mesh(tapa, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })),
    );
  });
  escena.add(partes.grupo);
  const { camara, encuadrar } = camaraDeFrente();
  return {
    ...partes,
    camara,
    medir: (w, h) => encuadrar(w / h),
    dibujar: (renderer) => renderer.render(escena, camara),
  };
}
