import * as THREE from 'three';
import { toonMesh } from './toon.js';
// Figuras fantasmales de Stands (spec stands-figuras.md G6-G7). Cada figura: grupo con origen en el suelo, mirando a +z.
const cyl = (a, b, h, s = 6) => new THREE.CylinderGeometry(a, b, h, s), ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const add = (g, geo, col, x = 0, y = 0, z = 0, out = true) => { const m = toonMesh(geo, col, out); m.position.set(x, y, z); g.add(m); return m; };

// Tusk según el Act (1-4): criatura pequeña -> humanoide alto con casco de remates.
function tusk(v, act = 1) {
  const g = new THREE.Group(), c = v.color, est = 0xffe070;
  if (act <= 2) { // criatura en gota con ojos grandes y antenas
    const s = act === 1 ? 0.6 : 0.85;
    add(g, ico(0.5 * s, 1), c, 0, 1.6, 0); add(g, cone(0.3 * s, 0.8 * s, 6), c, 0, 2.15, 0);
    for (const x of [-1, 1]) { add(g, ico(0.14 * s, 1), 0xffffff, x * 0.2 * s, 1.7, 0.4 * s, false); add(g, cone(0.04, 0.3, 4), c, x * 0.15, 2.5, 0, false); }
    add(g, cone(0.12 * s, 0.5 * s, 4), est, 0, 1.4, 0.45 * s, false).rotation.x = Math.PI / 2;
    if (act === 2) add(g, ico(0.1, 0), est, 0, 2.0, 0.3, false);
  } else {
    const h = act === 3 ? 1 : 2.4 / 1.7; // Act 3 ~1 u, Act 4 ~2.4 u
    add(g, cyl(0.35 * h, 0.25 * h, 0.9 * h, 6), c, 0, 0.9 * h + 0.5, 0); // torso
    add(g, ico(0.3 * h, 1), c, 0, 1.75 * h + 0.5, 0); // cabeza
    for (let i = 0; i < 3; i++) add(g, cone(0.08 * h, 0.35 * h, 4), est, (i - 1) * 0.15 * h, 2.1 * h + 0.5, 0, false); // remates del casco
    for (const x of [-1, 1]) { const b = add(g, cyl(0.1 * h, 0.08 * h, 0.8 * h, 5), c, x * 0.5 * h, 1.1 * h + 0.5, 0); if (act === 4 && x > 0) { b.position.y += 0.5 * h; b.rotation.z = -0.2; } else b.rotation.z = x * 0.3; }
    for (const x of [-1, 1]) add(g, cyl(0.12 * h, 0.1 * h, 0.7 * h, 5), c, x * 0.2 * h, 0.35 * h + 0.2, 0, false);
    for (let i = 0; i < 2; i++) add(g, cone(0.06 * h, 0.15 * h, 4), est, (i - 0.5) * 0.3 * h, 1.2 * h + 0.5, 0.33 * h, false).rotation.x = Math.PI / 2; // estrellas/pecho
    g.userData.uña = add(g, cyl(0.12 * h, 0.12 * h, 0.04, 8), 0xf0f0ff, 0.5 * h, (act === 4 ? 2.2 : 1.6) * h + 0.5, 0.1, false);
  }
  return g;
}
// Figura de cada Stand (grupo con origen en el suelo, mirando a +z). v = stand.visual
export const FIGURAS = {
  tusk: (v, act = 1) => tusk(v, act),
  ball_breaker: v => { const g = new THREE.Group(); add(g, box(1.6, 1.6, 0.8), v.color, 0, 2.2, 0); add(g, ico(0.4, 1), 0xe0e0e8, 0, 2.3, 0.5); add(g, box(0.9, 0.7, 0.7), v.color, 0, 3.4, 0); add(g, box(2.4, 0.4, 0.8), v.color, 0, 2.9, 0); return g; },
  scary_monsters: v => { const g = new THREE.Group(); add(g, box(1.2, 1.4, 2.4), v.color, 0, 2.2, 0); add(g, box(0.8, 0.8, 1.2), v.color, 0, 3.4, 1.4); add(g, cone(0.5, 2.6, 5), v.color, 0, 2.0, -2).rotation.x = -1.9; for (let i = 0; i < 4; i++) add(g, cone(0.15, 0.35, 4), 0xffffff, (i - 1.5) * 0.18, 3.0, 2.0).rotation.x = Math.PI; return g; },
  oh_lonesome_me: v => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) add(g, cyl(0.15, 0.15, 0.7, 5), v.color, Math.sin(i) * 0.6, 1 + i * 0.4, 0, false).rotation.z = i * 0.7; return g; },
  cream_starter: v => { const g = new THREE.Group(); add(g, cyl(0.3, 0.3, 1.2), v.color, 0, 1.6, 0); add(g, cone(0.3, 0.5, 6), v.aura, 0, 2.5, 0); for (let i = 0; i < 5; i++) add(g, ico(0.2), v.aura, (i - 2) * 0.35, 3.1 + (i % 2) * 0.3, 0.2, false); return g; },
  hey_ya: v => { const g = new THREE.Group(); add(g, ico(0.35, 1), v.color, 0, 2.6, 0); add(g, cyl(0.25, 0.3, 0.7), v.color, 0, 2.0, 0); for (const s of [-1, 1]) add(g, cyl(0.06, 0.06, 0.7, 4), v.color, s * 0.4, 2.9, 0).rotation.z = -s * 0.5; g.scale.setScalar(0.8); return g; },
  twentieth_century_boy: v => { const g = new THREE.Group(); add(g, box(1.4, 1.8, 0.9), v.color, 0, 2.4, 0); add(g, box(0.8, 0.8, 0.8), v.color, 0, 3.7, 0); add(g, box(0.5, 0.12, 0.1), v.aura, 0, 3.75, 0.45, false); return g; },
  d4c: v => { const g = new THREE.Group(); add(g, cyl(0.5, 0.35, 1.6), v.color, 0, 2.2, 0); add(g, ico(0.45, 1), v.color, 0, 3.3, 0); for (const s of [-1, 1]) add(g, cone(0.12, 1.2, 4), v.color, s * 0.2, 4.2, 0).rotation.z = -s * 0.25; for (let i = 0; i < 4; i++) add(g, box(0.2, 0.2, 0.05), 0xffffff, (i - 1.5) * 0.25, 2.3, 0.4, false).rotation.z = Math.PI / 4; return g; },
};

// Convierte una figura en fantasmal: materiales propios semitransparentes con brillo del color de aura.
export function fantasma(g, aura) {
  const mats = [];
  g.traverse(o => {
    if (!o.isMesh || !o.material) return;
    const m = o.material.clone(); m.transparent = true; m.depthWrite = false;
    const base = m.isMeshBasicMaterial ? 0.5 : 0.6;
    if (m.emissive) { m.emissive.setHex(aura); m.emissiveIntensity = 0.6; }
    m.opacity = base; o.material = m; mats.push([m, base]);
  });
  g.userData.mats = mats; return g;
}
export function setOpacidad(g, k) { for (const [m, b] of g.userData.mats || []) m.opacity = b * k; }
export function dispose(g) { g.traverse(c => { if (c.material?.dispose) c.material.dispose(); }); }
