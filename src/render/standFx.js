import * as THREE from 'three';
import { toonMesh } from './toon.js';
// Efectos visuales de Stands con identidad propia (spec stand-fx-v2.md). Pools fijos: sin mallas nuevas por frame.
const P = new THREE.Vector3();
const cyl = (a, b, h, s = 6) => new THREE.CylinderGeometry(a, b, h, s), ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const add = (g, geo, col, x = 0, y = 0, z = 0, out = true) => { const m = toonMesh(geo, col, out); m.position.set(x, y, z); g.add(m); return m; };

// Figura de cada Stand (grupo con origen en el suelo, mirando a +z). v = stand.visual
export const FIGURAS = {
  tusk: v => { const g = new THREE.Group(); add(g, ico(0.5, 1), v.color, 0, 1.6, 0); add(g, cone(0.3, 0.8, 4), v.color, 0, 2.3, 0); for (let i = 0; i < 3; i++) add(g, cone(0.12, 0.5, 4), 0xffe070, (i - 1) * 0.3, 1.1, 0.4).rotation.x = Math.PI / 2; return g; },
  ball_breaker: v => { const g = new THREE.Group(); add(g, box(1.6, 1.6, 0.8), v.color, 0, 2.2, 0); add(g, ico(0.4, 1), 0xe0e0e8, 0, 2.3, 0.5); add(g, box(0.9, 0.7, 0.7), v.color, 0, 3.4, 0); add(g, box(2.4, 0.4, 0.8), v.color, 0, 2.9, 0); return g; },
  scary_monsters: v => { const g = new THREE.Group(); add(g, box(1.2, 1.4, 2.4), v.color, 0, 2.2, 0); add(g, box(0.8, 0.8, 1.2), v.color, 0, 3.4, 1.4); add(g, cone(0.5, 2.6, 5), v.color, 0, 2.0, -2).rotation.x = -1.9; for (let i = 0; i < 4; i++) add(g, cone(0.15, 0.35, 4), 0xffffff, (i - 1.5) * 0.18, 3.0, 2.0).rotation.x = Math.PI; return g; },
  oh_lonesome_me: v => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) add(g, cyl(0.15, 0.15, 0.7, 5), v.color, Math.sin(i) * 0.6, 1 + i * 0.4, 0, false).rotation.z = i * 0.7; return g; },
  cream_starter: v => { const g = new THREE.Group(); add(g, cyl(0.3, 0.3, 1.2), v.color, 0, 1.6, 0); add(g, cone(0.3, 0.5, 6), v.aura, 0, 2.5, 0); for (let i = 0; i < 5; i++) add(g, ico(0.2), v.aura, (i - 2) * 0.35, 3.1 + (i % 2) * 0.3, 0.2, false); return g; },
  hey_ya: v => { const g = new THREE.Group(); add(g, ico(0.35, 1), v.color, 0, 2.6, 0); add(g, cyl(0.25, 0.3, 0.7), v.color, 0, 2.0, 0); for (const s of [-1, 1]) add(g, cyl(0.06, 0.06, 0.7, 4), v.color, s * 0.4, 2.9, 0).rotation.z = -s * 0.5; g.scale.setScalar(0.8); return g; },
  twentieth_century_boy: v => { const g = new THREE.Group(); add(g, box(1.4, 1.8, 0.9), v.color, 0, 2.4, 0); add(g, box(0.8, 0.8, 0.8), v.color, 0, 3.7, 0); add(g, box(0.5, 0.12, 0.1), v.aura, 0, 3.75, 0.45, false); return g; },
  d4c: v => { const g = new THREE.Group(); add(g, cyl(0.5, 0.35, 1.6), v.color, 0, 2.2, 0); add(g, ico(0.45, 1), v.color, 0, 3.3, 0); for (const s of [-1, 1]) add(g, cone(0.12, 1.2, 4), v.color, s * 0.2, 4.2, 0).rotation.z = -s * 0.25; for (let i = 0; i < 4; i++) add(g, box(0.2, 0.2, 0.05), 0xffffff, (i - 1.5) * 0.25, 2.3, 0.4, false).rotation.z = Math.PI / 4; return g; },
};
// Proyectil: grupo con variantes; `kind` elige cuáles se ven.
function proyectil() {
  const g = new THREE.Group(), k = {};
  k.disco = add(g, cyl(0.7, 0.7, 0.12, 8), 0xf08ac0); k.bola = add(g, ico(0.55, 1), 0xc8ccd8);
  k.anillos = new THREE.Group(); for (let i = 0; i < 2; i++) { const t = toonMesh(new THREE.TorusGeometry(0.8, 0.07, 4, 12), 0xd4af37, false); t.rotation.x = i ? 1.2 : 0.4; k.anillos.add(t); } g.add(k.anillos);
  k.sats = new THREE.Group(); for (let i = 0; i < 3; i++) { const s = toonMesh(ico(0.18), 0x9a9aa8, false); s.position.set(Math.cos(i * 2.1) * 1.0, 0, Math.sin(i * 2.1) * 1.0); k.sats.add(s); } g.add(k.sats);
  g.userData.k = k; return g;
}
const KIND = { tusk: ['disco'], ball_breaker: ['bola', 'anillos'], wrecking_ball: ['bola', 'sats'] };
function texto(txt, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillStyle = color; g.strokeStyle = '#000'; g.lineWidth = 6; g.strokeText(txt, 128, 44); g.fillText(txt, 128, 44);
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
}

export class StandFx {
  constructor(scene, race) {
    this.scene = scene; this.race = race; this.aura = []; this.proj = []; this.figs = {}; this.cuerdas = {}; this.conchas = {}; this.textos = {};
    for (let i = 0; i < 24; i++) { const m = proyectil(); m.visible = false; scene.add(m); this.proj.push(m); }
    const ring = new THREE.RingGeometry(0.8, 1, 24);
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); this.aura.push(m); }
    this.extra = []; // objetos creados bajo demanda (cuerdas, conchas, textos)
  }
  fig(id, v) { if (!this.figs[id]) { const f = (FIGURAS[id] || FIGURAS.d4c)(v); f.visible = false; f.userData.t = 0; this.scene.add(f); this.figs[id] = f; } return this.figs[id]; }
  dispose() {
    const all = [...this.proj, ...this.aura, ...Object.values(this.figs), ...this.extra];
    all.forEach(o => { this.scene.remove(o); o.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) { c.material.map?.dispose(); if (!c.material.isMeshToonMaterial && c.material !== undefined && c.material.dispose) c.material.dispose(); } }); });
  }
  update(dt) {
    const S = this.race.stands, ev = S.events.splice(0), now = performance.now() / 1000;
    for (const e of ev) {
      if (e.tipo !== 'activar') continue;
      const r = e.racer, v = r.st.def.visual; if (!v) continue;
      const f = this.fig(r.st.id, v); f.userData.t = 1; f.userData.racer = r;
      const a = this.aura.find(x => !x.visible) || this.aura[0]; a.visible = true; a.userData.t = 0; a.userData.racer = r; a.material.color.setHex(v.aura);
      if (r.st.id === 'hey_ya' && e.valor) {
        const k = e.valor >= 1.6 ? 2 : e.valor >= 1.3 ? 1 : 0, key = 'ya' + k;
        if (!this.textos[key]) { const s = texto(['¡Suerte!', '¡Gran suerte!', '¡¡JACKPOT!!'][k], ['#ffe070', '#ffa030', '#ff4060'][k]); s.scale.set(5, 1.25, 1); s.visible = false; this.scene.add(s); this.extra.push(s); this.textos[key] = s; }
        const s = this.textos[key]; s.userData.t = 1.2; s.userData.racer = r; s.visible = true;
      }
    }
    // Figuras: entrada escala 0→1 en 0.15 s, salida al final, bob y giro propios
    for (const [id, f] of Object.entries(this.figs)) {
      if (f.userData.t <= 0) { f.visible = false; continue; }
      f.userData.t -= dt; const r = f.userData.racer, t = f.userData.t, k = Math.min(1, (1 - t) / 0.15, t / 0.15 + 0.0001);
      f.visible = true; f.position.set(r.x - Math.sin(r.heading) * 2.5, Math.sin(now * 4) * 0.2, r.z - Math.cos(r.heading) * 2.5);
      f.rotation.y = r.heading + (id === 'ball_breaker' || id === 'tusk' ? Math.sin(now * 3) * 0.4 : 0); f.scale.setScalar(Math.max(0.01, k) * (id === 'hey_ya' ? 0.8 : 1) * (id === 'tusk' ? 0.5 + 0.6 * ((r.st.act || 1) - 1) / 3 : 1));
    }
    for (const a of this.aura) {
      if (!a.visible) continue;
      a.userData.t += dt; const k = a.userData.t / 0.8, r = a.userData.racer;
      if (k >= 1) { a.visible = false; continue; }
      a.position.set(r.x, 0.3, r.z); a.scale.setScalar(2 + k * 6); a.material.opacity = 1 - k;
    }
    for (const s of Object.values(this.textos)) { if (!s.visible) continue; s.userData.t -= dt; if (s.userData.t <= 0) { s.visible = false; continue; } const r = s.userData.racer; s.position.set(r.x, 7 + (1.2 - s.userData.t) * 1.5, r.z); }
    // Proyectiles con forma por Stand/técnica
    this.proj.forEach((m, i) => {
      const p = S.proyectiles[i];
      if (!p) { m.visible = false; return; }
      m.visible = true; this.race.track.pointAt(p.pt, P);
      m.position.set(P.x, 1.8 + Math.sin(now * 10) * 0.2, P.z);
      const id = p.owner.st.id, show = KIND[id] || ['bola'], k = m.userData.k;
      for (const key of Object.keys(k)) k[key].visible = show.includes(key);
      k.disco.rotation.y = now * 20; k.anillos.rotation.y = now * 8; k.sats.rotation.y = now * 6; m.rotation.y = 0;
      const col = p.owner.st.def.visual?.color; if (col !== undefined && k.bola.material && id !== 'ball_breaker') { /* color por toonMat compartido: se mantiene el original */ }
    });
    // Cuerda discontinua (Oh! Lonesome Me) y concha metálica (20th Century Boy)
    for (const r of this.race.racers) {
      const pull = r.st.efectos.find(e => e.tipo === 'pull');
      if (pull) {
        let l = this.cuerdas[r.def.id];
        if (!l) { l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineDashedMaterial({ color: 0xc08a40, dashSize: 0.8, gapSize: 0.5 })); this.scene.add(l); this.extra.push(l); this.cuerdas[r.def.id] = l; }
        const pos = l.geometry.attributes.position; pos.setXYZ(0, r.x, 2.2, r.z); pos.setXYZ(1, pull.target.x, 2.2, pull.target.z); pos.needsUpdate = true; l.computeLineDistances(); l.visible = true;
      } else if (this.cuerdas[r.def.id]) this.cuerdas[r.def.id].visible = false;
      if (r.st.id === 'twentieth_century_boy') {
        const on = r.st.efectos.some(e => e.tipo === 'invuln');
        let c = this.conchas[r.def.id];
        if (on && !c) { c = toonMesh(cyl(0.9, 0.7, 2.6, 8), 0x707a90, false); this.scene.add(c); this.extra.push(c); this.conchas[r.def.id] = c; }
        if (c) { c.visible = on; c.position.set(r.x, 2.9, r.z); c.rotation.y = r.heading; }
      }
    }
  }
}
