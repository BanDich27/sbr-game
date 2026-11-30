import * as THREE from 'three';
import { RACERS } from '../data/racers.js';
import { buildRacer, animateRacer } from './characters.js';
import { FIGURAS } from './standFx.js';
import { STANDS } from '../data/stands.js';
import { geoMovil, MATERIAL_MOVIL } from './modelos.js';
import { buildObstacles } from './obstaclesFx.js';
import { caballoBloque, animarCaballoBloque, PELAJES, conPelaje } from './caballoBloque.js';

export function runGallery() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfe3ff);
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200);
  camera.position.set(0, 4, 24); camera.lookAt(0, 2, 0);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight); document.body.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x886644, 1.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.3); sun.position.set(10, 20, 10); scene.add(sun);
  if (location.search.includes('stands')) {
    const solo = new URLSearchParams(location.search).get('id'), ids = [...Object.keys(FIGURAS), 'tusk2', 'tusk3', 'tusk4'].filter(k => !solo || k === solo), figs = ids.map((id, i) => { const f = /^tusk\d$/.test(id) ? FIGURAS.tusk(STANDS.tusk.visual, +id[4]) : FIGURAS[id](STANDS[id].visual); f.position.x = (i - (ids.length - 1) / 2) * 3.2; scene.add(f); return f; });
    camera.position.set(0, 4, 24); if (solo) { camera.position.set(0, 3, 9); camera.lookAt(0, 2.4, 0); }
    renderer.setAnimationLoop(t => { figs.forEach((f, i) => { f.rotation.y = solo ? 0.5 : t / 1200 + i; f.position.y = Math.sin(t / 300 + i) * 0.2; }); renderer.render(scene, camera); });
    return;
  }
  if (location.search.includes('obstaculos')) { // O10: obstáculos CC0 horneados (o primitivas si no cargaron)
    const tipos = ['cactus', 'roca', 'roca_grande', 'arbol', 'tronco', 'valla', 'carro'];
    scene.add(buildObstacles(tipos.map((tipo, i) => ({ tipo, x: (i - 3) * 4.2, z: 0, r: 1 }))));
    renderer.setAnimationLoop(() => renderer.render(scene, camera)); return;
  }
  if (location.search.includes('moviles')) { // O6: bisontes y carruaje horneados (InstancedMesh, 1 draw call por tipo)
    const items = [['bisonte', 3], ['carruaje', 1]].map(([t, n], j) => { const g = geoMovil(t); if (!g) return null; const im = new THREE.InstancedMesh(g, MATERIAL_MOVIL, n), mt = new THREE.Matrix4();
      for (let i = 0; i < n; i++) im.setMatrixAt(i, mt.makeRotationY(0.9).setPosition((j ? 5 : -6) + i * 3.5 - (n - 1) * 1.75, 0, -i * 2)); scene.add(im); return im; });
    renderer.setAnimationLoop(() => renderer.render(scene, camera)); console.log('moviles', items.map(Boolean)); return;
  }
  if (location.search.includes('pelajes')) { // O11: capas de la cuadra (caballo de bloques sin jinete)
    const capas = Object.keys(PELAJES), hs = capas.map((c, i) => { const h = caballoBloque(conPelaje({ color: 0x8a5a2a, crin: 0x222222 }, c)); h.position.x = (i - (capas.length - 1) / 2) * 3; h.rotation.y = 1.2; scene.add(h); return h; });
    camera.position.set(0, 3, 13); camera.lookAt(0, 1, 0);
    let t0 = 0; renderer.setAnimationLoop(t => { const dt = Math.min(0.05, (t - t0) / 1000); t0 = t; hs.forEach(h => animarCaballoBloque(h, 0, dt, null)); renderer.render(scene, camera); }); return;
  }
  const q = new URLSearchParams(location.search), rot = q.get('rot'), vel = q.get('vel'); // ?rot=1.57 fija el giro; ?vel=0 en reposo; ?pose=brazo fuerza la pose de Stand
  const solo = q.get('id'), vr = q.get('variante'), lista = RACERS.filter(d => !solo || d.id === solo).map(d => vr ? { ...d, variante: { camisa: +vr, mangas: +vr } } : d); // U1: ?variante=0xa02020
  if (solo && lista.length) { camera.position.set(0, 3.2, 7); camera.lookAt(0, 2.4, 0); }
  if (solo && q.has('torso')) { camera.position.set(0, 2.9, 4.2); camera.lookAt(0, 2.4, 0); } // primer plano del torso (ropa)
  if (solo && q.has('cerca')) { camera.position.set(0, 3.6, 3); camera.lookAt(0, 3.4, 0); } // primer plano de la cara
  // O9: ?reducido muestra la malla del LOD intermedio (rivales a 25-60 u)
  const models = lista.map((d, i) => { const m = buildRacer(d, { detalle: q.has('reducido') ? 'bajo' : 'alto' }); if (q.has('reducido')) m.traverse(o => { if (o.isLOD) o.levels[1].distance = 0; }); m.position.x = (i - (lista.length - 1) / 2) * 4.2; scene.add(m); return m; });
  renderer.setAnimationLoop(t => {
    models.forEach((m, i) => { m.rotation.y = rot != null ? +rot : t / 1500 + i; animateRacer(m, t / 120, vel != null ? +vel : 18, 1 / 60, 0, 20, q.has('dino') || q.has('pose') ? { dino: q.has('dino'), pose: q.get('pose') } : null); });
    renderer.render(scene, camera);
  });
}
