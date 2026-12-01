// X5b: podio 3D de los 3 primeros para la pantalla de resultados. Se dibuja UNA vez en un canvas aparte (sin segundo bucle de render)
// y se devuelve como imagen (data URL); el contexto WebGL se libera al terminar.
import * as THREE from 'three';
import { toonMat, addOutline } from '../render/toon.js';
import { buildRacer } from '../render/characters.js';
import { getRacer } from '../data/racers.js';
export function podioImagen(ids, ancho = 360, alto = 170) {
  try {
    const cv = document.createElement('canvas'); cv.width = ancho * 2; cv.height = alto * 2;
    const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, alpha: true }); renderer.setSize(ancho * 2, alto * 2, false); renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, ancho / alto, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x886644, 1.3)); const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(4, 9, 8); scene.add(sun);
    [[1, 1.4, 0xc0c0c8, -3.6], [0, 2, 0xd4af37, 0], [2, 1, 0xcd7f32, 3.6]].forEach(([k, h, col, x]) => {
      const id = ids[k]; if (!id) return;
      const b = new THREE.Mesh(new THREE.BoxGeometry(3, h, 3), toonMat(col)); b.position.set(x, h / 2, 0); addOutline(b, 0.03); scene.add(b);
      const m = buildRacer(getRacer(id), { detalle: 'alto' }); m.position.set(x, h, 0); m.rotation.y = 0.6 - x * 0.08; /* R10: de tres cuartos (de frente la cabeza del caballo tapaba al jinete) */ m.scale.setScalar(1.25); scene.add(m);
    });
    cam.position.set(0, 3.8, 8.6); cam.lookAt(0, 2.9, 0); renderer.render(scene, cam);
    const url = cv.toDataURL('image/png');
    scene.traverse(o => { if (!o.geometry?.userData?.compartida) o.geometry?.dispose(); if (o.material?.map && !o.material.map.userData?.cacheada) o.material.map.dispose?.(); }); renderer.dispose(); renderer.forceContextLoss?.();
    return url;
  } catch { return null; }
}
