import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Monumento de meta por etapa (docs/specs/meta-gigante.md §G12). Materiales con fog:false para verse desde todo el mapa.
const mat = c => new THREE.MeshBasicMaterial({ color: c, fog: false });
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cil = (r1, r2, h, x, y, z, s = 8) => new THREE.CylinderGeometry(r1, r2, h, s).translate(x, y, z);

function cartelTex(txt) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const g = c.getContext('2d'); g.fillStyle = '#c0182a'; g.fillRect(0, 0, 512, 96);
  g.fillStyle = '#fff'; g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 52);
  return new THREE.CanvasTexture(c);
}
function banderaTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 40;
  const g = c.getContext('2d');
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#fff' : '#c0182a'; g.fillRect(0, i * 6, 64, 6); }
  g.fillStyle = '#1e3a8a'; g.fillRect(0, 0, 26, 24);
  return new THREE.CanvasTexture(c);
}

const MONUMENTOS = {
  playa: (A, ancho) => { const h = 70, w = ancho / 2 + 14; for (const s of [-1, 1]) A.push([box(8, h, 8, s * w, h / 2, 0), 0xe8e0d0]); A.push([box(2 * w + 8, 12, 8, 0, h, 0), 0xc0182a], [box(2 * w, 3, 9, 0, h - 8, 0), 0x1e3a8a]); return { y: h + 6, ancho: w, cartel: true }; },
  desierto: (A, ancho) => { const w = ancho / 2 + 20; A.push([box(16, 60, 16, -w, 30, 0), 0xb4623a], [box(16, 75, 16, w, 37, 0), 0xa9552f], [box(2 * w + 16, 16, 18, 0, 66, 0), 0xc4724a], [cil(0.8, 0.8, 70, 0, 100, 0, 6), 0xffffff]); return { y: 74, ancho: w, mastil: 135 }; },
  montana: (A) => { A.push([cil(6, 11, 90, 0, 45, 0), 0x6b4a2a], [box(30, 4, 30, 0, 92, 0), 0x8a6a3a], [cil(2, 2, 14, 0, 101, 0, 6), 0xffe080]); return { y: 100, ancho: 12, mastil: 120 }; },
  llanura: (A) => { A.push([cil(10, 12, 80, 0, 40, 0, 10), 0xd8c8a0], [cil(1, 12, 10, 0, 84, 0, 10), 0xb04a2a], [box(70, 3, 3, 0, 88, 0), 0xf0f0f0], [box(3, 70, 3, 0, 88, 0), 0xf0f0f0]); return { y: 100, ancho: 14, mastil: 110 }; },
  ciudad: (A, ancho) => { const w = ancho / 2 + 22, h = 100; for (const s of [-1, 1]) A.push([box(14, h, 14, s * w, h / 2, 0), 0xe6e2d6], [cil(9, 9, 6, s * w, h + 3, 0, 8), 0xd0cbb8]); A.push([box(2 * w + 14, 22, 14, 0, h + 11, 0), 0xe6e2d6], [box(2 * w + 20, 4, 18, 0, h + 24, 0), 0xc9a43a]); return { y: h + 28, ancho: w, mastil: h + 70 }; },
};

export function buildMeta(stage, meta, tangente, ancho = 14) {
  const root = new THREE.Group(), A = [];
  const info = (MONUMENTOS[stage.decor] || MONUMENTOS.playa)(A, ancho);
  const porColor = new Map();
  for (const [g, c] of A) { const gg = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(gg.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') gg.deleteAttribute(k); (porColor.get(c) || porColor.set(c, []).get(c)).push(gg); }
  for (const [c, gs] of porColor) root.add(new THREE.Mesh(mergeGeometries(gs), mat(c)));
  if (info.cartel) { const t = new THREE.Mesh(new THREE.PlaneGeometry(info.ancho * 1.6, 8), new THREE.MeshBasicMaterial({ map: cartelTex('STEEL BALL RUN'), fog: false })); t.position.set(0, info.y - 12, 4.6); root.add(t); }
  // Banderas ondeantes
  const tex = banderaTex(), banderas = [];
  const n = 6, y0 = info.mastil ? info.mastil : info.y + 6;
  for (let i = 0; i < n; i++) {
    const x = info.mastil ? (i === 0 ? 0 : (i % 2 ? 1 : -1) * (info.ancho * (i + 1) / n)) : (i / (n - 1) - 0.5) * info.ancho * 2;
    const y = info.mastil && i ? info.y + 6 : y0;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(i === 0 && info.mastil ? 20 : 10, i === 0 && info.mastil ? 12 : 6), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false }));
    p.position.set(x + 5, y - 3, 0); p.userData.ph = i; root.add(p); banderas.push(p);
  }
  // Baliza de luz
  const col = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 200, 10, 1, true), new THREE.MeshBasicMaterial({ color: stage.cielo ?? 0xffffff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  col.position.y = 100; root.add(col);
  root.position.set(meta.x, 0, meta.z); root.rotation.y = Math.atan2(tangente.x, tangente.z);
  root.userData.update = t => banderas.forEach(b => { b.rotation.y = Math.sin(t * 3 + b.userData.ph) * 0.25; b.scale.x = 1 + Math.sin(t * 5 + b.userData.ph) * 0.06; });
  return root;
}
