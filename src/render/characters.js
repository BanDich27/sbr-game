import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { toonMesh, toonMat } from './toon.js';
import { marcha, fasePatas, frecuencia, BOB } from './anim.js';
import { jineteBloque, PIERNA, coloresImpostor, fusionar } from './bloque.js';
import { caballoBloque, animarCaballoBloque } from './caballoBloque.js';
import { caballoGLB, animarCaballoGLB, jineteGLB, zancada, girar, POSES, raptorGLB, anclar, conLOD, ESC_JINETE, CADERA, ESC_CABALLO } from './modelos.js';

const M = (geo, color, x = 0, y = 0, z = 0, outline = true) => { const m = toonMesh(geo, color, outline); m.position.set(x, y, z); return m; };
const cyl = (r1, r2, h, s = 6) => new THREE.CylinderGeometry(r1, r2, h, s);
const ico = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
const A = (g, m) => (g.add(m), m);
const cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s);

function dorsalTex(txt) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#111'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 34);
  return new THREE.CanvasTexture(c);
}
function flagTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 48;
  const g = c.getContext('2d');
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#fff' : '#c0182a'; g.fillRect(0, i * 7, 64, 7); }
  g.fillStyle = '#1e3a8a'; g.fillRect(0, 0, 28, 28);
  g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(4 + (i % 3) * 8, 4 + Math.floor(i / 3) * 10, 3, 3);
  return new THREE.CanvasTexture(c);
}
const CARAS = {
  johnny: { ojos: 'redondo', cejas: 'arqueada', labios: '#c05a5a' },
  gyro: { ojos: 'fino', cejas: 'arqueada', labios: null, marcas: ['dientes_go'] },
  diego: { ojos: 'frio', cejas: 'fruncida', labios: '#5a1a2a', marcas: ['pintura_labios'] },
  valentine: { ojos: 'frio', cejas: 'recta', labios: '#5a1a2a', marcas: ['pintura_labios'] },
  mountain_tim: { ojos: 'fino', cejas: 'recta', labios: null, marcas: ['bigote'] },
  wekapipo: { ojos: 'frio', cejas: 'fruncida', labios: null, marcas: ['bigote'] },
  norisuke: { ojos: 'cerrado', cejas: 'recta', labios: null, marcas: ['barba'] },
};
const CARA_DEF = { ojos: 'fino', cejas: 'recta', labios: '#b05a5a', marcas: [] };
const _caras = {};
function caraTex(d) {
  if (_caras[d.id]) return _caras[d.id];
  const cr = { ...CARA_DEF, ...(d.look.cara || CARAS[d.id] || {}) };
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 128, 128);
  g.strokeStyle = '#1a1010'; g.fillStyle = '#1a1010'; g.lineWidth = 5; g.lineCap = 'round';
  for (const sx of [34, 94]) { // ojos almendrados con pestañas y línea bajo el ojo
    g.beginPath();
    if (cr.ojos === 'cerrado') { g.moveTo(sx - 14, 56); g.lineTo(sx + 14, 56); }
    else if (cr.ojos === 'redondo') g.arc(sx, 56, 9, 0, 6.3);
    else { g.moveTo(sx - 16, 58); g.quadraticCurveTo(sx, cr.ojos === 'frio' ? 44 : 40, sx + 16, 58); g.quadraticCurveTo(sx, 66, sx - 16, 58); }
    g.stroke(); g.fill();
    g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx - 14, 72); g.lineTo(sx + 14, 72); g.stroke(); g.lineWidth = 5;
    g.beginPath();
    const dir = sx < 64 ? 1 : -1;
    if (cr.cejas === 'fruncida') { g.moveTo(sx - 18 * dir, 32); g.lineTo(sx + 18 * dir, 42); }
    else if (cr.cejas === 'arqueada') { g.moveTo(sx - 18, 38); g.quadraticCurveTo(sx, 24, sx + 18, 38); }
    else { g.moveTo(sx - 18, 36); g.lineTo(sx + 18, 36); }
    g.stroke();
  }
  if (cr.labios) { g.fillStyle = cr.labios; g.fillRect(48, 94, 32, 8); }
  for (const m of cr.marcas || []) {
    if (m === 'dientes_go') { g.fillStyle = '#d4af37'; g.fillRect(40, 92, 48, 14); g.fillStyle = '#1a1010'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText('GO!GO!ZE-ZE', 64, 102); }
    if (m === 'bigote') { g.fillStyle = '#1a1010'; g.fillRect(40, 84, 48, 7); }
    if (m === 'barba') { g.fillStyle = '#f0f0f0'; g.fillRect(36, 100, 56, 24); }
    if (m === 'cicatriz') { g.beginPath(); g.moveTo(90, 30); g.lineTo(100, 70); g.stroke(); }
  }
  return (_caras[d.id] = new THREE.CanvasTexture(c));
}
const _texCache = new Map(); // texturas de texto cacheadas por clave (se reutilizan entre corredores)
function textoTex(...a) { const k = a.join('|'); if (!_texCache.has(k)) _texCache.set(k, Object.assign(crearTextoTex(...a), { userData: { cacheada: true } })); return _texCache.get(k); }
function crearTextoTex(txt, fondo, color, w = 128, h = 32) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = fondo; g.fillRect(0, 0, w, h);
  g.fillStyle = color; g.font = 'bold ' + Math.round(h * 0.7) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 1);
  return new THREE.CanvasTexture(c);
}
function star(r, color) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * rr, Math.cos(a) * rr); }
  return M(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }), color, 0, 0, 0, false);
}

// Sombreros (relativos a la cabeza, centro en 0,0,0, radio ~0.38)
const SOMBREROS = {
  gorro_estrellas: (d, g, alto) => { // gorro de punto redondo con borde, pompón, estrellas y lazo en la frente
    g.add(M(ico(0.42, 1), d.look.ropa, 0, 0.08, 0), M(cyl(0.43, 0.43, 0.14, 10), 0xe8e8f0, 0, -0.1, 0), M(ico(0.12, 1), 0xf2d43a, 0, 0.55, 0));
    [[-0.28, 0.3, 0.28], [0, 0.4, 0.3], [0.28, 0.3, 0.28], [-0.15, 0.15, 0.4], [0.15, 0.15, 0.4]].slice(0, alto ? 5 : 3).forEach(([x, y, z]) => { const s = star(0.09, 0xf2d43a); s.position.set(x, y, z); s.rotation.x = -0.4; g.add(s); });
    g.add(M(new THREE.BoxGeometry(0.8, 0.07, 0.06), 0xc0182a, 0, -0.02, 0.36, false), M(cone(0.08, 0.16, 4), 0xc0182a, 0.2, -0.02, 0.4, false));
    [-1, 1].forEach(sd => g.add(M(cone(0.1, 0.45, 4), d.look.pelo, sd * 0.36, -0.25, 0.05))); // mechones rubios
  },
  gyro: (d, g, alto) => { // sombrero de ala ancha con rejilla y banda GO!GO!
    g.add(M(cyl(0.3, 0.3, 0.25), d.look.ropa, 0, 0.35, 0), M(cyl(0.7, 0.7, 0.06, 10), d.look.ropa, 0, 0.25, 0), M(cyl(0.72, 0.72, 0.03, 10), d.look.acento, 0, 0.22, 0, false));
    for (const a of [0, Math.PI / 2]) { const b = M(new THREE.BoxGeometry(0.62, 0.04, 0.04), d.look.acento, 0, 0.49, 0, false); b.rotation.y = a; g.add(b); }
    if (alto) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.1, 12, 1, true), new THREE.MeshBasicMaterial({ map: textoTex('GO!GO!', '#d4af37', '#1a3a1a', 256, 32) })); t.position.y = 0.3; g.add(t); }
    g.add(M(ico(0.34, 1), d.look.pelo, 0, -0.12, -0.12));
  },
  casco_jockey: (d, g, alto) => { // casco rojo con visera, "D" blanca en la frente y pelo rubio liso por debajo
    g.add(M(ico(0.42, 1), d.look.acento, 0, 0.1, 0), M(new THREE.BoxGeometry(0.6, 0.05, 0.3), d.look.acento, 0, -0.02, 0.4, false));
    [-1, 1].forEach(sd => g.add(M(cyl(0.07, 0.05, 0.5, 5), d.look.pelo, sd * 0.36, -0.28, -0.05, false)));
    if (alto) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: textoTex('D', '#c0182a', '#fff', 64, 64) })); t.position.set(0, 0.2, 0.42); t.rotation.x = -0.3; g.add(t); }
  },
  vaquero: (d, g) => { g.add(M(cyl(0.26, 0.3, 0.3), d.look.ropa, 0, 0.4, 0), M(cyl(0.65, 0.65, 0.05, 10), d.look.ropa, 0, 0.26, 0)); },
  vaquero_ancho: (d, g) => { g.add(M(cyl(0.3, 0.34, 0.34), d.look.ropa, 0, 0.42, 0), M(cyl(1.0, 1.0, 0.05, 12), d.look.acento, 0, 0.26, 0), M(cyl(0.34, 0.34, 0.06, 8), 0xf0e0a0, 0, 0.3, 0)); },
  pluma: (d, g) => { g.add(M(cyl(0.4, 0.4, 0.1, 8), d.look.acento, 0, 0.18, 0), M(cone(0.07, 0.6, 4), 0xf0e0c0, 0.25, 0.5, 0), M(cone(0.07, 0.5, 4), 0xc0182a, 0.35, 0.45, 0.05)); },
  casco_plumas: (d, g) => { g.add(M(new THREE.SphereGeometry(0.45, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), 0xf4f4f8, 0, 0.1, -0.04), M(new THREE.BoxGeometry(0.5, 0.25, 0.08), 0xf4f4f8, 0, 0.0, -0.38, false)); // casquete que deja la cara a la vista
 for (let i = 0; i < 5; i++) { const f = M(cone(0.09, 0.6 - Math.abs(i - 2) * 0.08, 4), d.look.ropa, 0, 0.55, (i - 2) * 0.14); f.rotation.x = (i - 2) * 0.2; g.add(f); } },
  bombin: (d, g) => { g.add(M(ico(0.38, 1), 0x222222, 0, 0.3, 0), M(cyl(0.5, 0.5, 0.04, 10), 0x222222, 0, 0.2, 0)); },
  cresta: (d, g) => { for (let i = 0; i < 6; i++) { const c = M(cone(0.1, 0.7 - Math.abs(i - 2.5) * 0.08, 4), d.look.pelo, 0, 0.5 - Math.abs(i - 2.5) * 0.05, (i - 2.5) * 0.15); c.rotation.x = (i - 2.5) * 0.18; g.add(c); } },
  kasa: (d, g) => { g.add(M(cone(0.8, 0.45, 10), 0xd8c070, 0, 0.45, 0), M(cyl(0.3, 0.3, 0.06, 8), 0xf0f0f0, 0, 0.18, 0), M(ico(0.3, 1), d.look.pelo, 0, -0.15, -0.1)); },
  rizos_valentine: (d, g) => { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (Math.cos(a) > 0.3) continue; g.add(M(ico(0.2, 1), d.look.pelo, Math.sin(a) * 0.5, -0.15 - (i % 3) * 0.12, Math.cos(a) * 0.45 - 0.05)); } for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; if (Math.cos(a) > 0.5) continue; g.add(M(ico(0.17, 1), d.look.pelo, Math.sin(a) * 0.42, 0.1 + (i % 2) * 0.1, Math.cos(a) * 0.42)); } [-1, 1].forEach(sd => g.add(M(ico(0.16, 1), d.look.pelo, sd * 0.3, 0.32, 0.28))); g.add(M(ico(0.36, 1), d.look.pelo, 0, 0.25, 0)); },
};
// Accesorios (reciben el grupo del jinete; torso en y~0, cabeza en y~0.9)
const PIEZAS = {
  estrellas_gorro: (d, g, alto) => { if (!alto) return; [[-0.2, 0.2], [0.2, 0.05], [-0.1, -0.15]].forEach(([x, y]) => { const e = star(0.08, 0xf2d43a); e.position.set(x, y, 0.37); g.add(e); }); },
  esferas_cinturon: (d, g) => { g.add(M(cyl(0.3, 0.3, 0.08, 8), 0x5a3a1a, 0, -0.4, 0, false)); [-0.25, 0.25].forEach(x => g.add(M(ico(0.12, 1), 0xc0c8d0, x, -0.3, 0.32))); if (d.id === 'gyro') [-1, -2, -3, -4].forEach(i => g.add(M(ico(0.1, 1), d.look.pelo, 0, 0.5 + i * 0.28, -0.4 - i * 0.04))); }, // + coleta trenzada de Gyro
  esferas_acero: (d, g) => PIEZAS.esferas_cinturon(d, g),
  dientes_oro: (d, g) => { g.add(M(new THREE.BoxGeometry(0.2, 0.06, 0.05), 0xd4af37, 0, 0.8, 0.36, false)); },
  latigo: (d, g) => { g.add(M(cyl(0.02, 0.02, 1.1), 0x6a3a1a, 0.55, -0.1, 0.4, false)); },
  botas_altas: (d, g) => { [-0.2, 0.2].forEach(x => g.add(M(cyl(0.16, 0.18, 0.5), 0x111111, x, -0.95, 0.1))); },
  lazo: (d, g) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 6, 12), toonMat(0xd8c090)); t.position.set(-0.45, 0.35, 0); t.rotation.y = Math.PI / 2; g.add(t); },
  chaleco_flecos: (d, g) => { g.add(M(new THREE.BoxGeometry(0.78, 0.55, 0.62), 0x6a4020, 0, 0.1, 0, false)); for (let i = 0; i < 5; i++) { const f = M(cone(0.04, 0.2, 4), 0xe0c080, (i - 2) * 0.17, -0.25, 0.32, false); f.rotation.x = Math.PI; g.add(f); } },
  traje_magent: (d, g) => { g.add(M(new THREE.BoxGeometry(0.8, 0.6, 0.62), 0x6a2a8a, 0, 0.1, 0, false), M(new THREE.BoxGeometry(0.16, 0.5, 0.04), 0xf0f0f0, 0, 0.1, 0.33, false)); },
  chaleco_pocoloco: (d, g) => { g.add(M(new THREE.BoxGeometry(0.8, 0.55, 0.64), 0xf08a20, 0, 0.1, 0, false), M(new THREE.BoxGeometry(0.2, 0.5, 0.04), 0xf3d0a0, 0, 0.12, 0.33, false)); },
  haori: (d, g) => { g.add(M(new THREE.BoxGeometry(0.84, 0.7, 0.66), 0x204070, 0, 0.05, 0, false), M(new THREE.BoxGeometry(0.88, 0.1, 0.68), 0xd0d0d0, 0, -0.2, 0, false)); [-1, 1].forEach(s => g.add(M(new THREE.BoxGeometry(0.1, 0.3, 0.1), 0xf0f0f0, s * 0.3, 0.35, 0.3, false))); },
  panuelo: (d, g) => { const m = M(cone(0.2, 0.3, 4), 0xc0182a, 0, 0.45, 0.3, false); m.rotation.x = Math.PI; g.add(m); },
  peto_sandman: (d, g) => { g.add(M(new THREE.BoxGeometry(0.62, 0.5, 0.6), 0x8a5a2a, 0, 0.15, 0, false)); [-1, 0, 1].forEach(i => g.add(M(cone(0.04, 0.3, 4), 0xf0e0c0, i * 0.18, 0.78, 0.4, false))); },
  cruces_rosas: (d, g) => { [[-0.15, 0.2], [0.15, 0.2], [0, -0.05]].forEach(([x, y]) => { g.add(M(new THREE.BoxGeometry(0.16, 0.04, 0.03), 0xffffff, x, y, 0.33, false), M(new THREE.BoxGeometry(0.04, 0.16, 0.03), 0xffffff, x, y, 0.33, false)); }); },
  galones: (d, g) => { [-1, 1].forEach(sd => { for (let i = 0; i < 2; i++) g.add(M(new THREE.BoxGeometry(0.22, 0.03, 0.12), 0xd4af37, sd * 0.5, 0.36 - i * 0.07, 0.02, false)); }); g.add(M(new THREE.BoxGeometry(0.1, 0.5, 0.04), 0xd4af37, 0, 0.1, 0.32, false)); },
  pelo_largo: (d, g) => { g.add(M(cyl(0.3, 0.2, 0.9), d.look.pelo, 0, 0.5, -0.3)); },
  collar: (d, g) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 6, 12), new THREE.MeshToonMaterial({ color: d.look.acento })); t.position.y = 0.5; t.rotation.x = Math.PI / 2; g.add(t); },
  spray: (d, g) => { g.add(M(cyl(0.07, 0.07, 0.3), 0xffffff, 0.45, -0.1, 0.35)); },
  bigote: (d, g) => { g.add(M(new THREE.BoxGeometry(0.34, 0.06, 0.05), 0x111111, 0, 0.75, 0.38, false)); },
  gafas_sol: (d, g) => { g.add(M(new THREE.BoxGeometry(0.5, 0.1, 0.05), d.look.acento, 0, 0.95, 0.38, false)); },
  sonrisa: (d, g) => { A(g, M(new THREE.TorusGeometry(0.16, 0.04, 4, 8, Math.PI), 0xffffff, 0, 0.78, 0.38, false)).rotation.z = Math.PI; },
  barba: (d, g) => { g.add(M(cone(0.2, 0.4, 5), 0xf0f0f0, 0, 0.55, 0.3)); },
  chorrera: (d, g) => { for (let i = 0; i < 3; i++) g.add(M(cone(0.18 - i * 0.02, 0.16, 6), 0xffffff, 0, 0.5 - i * 0.14, 0.3)); },
  hombreras: (d, g) => { [-1, 1].forEach(s => { g.add(M(new THREE.BoxGeometry(0.4, 0.12, 0.5), d.look.acento, s * 0.55, 0.38, 0)); for (let i = 0; i < 3; i++) g.add(M(ico(0.05, 0), 0xd4af37, s * 0.7, 0.28, (i - 1) * 0.18, false)); }); },
  bandera_capa: (d, g) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshBasicMaterial({ map: flagTex(), side: THREE.DoubleSide })); m.position.set(0, 0.1, -0.38); g.add(m); },
};

// Geometría del caballo: compartida a nivel de módulo (se crea una vez); solo cambia el material por corredor.
const HG = {};
function horseGeo() {
  return HG.ok ? HG : Object.assign(HG, {
    ok: true,
    barril: new THREE.BoxGeometry(0.9, 0.95, 1.5), pecho: ico(0.55, 1), grupa: ico(0.52, 1),
    cuello: new THREE.BoxGeometry(0.4, 0.9, 0.4).translate(0, 0.45, 0),
    craneo: new THREE.BoxGeometry(0.32, 0.7, 0.36).translate(0, 0.3, 0),
    hocico: new THREE.BoxGeometry(0.22, 0.3, 0.26).translate(0, 0.78, 0),
    oreja: cone(0.07, 0.22, 4).rotateX(-Math.PI / 2),
    crin: new THREE.BoxGeometry(0.1, 0.24, 0.2).translate(0, 0.1, 0),
    cola: new THREE.BoxGeometry(0.16, 0.5, 0.16).translate(0, -0.25, 0),
    muslo: cyl(0.13, 0.1, 0.55).translate(0, -0.275, 0),
    cana: cyl(0.09, 0.07, 0.5).translate(0, -0.25, 0),
    casco: cyl(0.1, 0.11, 0.12).translate(0, -0.5, 0),
    lucero: new THREE.BoxGeometry(0.1, 0.3, 0.02), mancha: ico(0.14, 0).scale(1, 1, 1.2),
    calcetin: cyl(0.1, 0.095, 0.22), trenza: ico(0.11, 0).translate(0, 0.08, 0),
  });
}
const piv = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
function horse(d) {
  const G = horseGeo(), h = new THREE.Group(), cb = d.caballo, c = cb.color, cr = cb.crin;
  const cuerpo = new THREE.Group(); h.add(cuerpo);
  cuerpo.add(M(G.barril, c, 0, 1.55, 0), M(G.pecho, c, 0, 1.55, 0.7), M(G.grupa, c, 0, 1.6, -0.7));
  const cuello = piv(0, 1.75, 0.95); cuello.rotation.x = 0.6; cuerpo.add(cuello);
  cuello.add(M(G.cuello, c));
  if (cb.fino) cuello.scale.x = 0.75;
  const cabeza = piv(0, 0.9, 0); cabeza.rotation.x = 0.9; cuello.add(cabeza);
  cabeza.add(M(G.craneo, c), M(G.hocico, c, 0, 0, 0, false));
  if (cb.lucero) cabeza.add(M(G.lucero, 0xffffff, 0, 0.42, 0.185, false));
  if (cb.patron) { // manchas (appaloosa: grupa moteada; pío: parches blancos en el flanco). Se fusionan en 1 malla
    const ap = cb.patron === 'appaloosa', col = ap ? 0x3a2414 : 0xffffff, zs = ap ? [-1.05, -0.8, -0.55, -0.3] : [-0.5, 0.1];
    zs.forEach((z, i) => [-1, 1].forEach(sd => cuerpo.add(M(G.mancha, col, sd * (ap ? 0.4 : 0.44), 1.65 + (i % 2) * 0.12 - (ap ? 0.02 : 0), z, false))));
    if (ap) { const m = M(G.mancha, 0xf4ece0, 0, 2.08, -0.75, false); m.scale.set(5, 0.6, 3.5); cuerpo.add(m); }
  }
  [-1, 1].forEach(sd => { const o = M(G.oreja, c, sd * 0.1, 0.02, -0.2, false); cabeza.add(o); });
  const crin = [0, 1, 2, 3].map(i => { const p = piv(0, 0.12 + i * 0.2, -0.22); const m = M(cb.crinEstilo === 'trenzada' ? G.trenza : G.crin, cr, 0, 0, 0, false); if (cb.crinEstilo === 'larga') m.scale.set(1, 1.7, 1.5); p.add(m); cuello.add(p); return p; });
  const cola = []; let padre = cuerpo;
  for (let i = 0; i < 3; i++) { const p = piv(0, i ? -0.5 : 1.7, i ? 0 : -1.15); p.rotation.x = i ? 0.2 : 0.6; p.add(M(G.cola, cr, 0, 0, 0, false)); padre.add(p); padre = p; cola.push(p); }
  const patas = [[-0.3, 0.65], [0.3, 0.65], [-0.3, -0.65], [0.3, -0.65]].map(([x, z]) => {
    const muslo = piv(x, 1.1, z); muslo.add(M(G.muslo, c));
    const cn = piv(0, -0.55, 0); cn.add(M(G.cana, c, 0, 0, 0, false), M(G.casco, 0x1a1a1a, 0, 0, 0, false));
    if (cb.calcetines && z > 0) cn.add(M(G.calcetin, 0xffffff, 0, -0.34, 0, false)); muslo.add(cn);
    cuerpo.add(muslo); return { muslo, cana: cn };
  });
  h.userData.legs = patas.map(p => p.muslo);
  h.userData.rig = { cuerpo, cuello, cabeza, crin, cola, patas };
  return h;
}

// Fusiona las mallas estáticas por material (menos draw calls). Las patas animadas se dejan aparte.
function mergeStatic(root, keep) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const porMat = new Map(), quitar = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    for (let a = o; a && a !== root.parent; a = a.parent) if (keep.has(a)) return;
    if (Array.isArray(o.material)) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!porMat.has(o.material)) porMat.set(o.material, []);
    porMat.get(o.material).push(g); quitar.push(o);
  });
  quitar.forEach(o => o.parent && o.parent.remove(o));
  for (const [mat, gs] of porMat) { const mg = mergeGeometries(gs); if (mg) root.add(new THREE.Mesh(mg, mat)); }
}

// Diego-raptor (G8): humanoide con hocico, dientes, cola rígida y garras; casco con "D" encogido. Origen = el del jinete.
function dino(d) {
  const g = new THREE.Group(), v = 0x3fa04a;
  g.add(M(cyl(0.42, 0.3, 0.9), v, 0, 0, 0.1), M(new THREE.BoxGeometry(0.4, 0.4, 0.9), v, 0, 0.95, 0.35), M(new THREE.BoxGeometry(0.3, 0.2, 0.5), v, 0, 0.9, 0.95));
  A(g, M(cone(0.3, 1.8, 5), v, 0, -0.1, -0.95)).rotation.x = -1.75;
  for (let i = 0; i < 4; i++) A(g, M(cone(0.04, 0.12, 4), 0xffffff, (i - 1.5) * 0.07, 0.78, 1.0, false)).rotation.x = Math.PI;
  for (const s of [-1, 1]) { A(g, M(cone(0.06, 0.25, 4), 0xf0f0e0, s * 0.45, -0.2, 0.75, false)).rotation.x = Math.PI / 2; g.add(M(cyl(0.1, 0.08, 0.7), v, s * 0.4, -0.7, 0.1, false)); A(g, M(ico(0.35, 1), d.look.acento, 0, 1.3, 0.3)).scale.setScalar(0.55); }
  mergeStatic(g, new Set()); g.visible = false; return g;
}

// Piezas que van en la cara (se cuelgan del hueso de la cabeza en el modelo GLB).
const PIEZAS_CARA = new Set(['dientes_oro', 'bigote', 'gafas_sol', 'sonrisa', 'barba', 'pelo_largo']);
// O2: versiones de algunas piezas para el modelo GLB (cabeza centrada en y=0.98 del grupo `cara`, radio ~0.32).
const PIEZAS_GLB = {
  pelo_largo: (d, g) => { // melena de Sandman cayendo por la espalda (antes un cilindro que parecía una mochila)
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.09, m = M(new THREE.BoxGeometry(0.1, 0.95 - Math.abs(i - 3) * 0.08, 0.07), d.look.pelo, x, 0.62, -0.3 - Math.abs(i - 3) * 0.01, false); m.rotation.x = 0.18; m.rotation.z = x * 0.6; g.add(m); }
    g.add(M(ico(0.3, 1), d.look.pelo, 0, 1.0, -0.12, false));
  },
  dientes_oro: (d, g, alto) => { // dientes GO!GO! de Gyro: rejilla dorada con letras en la boca
    g.add(M(new THREE.BoxGeometry(0.2, 0.06, 0.04), 0xd4af37, 0, 0.77, 0.3, false));
    if (alto) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.06), new THREE.MeshBasicMaterial({ map: textoTex('GO!GO!', '#d4af37', '#1a1010', 128, 40) })); t.position.set(0, 0.77, 0.325); g.add(t); }
  },
  peto_sandman: (d, g) => { g.add(M(new THREE.BoxGeometry(0.5, 0.42, 0.05), 0x8a5a2a, 0, 0.12, 0.3, false)); [-1, 0, 1].forEach(i => g.add(M(cone(0.04, 0.22, 4), 0xf0e0c0, i * 0.15, -0.16, 0.32, false))); },
  // Ropa sobre el traje GLB (que ya lleva el color `ropa`): paneles finos pegados al pecho en vez de cajas.
  chaleco_flecos: (d, g) => { // Mountain Tim: chaleco de cuero abierto con flecos
    const c = 0x5a3418, f = 0xe0c080;
    [-1, 1].forEach(sd => { A(g, M(new THREE.BoxGeometry(0.2, 0.56, 0.04), c, sd * 0.21, 0.06, 0.29, false)).rotation.y = sd * 0.3; A(g, M(new THREE.BoxGeometry(0.04, 0.5, 0.42), c, sd * 0.39, 0.06, -0.02, false));
      for (let i = 0; i < 3; i++) A(g, M(cone(0.03, 0.18, 3), f, sd * (0.13 + i * 0.07), -0.3, 0.3 - i * 0.02, false)).rotation.x = Math.PI; });
    g.add(M(new THREE.BoxGeometry(0.74, 0.56, 0.04), c, 0, 0.06, -0.3, false));
    for (let i = 0; i < 6; i++) A(g, M(cone(0.03, 0.18, 3), f, (i - 2.5) * 0.12, -0.3, -0.31, false)).rotation.x = Math.PI;
  },
  chaleco_pocoloco: (d, g) => { // Pocoloco: chaleco abierto más oscuro con botones dorados
    [-1, 1].forEach(sd => { A(g, M(new THREE.BoxGeometry(0.2, 0.52, 0.04), 0xb05a10, sd * 0.2, 0.06, 0.3, false)).rotation.y = sd * 0.3; for (let i = 0; i < 3; i++) g.add(M(ico(0.03, 0), 0xf2d43a, sd * 0.12, 0.2 - i * 0.14, 0.33, false)); });
    g.add(M(new THREE.BoxGeometry(0.7, 0.52, 0.04), 0xb05a10, 0, 0.06, -0.3, false), M(new THREE.BoxGeometry(0.66, 0.07, 0.6), 0x5a3418, 0, -0.26, 0, false));
  },
  traje_magent: (d, g) => { // Magent: solapas oscuras y pañuelo de bolsillo turquesa
    [-1, 1].forEach(sd => A(g, M(new THREE.BoxGeometry(0.09, 0.42, 0.04), 0x3a1050, sd * 0.11, 0.18, 0.31, false)).rotation.z = -sd * 0.35);
    g.add(M(new THREE.BoxGeometry(0.1, 0.06, 0.03), d.look.acento, 0.24, 0.24, 0.32, false));
  },
  haori: (d, g) => { // Norisuke: cuello blanco cruzado (eri), faja gris y blasón blanco a la espalda
    [-1, 1].forEach(sd => A(g, M(new THREE.BoxGeometry(0.08, 0.6, 0.04), 0xf0f0f0, sd * 0.08, 0.12, 0.31, false)).rotation.z = sd * 0.32);
    g.add(M(new THREE.BoxGeometry(0.72, 0.1, 0.64), d.look.acento, 0, -0.26, 0, false));
    A(g, M(cyl(0.1, 0.1, 0.03, 10), 0xf0f0f0, 0, 0.2, -0.32, false)).rotation.x = Math.PI / 2;
  },
  hombreras: (d, g) => { [-1, 1].forEach(s => { g.add(M(new THREE.BoxGeometry(0.3, 0.1, 0.42), d.look.acento, s * 0.42, 0.4, 0, false)); for (let i = 0; i < 3; i++) g.add(M(ico(0.045, 0), 0xd4af37, s * 0.52, 0.32, (i - 1) * 0.14, false)); }); },
};
// Directiva 2026-11-29: caballo y jinete CC0 (.glb) recoloreados + accesorios propios. Respaldo: procedural.
function buildRacerGLB(d, alto) {
  const J = jineteGLB(d, !!d.caballo); if (!J) return null;
  const hz = d.caballo ? caballoGLB(d.caballo) : null; if (d.caballo && !hz) return null;
  if (!alto) { conLOD(J.modelo, 1.86); if (hz) conLOD(hz.children[0], 5.7, 60); } // O9: rivales con malla reducida a 14-60 u
  const g = new THREE.Group(), parts = { glb: true }, s = ESC_JINETE;
  const rider = new THREE.Group(); parts.rider = rider;
  // Origen del grupo `rider` = centro del torso procedural; las caderas quedan 0.4 por debajo.
  const riderY = d.caballo ? 1.62 + 0.4 : 0.4 + CADERA * s; parts.riderY = riderY; rider.position.y = riderY;
  if (hz) { parts.horse = hz; g.add(hz); }
  J.modelo.scale.setScalar(s); J.modelo.position.y = -0.4 - CADERA * s; J.modelo.position.z = d.caballo ? -0.1 : 0; rider.add(J.modelo);
  const hat = new THREE.Group(); SOMBREROS[d.look.sombrero]?.(d, hat, alto); hat.scale.setScalar(0.85); J.cabeza.add(hat);
  const cara = new THREE.Group(); cara.position.y = -0.98; J.cabeza.add(cara); parts.head = J.cabeza;
  const acc = new THREE.Group(); acc.scale.set(0.5 * s, 0.57 * s, 0.5 * s); acc.position.y = J.modelo.position.y + (CADERA + 0.4 * 0.57) * s;
  d.look.accesorios.forEach(a => (PIEZAS_GLB[a] || PIEZAS[a])?.(d, PIEZAS_CARA.has(a) ? cara : acc, alto));
  const dors = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ map: dorsalTex(d.dorsal) }));
  dors.position.set(0, 0.1, -0.42); dors.rotation.y = Math.PI; acc.add(dors);
  // O2: sombrero, cara y piezas de cuerpo se fusionan por material y se cuelgan de sus huesos (Head / Chest):
  // siguen la inclinación y la animación del torso.
  mergeStatic(hat, new Set()); mergeStatic(cara, new Set()); mergeStatic(acc, new Set());
  rider.add(acc);
  if (J.huesos.Chest) anclar(J.huesos.Chest, rider).add(acc);
  if (d.caballo) { // riendas de las manos a la boca del caballo
    const off = new THREE.Vector3(0, J.modelo.position.y, J.modelo.position.z);
    const mano = J.manos.map(v => v.clone().multiplyScalar(s).add(off));
    const boca = [-1, 1].map(sd => new THREE.Vector3(sd * 0.1, 3.55 * ESC_CABALLO - riderY, 3.25 * ESC_CABALLO));
    const lg = new THREE.BufferGeometry().setFromPoints([mano[1], boca[0], mano[0], boca[1]]);
    rider.add(new THREE.LineSegments(lg, RIENDAS));
    parts.riendas = { lg, manos: [J.huesos.HandR, J.huesos.HandL], boca };
  }
  g.add(rider); g.userData.parts = parts;
  parts.legs = d.caballo ? null : J.piernas; parts.rig = J.rig;
  mergeStatic(rider, new Set([J.modelo]));
  if (d.stand === 'scary_monsters') { parts.humano = rider.children.slice(); parts.dino = raptorGLB(!!d.caballo) || dino(d); rider.add(parts.dino); }
  return g;
}
const RIENDAS = new THREE.LineBasicMaterial({ color: 0x3a2412 });

// Directiva 2026-11-30: jinete estilo bloque (bloque.js) sobre el caballo GLB. Misma interfaz de partes que buildRacerGLB.
function buildRacerBloque(d, alto) {
  const hz = d.caballo ? caballoBloque(d.caballo) : null; // R5: caballo de bloques (el GLB queda como respaldo de buildRacerGLB)
  const J = jineteBloque(d, !!d.caballo, alto);
  const g = new THREE.Group(), parts = { glb: true, bloque: true };
  const rider = new THREE.Group(); parts.rider = rider;
  // Origen de `rider` 0.4 por encima de las caderas (como en el modelo GLB).
  const ESC = 0.85, riderY = d.caballo ? 1.62 + 0.4 : 0.4 + PIERNA * ESC; parts.riderY = riderY; rider.position.y = riderY;
  if (hz) { parts.horse = hz; g.add(hz); }
  J.modelo.scale.setScalar(ESC); J.modelo.position.set(0, -0.4, d.caballo ? -0.15 : 0); rider.add(J.modelo);
  parts.head = J.cabeza;
  if (d.caballo) {
    const lg = new THREE.BufferGeometry().setFromPoints([0, 1, 2, 3].map(() => new THREE.Vector3()));
    rider.add(new THREE.LineSegments(lg, RIENDAS));
    parts.riendas = { lg, manos: J.manos, boca: null };
  }
  g.add(rider); g.userData.parts = parts;
  parts.legs = d.caballo ? null : J.piernas; parts.rig = J.rig;
  if (d.stand === 'scary_monsters') { parts.humano = rider.children.slice(); parts.dino = raptorGLB(!!d.caballo) || dino(d); rider.add(parts.dino); }
  return g;
}

export function buildRacer(d, { detalle = 'bajo' } = {}) {
  const alto = detalle === 'alto';
  const bl = typeof document !== 'undefined' && buildRacerBloque(d, alto); if (bl) return bl;
  const glb = buildRacerGLB(d, alto); if (glb) return glb;
  const g = new THREE.Group(), parts = {};
  const rider = new THREE.Group();
  rider.position.y = d.caballo ? 2.2 : 1.3; parts.rider = rider;
  if (d.caballo) { parts.horse = horse(d); g.add(parts.horse); }
  const torso = M(cyl(0.42, 0.28, 0.8), d.look.ropa, 0, 0, 0); // hombros anchos, cintura estrecha
  const head = new THREE.Group(); head.position.y = 0.98; parts.head = head;
  head.add(M(ico(0.32, 1), d.look.piel), M(cyl(0.1, 0.12, 0.2), d.look.piel, 0, -0.3, 0, false)); // cabeza menor + cuello
  const hat = new THREE.Group(); SOMBREROS[d.look.sombrero]?.(d, hat, alto); hat.scale.setScalar(0.85); head.add(hat);
  const acc = new THREE.Group();
  d.look.accesorios.forEach(a => PIEZAS[a]?.(d, acc, alto));
  rider.add(torso, head, acc);
  if (d.caballo) { // brazos hacia delante hasta las manos + riendas hasta la boca
    [-1, 1].forEach(sd => { const b = M(cyl(0.09, 0.08, 0.7).translate(0, -0.35, 0), d.look.ropa, sd * 0.42, 0.3, 0.05); b.rotation.x = -1.1; rider.add(b); });
    const mano = [[-0.3, -0.12, 0.62], [0.3, -0.12, 0.62]], boca = [[-0.1, 0.2, 2.2], [0.1, 0.2, 2.2]];
    const lg = new THREE.BufferGeometry().setFromPoints(mano.flatMap((m, i) => [new THREE.Vector3(...m), new THREE.Vector3(...boca[i])]));
    rider.add(new THREE.LineSegments(lg, RIENDAS));
  } else [-1, 1].forEach(s => rider.add(M(cyl(0.09, 0.09, 0.7), d.look.ropa, s * 0.5, 0, 0.1)));
  if (!d.caballo) { // piernas a pie
    parts.legs = [-1, 1].map(s => { const l = M(cyl(0.12, 0.1, 0.9), d.look.ropa, s * 0.2, -0.85, 0); rider.add(l); return l; });
  } else [-1, 1].forEach(s => { // piernas flexionadas con pie en el estribo
    const muslo = M(cyl(0.13, 0.1, 0.55).translate(0, -0.27, 0), d.look.ropa, s * 0.45, -0.3, 0.1); muslo.rotation.x = -0.5; rider.add(muslo);
    const gemelo = M(cyl(0.1, 0.08, 0.55).translate(0, -0.27, 0), d.look.ropa, s * 0.45, -0.75, 0.38); gemelo.rotation.x = 0.35; rider.add(gemelo);
    rider.add(M(new THREE.BoxGeometry(0.16, 0.08, 0.3), 0x2a2018, s * 0.45, -1.28, 0.45, false));
  });
  const dors = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ map: dorsalTex(d.dorsal) }));
  dors.position.set(0, 0.1, -0.4); dors.rotation.y = Math.PI; rider.add(dors);
  g.add(rider); g.userData.parts = parts;
  const esDino = d.stand === 'scary_monsters';
  const rig = parts.horse?.userData.rig;
  const keep = new Set([...(rig ? [rig.cuello, rig.cola[0], ...rig.patas.map(p => p.muslo)] : []), ...(parts.legs || [])]);
  g.updateMatrixWorld(true);
  if (parts.horse) mergeStatic(parts.horse, keep);
  if (esDino) parts.humano = null;
  mergeStatic(rider, keep); // `rider` sube y baja al galopar: se fusiona en su propio sistema local
  if (esDino) { parts.humano = rider.children.slice(); parts.dino = dino(d); rider.add(parts.dino); }
  if (alto) { // cara pintada (solo en detalle alto); se añade tras fusionar para no mezclarla
    const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: caraTex(d), transparent: true }));
    cara.position.set(0, 0.02, 0.325); head.add(cara);
  }
  return g;
}

// Animación: v = velocidad, dt = paso de tiempo, giro = entrada de giro (-1..1), vmax = velocidad base.
export function animateRacer(g, ph, v, dt = 1 / 60, giro = 0, vmax = 20, est = null) {
  const p = g.userData.parts, k = Math.min(1, Math.abs(v) / 20);
  const rig = p.horse?.userData.rig;
  if (p.dino) { // transformación en dinosaurio (0.3 s)
    const A0 = g.userData.dino ||= { k: 0 }; A0.k = Math.max(0, Math.min(1, A0.k + (est?.dino ? dt : -dt) / 0.3));
    p.dino.visible = A0.k > 0; p.dino.scale.setScalar(0.4 + 0.6 * A0.k);
    p.humano.forEach(o => { if (o !== p.dino) o.visible = A0.k < 0.5; });
  }
  if (p.glb) { animarGLB(g, p, ph, v, dt, giro, vmax, est, k); return; }
  if (rig) {
    const A = g.userData.anim ||= { fase: Math.random(), v, mez: 1, m: 'paso', crin: [0, 0, 0, 0], cola: [0, 0, 0] };
    const rel = Math.max(0, v) / vmax, m = marcha(rel);
    if (m !== A.m) { A.m = m; A.mez = 0; }
    A.mez = Math.min(1, A.mez + dt / 0.2);
    A.fase = (A.fase + dt * frecuencia(m) * (0.6 + rel)) % 1;
    const ang = fasePatas(m, A.fase), kv = Math.min(1, rel * 2);
    rig.patas.forEach((pt, i) => { pt.muslo.rotation.x += (ang[i].muslo * kv - pt.muslo.rotation.x) * Math.min(1, dt * 15 * (0.3 + 0.7 * A.mez)); pt.cana.rotation.x += (-ang[i].cana * kv - pt.cana.rotation.x) * Math.min(1, dt * 15); });
    const s = Math.sin(2 * Math.PI * A.fase), bob = BOB[m] * kv;
    rig.cuerpo.position.y = Math.abs(s) * bob; rig.cuerpo.rotation.x = s * bob * 0.3;
    rig.cuello.rotation.x = 0.6 - s * bob * 1.5; rig.cabeza.rotation.x = 0.9 + s * bob * 1.5;
    // Crin y cola: siguen con muelle la aceleración y el giro
    const acc = dt > 0 ? (v - A.v) / dt : 0; A.v = v;
    const objX = Math.max(-0.6, Math.min(0.6, -acc * 0.03)) + rel * 0.3;
    rig.crin.forEach((c, i) => { A.crin[i] += (objX * (0.5 + i * 0.2) - A.crin[i]) * Math.min(1, dt * (8 - i)); c.rotation.x = A.crin[i]; });
    rig.cola.forEach((c, i) => { const base = i ? 0.2 : 0.6; A.cola[i] += ((base + objX * 0.8) - A.cola[i]) * Math.min(1, dt * (6 - i)); c.rotation.x = A.cola[i]; c.rotation.z = -giro * 0.3 * (i + 1) / 3; });
    // Estados (E4): aire, freno, aturdido/tropiezo, agotado y arranque
    const mezcla = (o, k, v2) => { o.rotation.x += (v2 - o.rotation.x) * Math.min(1, dt * 10); };
    A.t = (A.t || 0) + dt;
    if (est?.aire) rig.patas.forEach(pt => { pt.muslo.rotation.x = 0.6; pt.cana.rotation.x = -1.1; });
    if (est?.freno && !est.aire) { rig.patas[0].muslo.rotation.x = rig.patas[1].muslo.rotation.x = 0.7; mezcla(rig.cuerpo, 0, -0.15); }
    if (est?.arranque) mezcla(rig.cuerpo, 0, -0.25);
    if (est?.stun) { mezcla(rig.cuello, 0, 1.0); rig.cuerpo.rotation.z = Math.sin(A.t * 22) * 0.1; } else rig.cuerpo.rotation.z *= Math.pow(0.8, dt * 60);
    if (est?.agotado && !est?.stun) mezcla(rig.cuello, 0, 1.0);
    p.rider.position.y = 2.2 + Math.abs(Math.sin(2 * Math.PI * (A.fase - 0.125))) * bob;
    // Torso: se inclina al esprintar y hacia los lados al girar (suavizado)
    A.lean = (A.lean || 0) + (0.35 * Math.min(1, Math.max(0, (rel - 0.8) / 0.4)) - (A.lean || 0)) * Math.min(1, dt * 6);
    A.side = (A.side || 0) + (-giro * 0.25 - (A.side || 0)) * Math.min(1, dt * 6);
    // E4b: pose de Stand (0.8 s) según look.pose: 'brazo' (Johnny, se echa atrás), 'esfera' (Gyro, gira el torso), 'felina' (Diego, se agacha hacia delante)
    const pose = est?.pose ? { brazo: [-0.25, 0.1], esfera: [0.1, 0.45], felina: [0.55, 0] }[est.pose] || [0.3, 0] : [0, 0]; A.px = (A.px || 0) + (pose[0] - (A.px || 0)) * Math.min(1, dt * 12); A.pz = (A.pz || 0) + (pose[1] - (A.pz || 0)) * Math.min(1, dt * 12);
    p.rider.rotation.x = A.lean + A.px; p.rider.rotation.z = A.side + A.pz;
  } else {
    // Carrera a pie (E5): zancada larga, torso inclinado y rebote más marcado
    p.legs?.forEach((l, i) => { l.rotation.x = Math.sin(ph + i * Math.PI) * 1.15 * k; });
    p.rider.position.y = 1.3 + Math.abs(Math.sin(ph)) * 0.22 * k;
    p.rider.rotation.x += (0.3 * k - p.rider.rotation.x) * Math.min(1, dt * 6);
  }
}

const _v = new THREE.Vector3();
function animarGLB(g, p, ph, v, dt, giro, vmax, est, k) {
  const A = g.userData.anim ||= { lean: 0, side: 0, px: 0, pz: 0, pk: 0, pose: 'generica', cab: 0 };
  const rel = Math.max(0, v) / vmax, R = p.rig;
  // O5: pose de Stand por huesos (brazos y pecho), mezclada en ~0.1 s
  if (est?.pose) A.pose = POSES[est.pose] ? est.pose : 'generica';
  A.pk += ((est?.pose ? 1 : 0) - A.pk) * Math.min(1, dt * 12);
  const P = POSES[A.pose], f = A.pk;
  A.cab += (giro * 0.35 - A.cab) * Math.min(1, dt * 6);
  if (p.horse) {
    const bl = p.horse.userData.bl;
    if (bl) animarCaballoBloque(p.horse, rel, dt, est); else animarCaballoGLB(p.horse, rel, dt, est);
    const bob = est?.aire ? 0.25 : rel > 0.5 ? 0.12 : rel > 0.04 ? 0.05 : 0;
    p.rider.position.y = p.riderY + (bl ? bl.cuerpo.position.y : Math.abs(Math.sin(ph)) * bob);
    A.lean += (0.35 * Math.min(1, Math.max(0, (rel - 0.8) / 0.4)) - A.lean) * Math.min(1, dt * 6);
    A.side += (-giro * 0.25 - A.side) * Math.min(1, dt * 6);
    const pose = est?.pose ? { brazo: [-0.15, 0.05], esfera: [0.05, 0.2], felina: [0.3, 0] }[est.pose] || [0.15, 0] : [0, 0];
    A.px += (pose[0] - A.px) * Math.min(1, dt * 12); A.pz += (pose[1] - A.pz) * Math.min(1, dt * 12);
    p.rider.rotation.x = A.lean + A.px; p.rider.rotation.z = A.side + A.pz;
    if (R) { // manos que siguen el cabeceo del caballo (adelante/atrás con el galope) y torso que acompaña
      const n = Math.sin(ph * 2) * bob * 1.2;
      girar(R.UpperArmR, P[0] * f - n, P[1] * f, P[2] * f); girar(R.LowerArmR, P[3] * f);
      girar(R.UpperArmL, P[4] * f - n, P[5] * f, P[6] * f); girar(R.LowerArmL, P[7] * f);
      girar(R.Chest, P[8] * f + n * 0.5, P[9] * f); girar(R.Head, -n * 0.5, A.cab);
    }
    if (p.riendas) { // las riendas siguen a las manos
      const pos = p.riendas.lg.attributes.position;
      p.riendas.manos.forEach((h, i) => { if (!h) return; h.updateWorldMatrix(true, false); p.rider.worldToLocal(h.getWorldPosition(_v)); pos.setXYZ(i * 2, _v.x, _v.y, _v.z); });
      p.horse.userData.bocas?.forEach((b, i) => { b.updateWorldMatrix(true, false); p.rider.worldToLocal(b.getWorldPosition(_v)); pos.setXYZ(i * 2 + 1, _v.x, _v.y, _v.z); });
      pos.needsUpdate = true;
    }
  } else { // a pie (Sandman): zancada larga y braceo opuesto a las piernas
    p.legs?.forEach((l, i) => zancada(l, Math.sin(ph + i * Math.PI) * 0.9 * k));
    p.rider.position.y = p.riderY + Math.abs(Math.sin(ph)) * 0.22 * k;
    p.rider.rotation.x += (0.3 * k - p.rider.rotation.x) * Math.min(1, dt * 6);
    if (R) {
      const s = Math.sin(ph) * 0.9 * k;
      girar(R.UpperArmR, P[0] * f + s, P[1] * f, P[2] * f); girar(R.LowerArmR, P[3] * f - 0.9 * k);
      girar(R.UpperArmL, P[4] * f - s, P[5] * f, P[6] * f); girar(R.LowerArmL, P[7] * f - 0.9 * k);
      girar(R.Chest, P[8] * f, P[9] * f + Math.sin(ph) * 0.15 * k); girar(R.Head, 0, A.cab);
    }
  }
  if (p.dino) {
    const D = g.userData.dino ||= { k: 0 }; D.k = Math.max(0, Math.min(1, D.k + (est?.dino ? dt : -dt) / 0.3));
    p.dino.visible = D.k > 0; p.dino.scale.setScalar(0.4 + 0.6 * D.k);
    p.humano.forEach(o => { if (o !== p.dino) o.visible = D.k < 0.5; });
    if (p.dino.visible) p.dino.userData.mixer?.update(dt);
  }
}

// G1b: impostor lejano de un corredor (2 mallas: caballo y jinete). Sin animación.
export function impostor(d) {
  const g = new THREE.Group();
  const C = coloresImpostor(d), y = d.caballo ? 1.62 : 0.75; // R4: bloques con camisa, cabeza y gorro de su color
  if (d.caballo) { g.add(M(new THREE.BoxGeometry(0.75, 0.7, 2.1), d.caballo.color, 0, 1.12, 0, false)); g.add(M(new THREE.BoxGeometry(0.4, 1.0, 0.45), d.caballo.color, 0, 1.6, 1.0, false)); }
  else g.add(M(new THREE.BoxGeometry(0.55, 0.75, 0.3), C.pantalon, 0, 0.37, 0, false));
  g.add(M(new THREE.BoxGeometry(0.6, 0.7, 0.35), C.camisa, 0, y + 0.35, 0, false));
  g.add(M(new THREE.BoxGeometry(0.55, 0.5, 0.5), C.piel, 0, y + 0.98, 0, false));
  g.add(M(new THREE.BoxGeometry(0.62, 0.22, 0.56), C.sombrero, 0, y + 1.28, 0, false));
  fusionar(g); return g; // 1 draw call
}
