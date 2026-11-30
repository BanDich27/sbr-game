import * as THREE from 'three';
import { RACERS } from '../data/racers.js';
import { buildRacer, animateRacer, impostor } from './characters.js';
import { FIGURAS } from './standFx.js';
import { fantasma } from './standFiguras.js';
import { STANDS } from '../data/stands.js';
import { geoMovil, MATERIAL_MOVIL } from './modelos.js';
import { buildObstacles } from './obstaclesFx.js';
import { jefeBloque } from './jefesBloque.js';
import * as ESC from './escenarioBloque.js';
import { STAGES } from '../data/stages.js';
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
    const solo = new URLSearchParams(location.search).get('id'), ids = [...Object.keys(FIGURAS), 'tusk2', 'tusk3', 'tusk4'].filter(k => !solo || k === solo), figs = ids.map((id, i) => { const f = /^tusk\d$/.test(id) ? FIGURAS.tusk(STANDS.tusk.visual, +id[4]) : FIGURAS[id](STANDS[id].visual); if (location.search.includes('fantasma')) fantasma(f, STANDS[/^tusk/.test(id) ? 'tusk' : id].visual.aura); f.position.x = (i - (ids.length - 1) / 2) * 3.2; scene.add(f); return f; });
    camera.position.set(0, 4, 24); if (solo && figs[0]) { const bb = new THREE.Box3().setFromObject(figs[0]), h = Math.max(bb.max.y - bb.min.y, (bb.max.x - bb.min.x) * 0.6, 1), cy = (bb.max.y + bb.min.y) / 2; camera.position.set(0, cy + h * 0.15, h * 1.5 + 1.2); camera.lookAt(0, cy, 0); } // P1: encuadre ajustado a cada Stand
    renderer.setAnimationLoop(t => { figs.forEach((f, i) => { f.rotation.y = solo ? +(new URLSearchParams(location.search).get('rot') ?? 0.5) : t / 1200 + i; f.position.y = Math.sin(t / 300 + i) * 0.2; }); renderer.render(scene, camera); });
    return;
  }
  if (location.search.includes('distancias')) { // O20: modelo (arriba) e impostor (abajo) del mismo corredor a 10, 30, 60 y 120 u (FOV del juego, 1:1 a 720p, ampliado ×2)
    const d = RACERS.find(r => r.id === new URLSearchParams(location.search).get('id')) || RACERS[0], m = buildRacer(d), imp = impostor(d); scene.add(m, imp);
    const cam = new THREE.PerspectiveCamera(70, 16 / 9, 0.1, 500), W = innerWidth / 4, H = innerHeight / 2; renderer.setScissorTest(true); renderer.autoClear = false;
    renderer.setAnimationLoop(t => {
      animateRacer(m, t / 120, 18, 1 / 60, 0, 20); renderer.clear();
      [10, 30, 60, 120].forEach((dist, c) => [m, imp].forEach((obj, f) => {
        m.visible = obj === m; imp.visible = obj === imp; const rot = 2.6; cam.position.set(Math.sin(rot) * dist, 3 + dist * 0.06, Math.cos(rot) * dist); cam.lookAt(0, 1.8, 0);
        cam.setViewOffset(1280, 720, 640 - W / 4, 360 - H / 4, W / 2, H / 2); cam.updateProjectionMatrix();
        renderer.setViewport(c * W, (1 - f) * H, W, H); renderer.setScissor(c * W, (1 - f) * H, W, H); renderer.render(scene, cam);
      }));
    }); return;
  }
  if (location.search.includes('jefes')) { // O17: jefes de bloques
    const js = ['blackmore', 'ringo', 'sandman', 'd4c'].map((id, i) => { const g = jefeBloque(id); g.position.x = (i - 1.5) * 5; g.rotation.y = 0.3; scene.add(g); return g; });
    camera.position.set(0, 4.5, 17); camera.lookAt(0, 3, 0);
    renderer.setAnimationLoop(t => { js.forEach(g => g.userData.anim(t / 1000)); renderer.render(scene, camera); }); return;
  }
  if (location.search.includes('escenario')) { // O18/O19: arco de salida, puerta de sprint, decorado y obstáculos de bloques (?escenario=N etapa)
    const st = STAGES[+(new URLSearchParams(location.search).get('escenario') || 1) - 1] || STAGES[0], mv = new THREE.MeshLambertMaterial({ vertexColors: true });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: st.suelo })));
    const a = ESC.arcoSalida(st, st.ancho || 14); a.position.z = -6; scene.add(a); const sp = ESC.puertaSprint(st.ancho || 14); sp.position.set(0, 0, -40); scene.add(sp);
    const geos = [ESC.pinoGeo(), ESC.pinoGeo(0x1f5a3a, 0x4a3220, true), ESC.palmeraGeo(), ESC.cactusGeo(), ESC.cipresGeo(), ESC.rocaGeo(), ESC.rocaGeo(0xdfe8ee, true), ESC.mesaGeo(), ESC.graneroGeo(), ESC.molinoGeo(), ESC.hierbaGeo(), ESC.juncoGeo(), ...['cactus', 'roca', 'roca_grande', 'arbol', 'tronco', 'valla'].map(ESC.obstaculoGeo)];
    geos.forEach((g, i) => { const m = new THREE.Mesh(g, mv); m.position.set(i < 12 ? (i - 5.5) * 7 : (i - 14.5) * 4, 0, i < 12 ? -20 : 4); m.scale.setScalar(i === 7 ? 0.5 : 1); scene.add(m); });
    const mo = new THREE.Mesh(ESC.montanaGeo(), mv); mo.position.set(30, 0, -120); scene.add(mo);
    camera.position.set(0, 9, 26); camera.lookAt(0, 3, -14);
    renderer.setAnimationLoop(() => renderer.render(scene, camera)); return;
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
  if (solo && q.has('cerca')) { camera.position.set(0, 2.95, 3); camera.lookAt(0, 2.75, 0); } // primer plano de la cara
  // O9: ?reducido muestra la malla del LOD intermedio (rivales a 25-60 u)
  const models = lista.map((d, i) => { const m = buildRacer(d, { detalle: q.has('reducido') ? 'bajo' : 'alto' }); if (q.has('reducido')) m.traverse(o => { if (o.isLOD) o.levels[1].distance = 0; }); m.position.x = (i - (lista.length - 1) / 2) * 4.2; scene.add(m); return m; });
  renderer.setAnimationLoop(t => {
    models.forEach((m, i) => { m.rotation.y = rot != null ? +rot : t / 1500 + i; animateRacer(m, t / 120, vel != null ? +vel : 18, 1 / 60, 0, 20, q.has('dino') || q.has('pose') ? { dino: q.has('dino'), pose: q.get('pose') } : null); });
    renderer.render(scene, camera);
  });
}
