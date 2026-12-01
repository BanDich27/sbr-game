import * as THREE from 'three';
import { toonMat, addOutline } from '../render/toon.js';
import { buildRacer, animateRacer } from '../render/characters.js';
import { getRacer } from '../data/racers.js';
import { fmt } from '../race/race.js';
import { varianteDe } from '../data/vestuario.js';
import { leerPerfil } from '../perfil.js';
import { buildTrofeo } from '../render/trofeoBloque.js';

// Pantalla de campeón: podio 3D con el top 3, confeti y tabla de la GC. Spec: docs/specs/campeon.md.
export function showChampion(camp, playerId, nuevos, { onNuevo, onMenu, fanfare }) {
  const gc = camp.general(), nom = id => getRacer(id).nombre;
  const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;z-index:30;background:#1a2a5a;color:#fff;font-family:sans-serif';
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  const ui = document.createElement('div'); ui.style.cssText = 'position:absolute;inset:0;pointer-events:none;text-align:center;text-shadow:2px 2px #000';
  const pos = gc.findIndex(g => g.id === playerId) + 1;
  ui.innerHTML = `<h1 style="margin:14px 0 0;font-size:34px">¡CAMPEÓN DEL STEEL BALL RUN!</h1><h2 style="margin:4px">${nom(gc[0].id)}</h2>
<div style="font-size:20px">${pos === 1 ? '¡Has ganado!' : `Has quedado ${pos}º (${gc[pos - 1].puntos} pts)`}${nuevos.length ? ' · ¡Nuevo récord! (' + nuevos.join(', ') + ')' : ''}</div>
<div style="position:absolute;left:12px;bottom:70px;text-align:left;font-size:14px;background:#0007;padding:8px;border-radius:6px">${gc.map((g, i) => `<div style="${g.id === playerId ? 'color:#ffd800' : ''}">${i + 1}º ${nom(g.id)} — ${g.puntos} pts · ${fmt(g.tiempoTotal)}</div>`).join('')}</div>
<div style="position:absolute;bottom:16px;left:0;right:0;pointer-events:auto"><button class="n" style="font:bold 18px sans-serif;padding:8px 20px;margin:4px;cursor:pointer">Nuevo campeonato</button><button class="m" style="font:bold 18px sans-serif;padding:8px 20px;margin:4px;cursor:pointer">Menú</button></div>`;
  el.append(cv, ui); document.body.appendChild(el);
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a2a5a);
  const cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x886644, 1.3)); const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(5, 10, 8); scene.add(sun);
  const modelos = [], perfilP = leerPerfil();
  [[1, 1.4, 0xc0c0c8, -4], [0, 2, 0xd4af37, 0], [2, 1, 0xcd7f32, 4]].forEach(([k, h, col, x]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(3, h, 3), toonMat(col)); b.position.set(x, h / 2, 0); addOutline(b, 0.03); scene.add(b);
    const dj = getRacer(gc[k].id), vj = gc[k].id === playerId ? varianteDe(playerId, perfilP.vestuario?.puesto?.[playerId]) : undefined; const m = buildRacer(vj ? { ...dj, variante: vj } : dj, { detalle: 'alto' }); m.position.set(x, h, 0); m.scale.setScalar(0.9); scene.add(m); modelos.push(m);
  });
  const trofeo = buildTrofeo(); trofeo.material.userData.propio = true; trofeo.scale.setScalar(0.62); trofeo.position.set(0, 0, 2.3); scene.add(trofeo); // R6: trofeo de bloques delante del escalón de oro (R7: más bajo que el escalón para no tapar al 2.º al girar la cámara)
  // Confeti: pool fijo de partículas que caen y se reciclan
  const N = 300, pos3 = new Float32Array(N * 3), col = new Float32Array(N * 3), vel = new Float32Array(N), c = new THREE.Color();
  for (let i = 0; i < N; i++) { pos3.set([(Math.random() - 0.5) * 20, Math.random() * 14, (Math.random() - 0.5) * 12], i * 3); vel[i] = 1.5 + Math.random() * 2; c.setHSL(Math.random(), 0.9, 0.55); col.set([c.r, c.g, c.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos3, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const conf = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.25, vertexColors: true })); conf.frustumCulled = false; scene.add(conf);
  const t0 = performance.now(); let last = t0;
  renderer.setAnimationLoop(t => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; const s = (t - t0) / 1000;
    cam.position.set(Math.sin(s * 0.3) * 12, 4.5, Math.cos(s * 0.3) * 12); cam.lookAt(0, 1.8, 0);
    trofeo.rotation.y = s * 0.8; trofeo.position.y = Math.abs(Math.sin(s * 2)) * 0.15;
    modelos.forEach((m, i) => { m.rotation.y = Math.sin(s + i) * 0.4; animateRacer(m, s * 4, 3); });
    for (let i = 0; i < N; i++) { pos3[i * 3 + 1] -= vel[i] * dt; if (pos3[i * 3 + 1] < 0) pos3[i * 3 + 1] = 14; }
    g.attributes.position.needsUpdate = true; renderer.render(scene, cam);
  });
  const cerrar = () => {
    renderer.setAnimationLoop(null);
    scene.traverse(o => { if (!o.geometry?.userData?.compartida) o.geometry?.dispose(); if (o.material?.map && !o.material.map.userData?.cacheada) o.material.map.dispose?.(); if (o.material?.userData?.propio) o.material.dispose?.(); });
    renderer.dispose(); renderer.forceContextLoss?.(); el.remove(); // QA-159
  };
  ui.querySelector('.n').onclick = () => { cerrar(); onNuevo(); }; ui.querySelector('.m').onclick = () => { cerrar(); onMenu(); };
  fanfare && fanfare();
}
