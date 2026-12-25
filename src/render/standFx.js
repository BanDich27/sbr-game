import * as THREE from 'three';
import { toonMesh } from './toon.js';
import { movimientosDe } from '../stands/standSystem.js';
import { FIGURAS, fantasma, setOpacidad, conchaVeinte } from './standFiguras.js';
import { impostor } from './characters.js';
import { PoderesFx, materialBola } from './poderesFx.js';
export { FIGURAS };
// Efectos visuales de Stands con identidad propia (spec stand-fx-v2.md). Pools fijos: sin mallas nuevas por frame.
const P = new THREE.Vector3();
const cyl = (a, b, h, s = 6) => new THREE.CylinderGeometry(a, b, h, s), ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const add = (g, geo, col, x = 0, y = 0, z = 0, out = true) => { const m = toonMesh(geo, col, out); m.position.set(x, y, z); g.add(m); return m; };

// Proyectil: grupo con variantes; `kind` elige cuáles se ven.
function proyectil() {
  const g = new THREE.Group(), k = {};
  k.disco = add(g, cyl(0.62, 0.62, 0.1, 10), 0xff8ad8); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, f = add(k.disco, cone(0.2, 0.62, 4), 0xfff0fa, Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72, false); f.rotation.set(Math.PI / 2, 0, -a - 0.5); f.scale.z = 0.35; } // uña: disco con tres filos
  k.acero = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), materialBola(0xc8ccd8, 0xffffff, 0x5f6678)); g.add(k.acero); k.bola = add(g, ico(0.55, 1), 0xc8ccd8); k.bola.material = k.bola.material.clone(); k.bola.material.userData.propio = true; // material propio: el color depende del Stand
  k.anillos = new THREE.Group(); for (let i = 0; i < 2; i++) { const t = toonMesh(new THREE.TorusGeometry(0.8, 0.07, 4, 12), 0xd4af37, false); t.rotation.x = i ? 1.2 : 0.4; k.anillos.add(t); } g.add(k.anillos);
  k.sats = new THREE.Group(); for (let i = 0; i < 3; i++) { const s = toonMesh(ico(0.18), 0x9a9aa8, false); s.position.set(Math.cos(i * 2.1) * 1.0, 0, Math.sin(i * 2.1) * 1.0); k.sats.add(s); } g.add(k.sats);
  g.userData.k = k; return g;
}
const KIND_DEF = ['bola'], CLAVES = ['disco', 'bola', 'acero', 'anillos', 'sats'];
const KIND = { tusk: ['disco'], ball_breaker: ['acero', 'anillos'], wrecking_ball: ['acero', 'sats'] };
function texto(txt, color, w = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = 64; const g = c.getContext('2d');
  g.font = 'italic 800 44px Barlow,sans-serif'; g.textAlign = 'center'; g.fillStyle = color; g.strokeStyle = '#000'; g.lineWidth = 6; g.strokeText(txt, w / 2, 44); g.fillText(txt, w / 2, 44);
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
}

// J7: nube de carne (Cream Starter): bultos rosados irregulares con vetas rojas y anillo de aviso en el suelo (radio 1).
function nubeCarne() {
  const g = new THREE.Group(), bultos = [], rosa = [0xf6b4bc, 0xee9aa6, 0xf9c8c8, 0xe2808e];
  for (let i = 0; i < 16; i++) { // nube baja y ancha de bultos de carne (sin contorno: masa blanda), con vetas
    const a = i * 2.39996, d = Math.sqrt(i / 16) * 0.85, rad = 0.22 + ((i * 7) % 5) * 0.035, m = add(g, ico(rad, 1), rosa[i % 4], Math.cos(a) * d, rad * 0.8 + (1 - d) * 0.35, Math.sin(a) * d, false);
    m.scale.y = 0.8; m.userData.b = m.position.y; m.userData.f = i * 1.7; bultos.push(m);
  }
  for (let i = 0; i < 6; i++) { const v = add(g, box(0.28, 0.035, 0.035), 0xb03048, 0, 0, 0, false); const a = i * 1.1, d = 0.2 + (i % 3) * 0.2; v.position.set(Math.cos(a) * d, 0.42 + (i % 2) * 0.1, Math.sin(a) * d); v.rotation.set(i, i * 2, 0.6); }
  const aviso = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 32), new THREE.MeshBasicMaterial({ color: 0xff4060, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
  aviso.rotation.x = -Math.PI / 2; aviso.position.y = 0.08; g.add(aviso);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0xe06078, transparent: true, opacity: 0.22, depthWrite: false }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = 0.06; g.add(suelo);
  g.userData = { bultos, aviso }; return g;
}
// J7: marcador de "Mira esa piedra" (Hey Ya!): aro amarillo en el suelo y flecha que rebota encima del obstáculo.
function marcaRevelar() {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xffe040, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
  const aro = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 24), mat); aro.rotation.x = -Math.PI / 2; aro.position.y = 0.1; g.add(aro);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 4), mat); fl.rotation.x = Math.PI; g.add(fl);
  g.userData = { aro, fl }; return g;
}
// Copia translúcida del impostor del corredor (señuelo de D4C y modo fantasma). Material propio por copia.
function doble(def, color, op) {
  const m = impostor(def); m.castShadow = false; m.userData.op = op; if (!m.isMesh) return m; m.geometry.userData.compartida = true; m.material = m.material.clone(); m.material.userData.propio = true;
  Object.assign(m.material, { transparent: true, opacity: op, depthWrite: false }); if (m.material.emissive) { m.material.emissive.setHex(color); m.material.emissiveIntensity = 0.45; }
  m.castShadow = false; m.userData.op = op; return m;
}

export class StandFx {
  constructor(scene, race) {
    this.alt = () => 0; // M1d: altura del suelo (game.js la pone en el mapa abierto)
    this.reducirDestellos = false;
    this.scene = scene; this.race = race; this.aura = []; this.proj = []; this.figs = {}; this.cuerdas = {}; this.conchas = {}; this.textos = {};
    for (let i = 0; i < 24; i++) { const m = proyectil(); m.visible = false; scene.add(m); this.proj.push(m); }
    this.cintas = []; // P2: cinta de 6 puntos por proyectil (pool de 24), anillo circular de posiciones
    for (let i = 0; i < 24; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); l.frustumCulled = false; l.visible = false; l.material.userData.propio = true; l.userData.h = new Float32Array(12); l.userData.n = 0; l.userData.c = 0; scene.add(l); this.cintas.push(l); }
    const ring = new THREE.RingGeometry(0.8, 1, 24);
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); this.aura.push(m); }
    this.extra = []; // objetos creados bajo demanda (cuerdas, conchas, textos)
  }
  usar(vfx) { this.pod = new PoderesFx(this.scene, this.race, vfx); this.cintas.forEach(c => { c.visible = false; }); return this; } // efectos nuevos (sin esto, los sencillos de siempre: tests y respaldo)
  fig(id, v, act = 1) { const key = id === 'tusk' ? id + act : id; if (!this.figs[key]) { const f = fantasma((FIGURAS[id] || FIGURAS.d4c)(v, act), v.aura); f.visible = false; f.userData.t = 0; this.scene.add(f); this.figs[key] = f; } return this.figs[key]; }
  dispose() {
    this.tapEl?.remove(); this.tapEl = null; this.pod?.dispose();
    const all = [...this.proj, ...this.cintas, ...(this.estela || []).map(x => x.m), ...this.aura, ...Object.values(this.figs), ...this.extra];
    all.forEach(o => { this.scene.remove(o); o.traverse(c => { if (c.geometry && !c.geometry.userData.compartida) c.geometry.dispose(); if (c.material) { if (!c.material.map?.userData.cacheada) c.material.map?.dispose(); if ((!c.material.isMeshToonMaterial || c.material.userData.propio) && c.material !== undefined && c.material.dispose) c.material.dispose(); } }); });
  }
  _anillo() { if (!this.aura.length || this.pod) return null; return this.aura.find(x => !x.visible) || this.aura.reduce((m, x) => ((x.userData.t || 0) > (m.userData.t || 0) ? x : m), this.aura[0]); } // libre o, si no, el más antiguo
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
      const w = e.id === 'wrecking_ball' ? 1.2 : 0.8; p.m.position.set(r.x + (Math.random() - 0.5) * w, (r.suelo || 0) + (e.id === 'carrera_a_pie' ? 0.3 : 1 + Math.random() * 1.5), r.z + (Math.random() - 0.5) * w); p.m.scale.setScalar(e.id === 'veterano' ? 0.6 : 1);
    }
    for (const p of this.estela) { if (p.t <= 0) { p.m.visible = false; continue; } p.t -= dt; p.m.material.opacity = Math.max(0, p.t / 0.7) * 0.7; p.m.position.y += dt * 0.8; if (this.race) p.m.scale.multiplyScalar(1 + dt); }
  }
  update(dt) {
    this._estela(dt); const pod = this.pod;
    const S = this.race.stands, ev = S.events.splice(0), now = performance.now() / 1000;
    for (const e of ev) {
      if (['golpe', 'bloqueado', 'parry', 'eliminado', 'santo', 'sprint', 'robo', 'esquiva', 'golpeFallo', 'jefe', 'jefeGolpe', 'jefeMarca', 'jefeEstalla', 'jefeCae', 'jefeCansado', 'destello', 'jefeAviso', 'fallo', 'combo', 'activar', 'giro', 'rampa', 'zona', 'derribo', 'onda', 'ruleta', 'chorro', 'atrapa', 'rebote', 'cambio', 'sinObjetivo', 'valla'].includes(e.tipo) && this.onEvento) this.onEvento(e.tipo === 'golpeFallo' ? 'dash' : e.tipo, e.racer, e);
      if (e.tipo === 'impacto' || e.tipo === 'bloqueo') { // onda de choque (anillo del pool de aura) en el objetivo
        const a = this._anillo(); if (a) { a.visible = true; a.userData.t = 0; a.userData.racer = e.racer; a.material.color.setHex(e.tipo === 'bloqueo' ? 0x20d0d0 : 0xffffff); }
        if (pod) { if (e.tipo === 'impacto') pod.impacto(e.racer, e); else pod.bloqueo(e.racer); }
        if (this.onEvento) this.onEvento(e.tipo, e.racer, e);
      }
      if (pod && ['onda', 'ruleta', 'chorro', 'atrapa', 'rebote', 'cambio'].includes(e.tipo)) pod[e.tipo](e.tipo === 'atrapa' ? e.racer : e);
      if (e.tipo === 'activar' && e.definitivo && this.onEvento) this.onEvento('definitivo', e.racer, e);
      if (e.tipo !== 'activar') continue;
      if (pod) pod.activar(e.racer, e.slot, e.definitivo, e.racer.st.id, movimientosDe(e.racer.st.def)[e.slot]?.efecto);
      const r = e.racer, v = r.st.def.visual; if (!v) { this.tecnica(r); continue; }
      if (r.st.id === 'scary_monsters') { // N00: sin Stand fantasma aparte: el propio Diego se transforma en raptor (estadoAnim.dino)
        r._dinoHasta = Math.max(r._dinoHasta || 0, now + Math.max(1.2, e.dur || 1.2));
        const a = this._anillo(); if (a) { a.visible = true; a.userData.t = 0; a.userData.racer = r; a.material.color.setHex(v.aura); } continue;
      }
      if (r.st.id === 'twentieth_century_boy') { // R8: es una armadura que lleva Magent (la concha de abajo); sin figura fantasma gigante que tape la cámara
        const a = this._anillo(); if (a) { a.visible = true; a.userData.t = 0; a.userData.racer = r; a.material.color.setHex(v.aura); } continue;
      }
      const f = this.fig(r.st.id, v, r.st.act || 1); if (!(f.userData.t > 0.3)) { f.userData.t0 = 0; f.userData.opa = 1; } f.userData.t = Math.max(e.definitivo ? 2 : 1.2, e.dur || 1.2); f.userData.racer = r; f.userData.def = !!e.definitivo; f.userData.ataca = 0.45;
      if (this.maestro?.has(r) && !f.userData.dorada) { f.userData.dorada = true; for (const [m] of f.userData.mats || []) if (m.emissive) { m.emissive.setHex(0xffc830); m.emissiveIntensity = 0.45; } } // Y8b/R5: maestría 3 = figura con brillo dorado
      const a = this._anillo(); if (a) { a.visible = true; a.userData.t = 0; a.userData.racer = r; a.material.color.setHex(v.aura); }
      if (r.st.id === 'hey_ya' && e.valor) {
        const k = e.valor >= 1.6 ? 2 : e.valor >= 1.3 ? 1 : 0, key = 'ya' + k;
        if (!this.textos[key]) { const s = texto(['¡Suerte!', '¡Gran suerte!', '¡¡JACKPOT!!'][k], ['#ffe070', '#ffa030', '#ff4060'][k]); s.scale.set(3.4, 0.85, 1); s.visible = false; this.scene.add(s); this.extra.push(s); this.textos[key] = s; }
        for (const q of ['ya0', 'ya1', 'ya2']) if (this.textos[q]) this.textos[q].visible = false; const s = this.textos[key]; s.userData.t = 1.2; s.userData.racer = r; s.visible = true;
      }
    }
    // Figuras: fade+escala de entrada (0.25 s) y salida (0.3 s), idle flotante; junto al usuario, detrás y a la derecha
    for (const [id, f] of Object.entries(this.figs)) {
      if (f.userData.t <= 0) { f.visible = false; continue; }
      f.userData.t -= dt; const r = f.userData.racer, t = f.userData.t, tt = f.userData.t0 = (f.userData.t0 || 0) + dt;
      const k = Math.max(0.0001, Math.min(1, tt / 0.25, t / 0.3)); if (t <= 0) f.userData.t0 = 0;
      const fixed = this.reducirDestellos ? 1 : k;
      const sn = Math.sin(r.heading), cs = Math.cos(r.heading);
      f.visible = true; const of = f.userData.offset || [1.2, 0.6, 0], ox = of[0], oz = !r.ai && of[1] > 0 ? 0 : of[1]; // X2: el Stand del jugador va junto al jinete, nunca entre la cámara y él
      let vis = fixed;
      if (!r.ai && this.camara) { // X2: si la figura queda entre la cámara y el jinete (o lo tapa en pantalla), se vuelve translúcida
        const C = this.camara.position, Rx = r.x - C.x, Ry = (r.suelo || 0) + 1.5 - C.y, Rz = r.z - C.z, L2 = Rx * Rx + Ry * Ry + Rz * Rz || 1;
        const Fx = f.position.x - C.x, Fy = f.position.y + 1 - C.y, Fz = f.position.z - C.z, u = (Fx * Rx + Fy * Ry + Fz * Rz) / L2, px = Fx - Rx * u, py = Fy - Ry * u, pz = Fz - Rz * u;
        const radio = 2.4 * (f.userData.base || f.scale.x || 1), tapa = u < 1.1 && Math.hypot(px, py, pz) < radio;
        f.userData.opa = (f.userData.opa ?? 1) + ((tapa ? 0.35 : 1) - (f.userData.opa ?? 1)) * Math.min(1, dt * 8); vis = Math.min(fixed, f.userData.opa);
      }
      if (r.ai && this.camara) { const C = this.camara.position, dc = Math.hypot(f.position.x - C.x, f.position.z - C.z), obj = dc < 6 ? 0.35 : 1; f.userData.opa = (f.userData.opa ?? 1) + (obj - (f.userData.opa ?? 1)) * Math.min(1, dt * 8); vis = Math.min(fixed, f.userData.opa); } // Y6: la figura de un rival pegada a la cámara se vuelve translúcida
      const dk = f.userData.def ? 1.4 : 1, sal = Math.min(1, tt / 0.22), reb = 1 + 0.35 * Math.sin(sal * Math.PI), av = Math.sin(Math.min(1, tt / 0.5) * Math.PI) * 2.6; // sale del jinete, se pasa un poco, embiste hacia delante y vuelve
      setOpacidad(f, vis); f.position.set(r.x + cs * ox * sal * reb * dk - sn * (oz - av), (r.suelo || 0) + (r.y || 0) + (of[2] || 0) + Math.sin(now * 3) * 0.15 + (1 - k) * 0.5 + (dk - 1) * 1.2, r.z - sn * ox * sal * reb * dk - cs * (oz - av));
      f.rotation.y = r.heading + (id === 'ball_breaker' ? Math.sin(now * 3) * 0.4 : 0);
      const u = f.userData.uña; if (u) u.rotation.y = now * 25;
      f.scale.setScalar((0.3 + 0.7 * k) * dk * (f.userData.base || (f.userData.base = f.scale.x)));
    }
    if (this.maestro?.size) { // Y8b/R5/AA7: aura dorada de maestría (solo visual): doble aro dorado que gira a los pies mientras su Stand está fuera; un grupo por maestro
      this.oros ||= new Map();
      for (const r of this.maestro) {
        const f = r.st && this.figs[r.st.id === 'tusk' ? 'tusk' + (r.st.act || 1) : r.st.id], on = !!f?.visible;
        let g = this.oros.get(r);
        if (!g) { g = new THREE.Group(); for (const [ri, ro] of [[1.5, 1.75], [2.1, 2.2]]) g.add(new THREE.Mesh(new THREE.RingGeometry(ri, ro, 6, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd040, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }))); this.scene.add(g); this.extra.push(g); this.oros.set(r, g); }
        g.visible = on; if (on) { g.position.set(r.x, (r.suelo || 0) + 0.2, r.z); g.children[0].rotation.y = now * 1.5; g.children[1].rotation.y = -now; const o = (this.reducirDestellos ? 0.3 : 0.55) + 0.2 * Math.sin(now * 5); for (const c of g.children) c.material.opacity = o; }
      }
    }
    for (const a of this.aura) {
      if (!a.visible) continue;
      a.userData.t += dt; const k = a.userData.t / 0.8, r = a.userData.racer;
      if (k >= 1) { a.visible = false; continue; }
      a.position.set(r.x, 0.3 + (r.suelo || 0), r.z); a.scale.setScalar(2 + k * 6); a.material.opacity = (1 - k) * (this.reducirDestellos ? 0.35 : 1);
    }
    for (const s of Object.values(this.textos)) { if (!s.visible) continue; s.userData.t -= dt; if (s.userData.t <= 0) { s.visible = false; continue; } const r = s.userData.racer; s.position.set(r.x, (r.suelo || 0) + (r.y || 0) + 4.3 + (1.2 - s.userData.t) * 0.7, r.z); }
    // Proyectiles con forma por Stand/técnica
    this.proj.forEach((m, i) => {
      const p = S.proyectiles[i];
      const cl = this.cintas[i];
      if (!p) { m.visible = false; cl.visible = false; cl.userData.n = 0; cl.userData.c = 0; return; }
      m.visible = true;
      if (!pod) { const h = cl.userData.h, u = cl.userData, pa = cl.geometry.attributes.position.array, c = u.c; h[c * 2] = p.x ?? 0; h[c * 2 + 1] = p.z ?? 0; u.c = (c + 1) % 6; u.n = Math.min(6, u.n + 1);
        for (let j = 0; j < 6; j++) { const q = (u.c + j) % 6, src = u.n === 6 ? q : Math.min(j, u.n - 1); pa[j * 3] = h[src * 2]; pa[j * 3 + 1] = 1.8; pa[j * 3 + 2] = h[src * 2 + 1]; }
        cl.geometry.attributes.position.needsUpdate = true; cl.visible = u.n > 1 && !this.reducirDestellos; const col = p.owner.st.def?.visual?.color; if (col !== undefined) cl.material.color.setHex(col); }
      m.position.set(p.x ?? 0, this.alt(p.x ?? 0, p.z ?? 0) + 1.8 + Math.sin(now * 10) * 0.2, p.z ?? 0);
      const id = p.owner.st.id, show = KIND[id] || KIND_DEF, k = m.userData.k;
      const col = p.owner.st.def?.visual?.color; if (col !== undefined && id !== 'ball_breaker' && id !== 'wrecking_ball' && k.bola.material.color.getHex() !== col) k.bola.material.color.setHex(col); else if ((id === 'ball_breaker' || id === 'wrecking_ball') && k.bola.material.color.getHex() !== 0xc8ccd8) k.bola.material.color.setHex(0xc8ccd8);
      for (let q = 0; q < CLAVES.length; q++) k[CLAVES[q]].visible = show.includes(CLAVES[q]);
      k.disco.rotation.set(0.35, now * 24, 0); k.acero.rotation.set(now * 17, now * 11, 0); if (p.def) m.scale.setScalar(1.9); else m.scale.setScalar(1);
      if (pod) pod.proyectil(p, i, m.position.x, m.position.y, m.position.z, dt);
      k.anillos.rotation.y = now * 8; k.sats.rotation.y = now * 6; m.rotation.y = 0;
    });
    // Cuerda discontinua (Oh! Lonesome Me) y concha metálica (20th Century Boy)
    for (const r of this.race.racers) {
      const pull = !pod && r.st.efectos.find(e => e.tipo === 'pull');
      if (pull) {
        let l = this.cuerdas[r.def.id];
        if (!l) { l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineDashedMaterial({ color: 0xc08a40, dashSize: 0.8, gapSize: 0.5 })); this.scene.add(l); this.extra.push(l); this.cuerdas[r.def.id] = l; }
        const pos = l.geometry.attributes.position; pos.setXYZ(0, r.x, 2.2, r.z); pos.setXYZ(1, pull.target.x, 2.2, pull.target.z); pos.needsUpdate = true; l.computeLineDistances(); l.visible = true;
      } else if (this.cuerdas[r.def.id]) this.cuerdas[r.def.id].visible = false;
      if (r.st.id === 'twentieth_century_boy') {
        const on = r.st.efectos.some(e => e.tipo === 'invuln');
        let c = this.conchas[r.def.id];
        if (on && !c) {
          c = conchaVeinte(); // R4: armadura con casco y antenas (X2b: la del jugador translúcida para no tapar la cámara)
          if (!r.ai) c.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.28; m.material.depthWrite = false; m.material.userData.propio = true; } });
          this.scene.add(c); this.extra.push(c); this.conchas[r.def.id] = c;
        }
        if (c) { c.visible = on; c.position.set(r.x, 1.7 + (r.suelo || 0), r.z); c.rotation.y = r.heading; }
      }
    }
    this._rol(dt, now); pod?.update(dt);
  }
  // J7: efectos de rol (trampas, señuelos, fantasma, revelar, pantalla tapada). Pools perezosos y fijos.
  _rol(dt, now) {
    const S = this.race.stands, jug = this.race.racers.find(r => !r.ai) || this.race.racers[0];
    // Nube de carne
    this.nubes ||= [];
    const TR = S.trampas || [], SN = S.senuelos || [];
    TR.forEach((tr, i) => {
      let n = this.nubes[i]; if (!n) { if (i >= 8) return; n = nubeCarne(); this.scene.add(n); this.extra.push(n); this.nubes[i] = n; }
      n.visible = !this.camara || Math.hypot(this.camara.position.x - tr.x, this.camara.position.z - tr.z) > tr.r + 3.5; /* recién soltada queda justo delante de la cámara: no se dibuja hasta que se aleja */ n.position.set(tr.x, (tr.y ?? 0) + this.alt(tr.x, tr.z), tr.z); n.scale.setScalar(tr.r);
      const fin = Math.min(1, tr.t / 0.5), ini = Math.min(1, (n.userData.vivo = (n.userData.tr === tr ? n.userData.vivo : 0) + dt) / 0.3); n.userData.tr = tr;
      for (const b of n.userData.bultos) { b.position.y = b.userData.b + Math.sin(now * 2.5 + b.userData.f) * 0.06; b.scale.setScalar((0.4 + 0.6 * ini) * fin * (1 + Math.sin(now * 3 + b.userData.f) * 0.08)); }
      const enemiga = tr.owner !== jug && !(tr.owner.bando && tr.owner.bando === jug.bando), cerca = enemiga && Math.hypot(jug.x - tr.x, jug.z - tr.z) < tr.r + 25;
      n.userData.aviso.material.opacity = enemiga ? (cerca ? 0.55 + 0.45 * Math.abs(Math.sin(now * 8)) : 0.6) : 0.25;
      n.userData.aviso.material.color.setHex(enemiga ? 0xff3050 : 0xf0a0b0);
    });
    for (let i = TR.length; i < this.nubes.length; i++) this.nubes[i].visible = false;
    const avisoNube = TR.find(tr => tr.owner !== jug && !(tr.owner.bando && tr.owner.bando === jug.bando) && Math.hypot(jug.x - tr.x, jug.z - tr.z) < tr.r + 25);
    if (avisoNube) { if (!this.textos.nube) { const s = texto('¡Nube de carne!', '#ff7090', 384); s.scale.set(6, 1, 1); this.scene.add(s); this.extra.push(s); this.textos.nube = s; } const s = this.textos.nube; s.visible = true; s.userData.t = 0.1; s.userData.racer = { x: avisoNube.x, z: avisoNube.z }; }
    // Señuelos (D4C «Otro yo»): doble translúcido del dueño que se desvanece y parpadea al final
    this.dobles ||= new Map();
    for (const q of SN) {
      let d = this.dobles.get(q); if (!d) { d = doble(q.owner.def, 0x8090ff, 0.5); if (!q.owner.ai) d.userData.op *= 0.5; /* R3: el doble propio nace en el jinete y no debe taparlo */ d.rotation.y = q.owner.heading; this.scene.add(d); this.extra.push(d); this.dobles.set(q, d); }
      d.position.set(q.x, (q.owner.y ?? 0) + this.alt(q.x, q.z) + Math.sin(now * 2) * 0.05, q.z); if (d.material) d.material.opacity = d.userData.op * Math.min(1, q.t / 0.6) * (q.t < 1 ? 0.6 + 0.4 * Math.sin(now * 30) : 1);
    }
    for (const [q, d] of this.dobles) if (!SN.includes(q)) { this.scene.remove(d); d.material?.dispose(); this.extra.splice(this.extra.indexOf(d), 1); this.dobles.delete(q); }
    // Fantasma (D4C «Pasar a otro mundo»): silueta azulada desplazada que tiembla + anillos de "otro mundo"
    this.fantas ||= {};
    for (const r of this.race.racers) {
      const k = r.def.id; let f = this.fantas[k];
      if (!r.fx?.fantasma) { if (f) f.visible = false; continue; }
      if (!f) { f = new THREE.Group(); f.userData.d = [doble(r.def, 0x60c0ff, 0.35), doble(r.def, 0xff60e0, 0.25)]; f.add(...f.userData.d); f.userData.an = [0, 1].map(() => { const a = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.05, 4, 24), new THREE.MeshBasicMaterial({ color: 0xc0e0ff, transparent: true, opacity: 0.6, depthWrite: false })); a.rotation.x = Math.PI / 2; f.add(a); return a; }); this.scene.add(f); this.extra.push(f); this.fantas[k] = f; }
      f.visible = true; f.position.set(r.x, (r.y ?? 0) + (r.suelo || 0), r.z); f.rotation.y = r.heading;
      const [a, b] = f.userData.d, j = Math.sin(now * 23) * 0.18; a.position.set(j, 0, -0.3); b.position.set(-j, 0.05, -0.7);
      f.userData.an.forEach((an, i) => { const u = (now * 0.9 + i * 0.5) % 1; an.position.y = 0.3 + u * 3.8; an.material.opacity = 0.6 * (1 - u); an.scale.setScalar(1 - u * 0.3); });
    }
    // Revelar (Hey Ya! «Mira esa piedra»): solo se ve en la pantalla del que lo activa (el jugador)
    this.marcas ||= [];
    const obs = jug.fx?.revelar && this.race.rejilla ? this.race.rejilla.cerca(jug.x, jug.z, 45) : [];
    obs.slice(0, 16).forEach((o, i) => {
      let m = this.marcas[i]; if (!m) { m = marcaRevelar(); this.scene.add(m); this.extra.push(m); this.marcas[i] = m; }
      const rr = Math.max(1.2, (o.r || 1) * 1.3); m.visible = true; m.position.set(o.x, (o.y ?? 0) + this.alt(o.x, o.z), o.z);
      m.userData.aro.scale.setScalar(rr * (1 + 0.1 * Math.sin(now * 6 + i))); m.userData.fl.position.y = rr + 2.2 + Math.abs(Math.sin(now * 4 + i)) * 0.8;
    });
    for (let i = Math.min(16, obs.length); i < this.marcas.length; i++) this.marcas[i].visible = false;
    // Pantalla tapada (Nube de carne sobre el jugador): manchas rosas en media pantalla que se van retirando
    if (jug.tapado > 0) { this.tapT = Math.max(this.tapT || 0, jug.tapado); this.tapD = this.tapT; jug.tapado = 0; }
    if (typeof document !== 'undefined' && (this.tapT > 0 || this.tapEl)) {
      if (!this.tapEl) { const e = this.tapEl = document.createElement('div'); e.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;transition:none;background:radial-gradient(circle at 18% 30%,#c85068 0 1.5%,#f2a0aa 3% 12%,#c86070 13.5%,transparent 14%),radial-gradient(circle at 38% 62%,#c85068 0 1.5%,#e88894 3% 15%,#c86070 16.5%,transparent 17%),radial-gradient(circle at 12% 80%,#c85068 0 1.5%,#f6b8b8 3% 11%,#c86070 12.5%,transparent 13%),radial-gradient(circle at 46% 18%,#c85068 0 1.5%,#e07888 3% 8%,#c86070 9.5%,transparent 10%),radial-gradient(circle at 30% 45%,#c85068 0 1.5%,#f0a0a8 3% 18%,#c86070 19.5%,transparent 20%),radial-gradient(circle at 58% 85%,#c85068 0 1.5%,#ea8c98 3% 7%,#c86070 8.5%,transparent 9%)'; document.body.appendChild(e); this.extraDom = e; }
      this.tapT = Math.max(0, (this.tapT || 0) - dt); const k = this.tapD ? this.tapT / this.tapD : 0;
      this.tapEl.style.opacity = this.reducirDestellos ? Math.min(0.6, k * 2) : Math.min(0.72, k * 2); this.tapEl.style.transform = `translateX(${-(1 - Math.min(1, k * 1.5)) * 60}%)`;
      if (this.tapT <= 0) this.tapEl.style.opacity = 0;
    }
  }
}
