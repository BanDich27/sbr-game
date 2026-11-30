import * as THREE from 'three';
import { toonMesh } from './toon.js';
import { FIGURAS, fantasma, setOpacidad } from './standFiguras.js';
export { FIGURAS };
// Efectos visuales de Stands con identidad propia (spec stand-fx-v2.md). Pools fijos: sin mallas nuevas por frame.
const P = new THREE.Vector3();
const cyl = (a, b, h, s = 6) => new THREE.CylinderGeometry(a, b, h, s), ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const add = (g, geo, col, x = 0, y = 0, z = 0, out = true) => { const m = toonMesh(geo, col, out); m.position.set(x, y, z); g.add(m); return m; };

// Proyectil: grupo con variantes; `kind` elige cuáles se ven.
function proyectil() {
  const g = new THREE.Group(), k = {};
  k.disco = add(g, cyl(0.7, 0.7, 0.12, 8), 0xf08ac0); k.bola = add(g, ico(0.55, 1), 0xc8ccd8); k.bola.material = k.bola.material.clone(); k.bola.material.userData.propio = true; // material propio: el color depende del Stand
  k.anillos = new THREE.Group(); for (let i = 0; i < 2; i++) { const t = toonMesh(new THREE.TorusGeometry(0.8, 0.07, 4, 12), 0xd4af37, false); t.rotation.x = i ? 1.2 : 0.4; k.anillos.add(t); } g.add(k.anillos);
  k.sats = new THREE.Group(); for (let i = 0; i < 3; i++) { const s = toonMesh(ico(0.18), 0x9a9aa8, false); s.position.set(Math.cos(i * 2.1) * 1.0, 0, Math.sin(i * 2.1) * 1.0); k.sats.add(s); } g.add(k.sats);
  g.userData.k = k; return g;
}
const KIND_DEF = ['bola'], CLAVES = ['disco', 'bola', 'anillos', 'sats'];
const KIND = { tusk: ['disco'], ball_breaker: ['bola', 'anillos'], wrecking_ball: ['bola', 'sats'] };
function texto(txt, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillStyle = color; g.strokeStyle = '#000'; g.lineWidth = 6; g.strokeText(txt, 128, 44); g.fillText(txt, 128, 44);
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
}

export class StandFx {
  constructor(scene, race) {
    this.reducirDestellos = false;
    this.scene = scene; this.race = race; this.aura = []; this.proj = []; this.figs = {}; this.cuerdas = {}; this.conchas = {}; this.textos = {};
    for (let i = 0; i < 24; i++) { const m = proyectil(); m.visible = false; scene.add(m); this.proj.push(m); }
    this.cintas = []; // P2: cinta de 6 puntos por proyectil (pool de 24), anillo circular de posiciones
    for (let i = 0; i < 24; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); l.frustumCulled = false; l.visible = false; l.material.userData.propio = true; l.userData.h = new Float32Array(12); l.userData.n = 0; l.userData.c = 0; scene.add(l); this.cintas.push(l); }
    const ring = new THREE.RingGeometry(0.8, 1, 24);
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); this.aura.push(m); }
    this.extra = []; // objetos creados bajo demanda (cuerdas, conchas, textos)
  }
  fig(id, v, act = 1) { const key = id === 'tusk' ? id + act : id; if (!this.figs[key]) { const f = fantasma((FIGURAS[id] || FIGURAS.d4c)(v, act), v.aura); f.visible = false; f.userData.t = 0; this.scene.add(f); this.figs[key] = f; } return this.figs[key]; }
  dispose() {
    const all = [...this.proj, ...this.cintas, ...(this.estela || []).map(x => x.m), ...this.aura, ...Object.values(this.figs), ...this.extra];
    all.forEach(o => { this.scene.remove(o); o.traverse(c => { if (c.geometry && !c.geometry.userData.compartida) c.geometry.dispose(); if (c.material) { if (!c.material.map?.userData.cacheada) c.material.map?.dispose(); if ((!c.material.isMeshToonMaterial || c.material.userData.propio) && c.material !== undefined && c.material.dispose) c.material.dispose(); } }); });
  }
  _anillo() { if (!this.aura.length) return null; return this.aura.find(x => !x.visible) || this.aura.reduce((m, x) => ((x.userData.t || 0) > (m.userData.t || 0) ? x : m), this.aura[0]); } // libre o, si no, el más antiguo
  // G11: técnicas sin Stand. Sandman: estela de arena; Norisuke: estela de viento y aura; Wekapipo: ondas verdes. Pool fijo.
  tecnica(r) {
    const id = r.st.id, col = { carrera_a_pie: 0xd8b870, veterano: 0xcfe8ff, wrecking_ball: 0x60e090 }[id] || 0xffffff;
    this.tec = this.tec || {}; this.tec[r.id || r.def.id] = { r, t: 2.5, id, col };
    const a = this._anillo(); if (a) { a.visible = true; a.userData.t = 0; a.userData.racer = r; a.material.color.setHex(col); }
  }
  _estela(dt) {
    if (!this.estela) { this.estela = []; for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); m.visible = false; this.scene.add(m); this.estela.push({ m, t: 0 }); } this.ei = 0; }
    for (const r of this.race.racers || []) { // pasivas (Sandman, Norisuke): estela continua mientras corren rápido
      const id = r.st?.id; if ((id === 'carrera_a_pie' || id === 'veterano') && r.speed > 12) { this.tec = this.tec || {}; const k = r.id || r.def.id; if (!this.tec[k]) this.tec[k] = { r, t: 0.3, id, col: id === 'carrera_a_pie' ? 0xd8b870 : 0xcfe8ff }; else this.tec[k].t = 0.3; }
    }
    for (const k in this.tec || {}) {
      const e = this.tec[k]; e.t -= dt; if (e.t <= 0) { delete this.tec[k]; continue; }
      if (this.reducirDestellos && e.id === 'wrecking_ball') continue;
      e.acc = (e.acc || 0) + dt; if (e.acc < 0.05) continue; e.acc = 0;
      const p = this.estela[this.ei++ % this.estela.length], r = e.r; p.t = 0.7; p.m.visible = true; p.m.material.color.setHex(e.col);
      const w = e.id === 'wrecking_ball' ? 1.2 : 0.8; p.m.position.set(r.x + (Math.random() - 0.5) * w, e.id === 'carrera_a_pie' ? 0.3 : 1 + Math.random() * 1.5, r.z + (Math.random() - 0.5) * w); p.m.scale.setScalar(e.id === 'veterano' ? 0.6 : 1);
    }
    for (const p of this.estela) { if (p.t <= 0) { p.m.visible = false; continue; } p.t -= dt; p.m.material.opacity = Math.max(0, p.t / 0.7) * 0.7; p.m.position.y += dt * 0.8; if (this.race) p.m.scale.multiplyScalar(1 + dt); }
  }
  update(dt) {
    this._estela(dt);
    const S = this.race.stands, ev = S.events.splice(0), now = performance.now() / 1000;
    for (const e of ev) {
      if (['golpe', 'bloqueado', 'parry', 'eliminado', 'santo', 'sprint', 'robo', 'esquiva', 'golpeFallo', 'jefe', 'jefeGolpe', 'destello', 'jefeAviso', 'fallo', 'combo', 'activar', 'giro', 'rampa'].includes(e.tipo) && this.onEvento) this.onEvento(e.tipo === 'golpeFallo' ? 'dash' : e.tipo, e.racer, e);
      if (e.tipo === 'impacto' || e.tipo === 'bloqueo') { // onda de choque (anillo del pool de aura) en el objetivo
        const a = this._anillo(); if (a) { a.visible = true; a.userData.t = 0; a.userData.racer = e.racer; a.material.color.setHex(e.tipo === 'bloqueo' ? 0x20d0d0 : 0xffffff); }
        if (this.onEvento) this.onEvento(e.tipo, e.racer, e);
      }
      if (e.tipo === 'activar' && e.definitivo && this.onEvento) this.onEvento('definitivo', e.racer, e);
      if (e.tipo !== 'activar') continue;
      const r = e.racer, v = r.st.def.visual; if (!v) { this.tecnica(r); continue; }
      const f = this.fig(r.st.id, v, r.st.act || 1); if (!(f.userData.t > 0.3)) f.userData.t0 = 0; f.userData.t = Math.max(1.2, e.dur || 1.2); f.userData.racer = r;
      const a = this._anillo(); if (a) { a.visible = true; a.userData.t = 0; a.userData.racer = r; a.material.color.setHex(v.aura); }
      if (r.st.id === 'hey_ya' && e.valor) {
        const k = e.valor >= 1.6 ? 2 : e.valor >= 1.3 ? 1 : 0, key = 'ya' + k;
        if (!this.textos[key]) { const s = texto(['¡Suerte!', '¡Gran suerte!', '¡¡JACKPOT!!'][k], ['#ffe070', '#ffa030', '#ff4060'][k]); s.scale.set(5, 1.25, 1); s.visible = false; this.scene.add(s); this.extra.push(s); this.textos[key] = s; }
        const s = this.textos[key]; s.userData.t = 1.2; s.userData.racer = r; s.visible = true;
      }
    }
    // Figuras: fade+escala de entrada (0.25 s) y salida (0.3 s), idle flotante; junto al usuario, detrás y a la derecha
    for (const [id, f] of Object.entries(this.figs)) {
      if (f.userData.t <= 0) { f.visible = false; continue; }
      f.userData.t -= dt; const r = f.userData.racer, t = f.userData.t, tt = f.userData.t0 = (f.userData.t0 || 0) + dt;
      const k = Math.max(0.0001, Math.min(1, tt / 0.25, t / 0.3)); if (t <= 0) f.userData.t0 = 0;
      const fixed = this.reducirDestellos ? 1 : k;
      setOpacidad(f, fixed);
      const sn = Math.sin(r.heading), cs = Math.cos(r.heading);
      f.visible = true; const of = f.userData.offset || [1.2, 0.6, 0], ox = of[0], oz = of[1]; f.position.set(r.x + cs * ox - sn * oz, (of[2] || 0) + Math.sin(now * 3) * 0.15 + (1 - k) * 0.5, r.z - sn * ox - cs * oz);
      f.rotation.y = r.heading + (id === 'ball_breaker' ? Math.sin(now * 3) * 0.4 : 0);
      const u = f.userData.uña; if (u) u.rotation.y = now * 25;
      f.scale.setScalar((0.3 + 0.7 * k) * (f.userData.base || (f.userData.base = f.scale.x)));
    }
    for (const a of this.aura) {
      if (!a.visible) continue;
      a.userData.t += dt; const k = a.userData.t / 0.8, r = a.userData.racer;
      if (k >= 1) { a.visible = false; continue; }
      a.position.set(r.x, 0.3, r.z); a.scale.setScalar(2 + k * 6); a.material.opacity = (1 - k) * (this.reducirDestellos ? 0.35 : 1);
    }
    for (const s of Object.values(this.textos)) { if (!s.visible) continue; s.userData.t -= dt; if (s.userData.t <= 0) { s.visible = false; continue; } const r = s.userData.racer; s.position.set(r.x, 7 + (1.2 - s.userData.t) * 1.5, r.z); }
    // Proyectiles con forma por Stand/técnica
    this.proj.forEach((m, i) => {
      const p = S.proyectiles[i];
      const cl = this.cintas[i];
      if (!p) { m.visible = false; cl.visible = false; cl.userData.n = 0; cl.userData.c = 0; return; }
      m.visible = true;
      { const h = cl.userData.h, u = cl.userData, pa = cl.geometry.attributes.position.array, c = u.c; h[c * 2] = p.x ?? 0; h[c * 2 + 1] = p.z ?? 0; u.c = (c + 1) % 6; u.n = Math.min(6, u.n + 1);
        for (let j = 0; j < 6; j++) { const q = (u.c + j) % 6, src = u.n === 6 ? q : Math.min(j, u.n - 1); pa[j * 3] = h[src * 2]; pa[j * 3 + 1] = 1.8; pa[j * 3 + 2] = h[src * 2 + 1]; }
        cl.geometry.attributes.position.needsUpdate = true; cl.visible = u.n > 1 && !this.reducirDestellos; const col = p.owner.st.def?.visual?.color; if (col !== undefined) cl.material.color.setHex(col); }
      m.position.set(p.x ?? 0, 1.8 + Math.sin(now * 10) * 0.2, p.z ?? 0);
      const id = p.owner.st.id, show = KIND[id] || KIND_DEF, k = m.userData.k;
      const col = p.owner.st.def?.visual?.color; if (col !== undefined && id !== 'ball_breaker' && id !== 'wrecking_ball' && k.bola.material.color.getHex() !== col) k.bola.material.color.setHex(col); else if ((id === 'ball_breaker' || id === 'wrecking_ball') && k.bola.material.color.getHex() !== 0xc8ccd8) k.bola.material.color.setHex(0xc8ccd8);
      for (let q = 0; q < CLAVES.length; q++) k[CLAVES[q]].visible = show.includes(CLAVES[q]);
      k.disco.rotation.y = now * 20; k.anillos.rotation.y = now * 8; k.sats.rotation.y = now * 6; m.rotation.y = 0;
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
