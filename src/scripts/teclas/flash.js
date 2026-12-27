// 2001: vectorial, como el 3D que se exportaba a Flash. Caras de un solo tono y las aristas a la vista.
import * as THREE from 'three';
import { camaraDeFrente, facetada, flotando, letras } from './piezas.js';

export default function flash() {
  const escena = new THREE.Scene();
  const luz = new THREE.DirectionalLight('#dcebff', 2.4);
  luz.position.set(-3, 6, 5);
  escena.add(luz, new THREE.AmbientLight('#b7cfe8', 1.1));

  const geo = facetada();
  const aristas = new THREE.EdgesGeometry(geo);
  const plano = new THREE.PlaneGeometry(0.74, 0.74);
  const { grupo, mover, apretar } = flotando((t) => {
    const principal = t.texto === 'MG';
    const cuerpo = new THREE.Mesh(
      geo,
      // polygonOffset: aleja un poco las caras para que no tapen a sus propias aristas
      new THREE.MeshLambertMaterial({ color: principal ? '#ff8a1c' : '#41668d', flatShading: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
    );
    const lineas = new THREE.LineSegments(aristas, new THREE.LineBasicMaterial({ color: principal ? '#ffe0bf' : '#a9cbee' }));
    const cara = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({
      map: letras(t.texto, { tinta: principal ? '#1b2633' : '#ffffff', fuente: "Michroma, Verdana, sans-serif", peso: 'normal', lado: 256, alto: 54, ancho: 100 }),
      transparent: true,
    }));
    cara.rotation.x = -Math.PI / 2;
    cara.position.set(0, 0.316, -0.03);
    return new THREE.Group().add(cuerpo, lineas, cara);
  });
  escena.add(grupo);
  const { camara, encuadrar } = camaraDeFrente();

  return { grupo, camara, mover, apretar, medir: (w, h) => encuadrar(w / h), dibujar: (renderer) => renderer.render(escena, camara) };
}
