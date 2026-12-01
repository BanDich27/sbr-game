import * as THREE from 'three';
// Peligros de antagonistas (spec stands.md §Peligros): Catch the Rainbow (gotas) y Mandom (rebobinar 6 s, una vez).
const P = new THREE.Vector3(), T = new THREE.Vector3();
export class Hazards {
  constructor(race) {
    this.race = race; const st = race.track.stage; this.tipo = st.peligro; this.zona = st.zona; this.drops = []; this.hist = []; this.hecho = false; this.flash = 0; this.acc = 0;
    this.moviles = []; this.ev = (st.eventos || [])[0] || null; this.estampidas = 0; this.tren = (st.eventos || []).find(x => x.tipo === 'tren') || null; this.trenEst = 0; this.trenT = 0; this.trenes = 0; this.trenProx = 0; this.proxima = 0; this.tiempo = 0; this.aviso = null; this.cdMov = new Map();
    if (this.ev?.tipo === 'carruajes') this.iniciaCarruajes();
    if (this.tipo === 'catch_the_rainbow' || this.tipo === 'desprendimientos') { // F6: gotas (montaña) o rocas caídas (desierto)
      let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0, n = this.tipo === 'desprendimientos' ? 24 : 40; i < n; i++) {
        const t = this.zona[0] + rnd() * (this.zona[1] - this.zona[0]), off = (rnd() - 0.5) * (race.track.sinCamino ? race.track.stage.anchoMapa - 80 : race.track.ancho); // N1g: gotas/rocas por todo el ancho
        race.track.pointAt(t, P); race.track.tangentAt(t, T);
        this.drops.push({ x: P.x - T.z * off, z: P.z + T.x * off, cd: 0 });
      }
    }
    if (this.tipo === 'mandom') { const tm = (this.zona[0] + this.zona[1]) / 2; race.track.pointAt(tm, P); race.track.tangentAt(tm, T); this.clock = { x: P.x, z: P.z, tx: T.x, tz: T.z, ancho: race.track.ancho || 14 }; }
  }
  // F6b: carruajes en sentido contrario (tc decrece de zona[1] a zona[0] y vuelve a empezar).
  iniciaCarruajes() {
    const [a, b] = this.ev.zona, n = 5;
    for (let i = 0; i < n; i++) this.moviles.push({ tipo: 'carruaje', tc: b - (b - a) * (i / n), x: 0, z: 0, vx: 0, vz: 0, r: 2.2 });
    this.posicionaCarruajes(0);
  }
  posicionaCarruajes(dt) {
    const tr = this.race.track, [a, b] = this.ev.zona, V = 8;
    for (const m of this.moviles) {
      if (m.tipo !== 'carruaje') continue;
      m.tc -= V * dt / tr.length; if (m.tc < a) m.tc = b;
      tr.pointAt(m.tc, P); tr.tangentAt(m.tc, T);
      m.x = P.x - T.z * tr.ancho / 4; m.z = P.z + T.x * tr.ancho / 4; m.vx = -T.x * V; m.vz = -T.z * V;
    }
  }
  // F6b: estampida de bisontes que cruza el camino cuando el líder se acerca a la franja.
  lanzaEstampida() {
    const tr = this.race.track, [a, b] = this.ev.zona; let seed = 97 + this.estampidas * 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = 8 + Math.floor(rnd() * 5), tm = (a + b) / 2, dir = this.estampidas % 2 ? -1 : 1; this.aviso = 'estampida'; this.nAvisos = (this.nAvisos || 0) + 1;
    tr.pointAt(tm, P); tr.tangentAt(tm, T); const cxE = tr.sinCamino ? (rnd() - 0.5) * 280 : 0; // N1g: sin camino la manada cruza por un punto cualquiera del ancho
    for (let i = 0; i < n; i++) {
      const along = (rnd() - 0.5) * 60, lat = -dir * (40 + rnd() * 10);
      this.moviles.push({ tipo: 'bisonte', x: cxE + P.x + T.x * along - T.z * lat, z: P.z + T.z * along + T.x * lat, vx: -T.z * 9 * dir, vz: T.x * 9 * dir, r: 1.8, vida: 11 });
    }
    this.estampidas++; this.proxima = this.tiempo + 25;
  }
  // S5: tren de vapor. Aviso (3 s, silbato) -> 6 vagones cruzan el camino a 30 u/s con huecos de 4 u (se pueden saltar); aturde 2 s.
  updateTren(dt) {
    const tr = this.race.track, [a, b] = this.tren.zona, tm = (a + b) / 2, lider = Math.max(...this.race.racers.map(r => r.t));
    if (this.trenEst === 0 && this.trenes < 2 && this.tiempo >= this.trenProx && lider >= a - 0.06 && lider <= b + 0.02) { this.trenEst = 1; this.trenT = 3; this.aviso = 'tren'; this.nAvisos = (this.nAvisos || 0) + 1; }
    else if (this.trenEst === 1 && (this.trenT -= dt) <= 0) {
      this.trenEst = 0; this.trenes++; this.trenProx = this.tiempo + 20; tr.pointAt(tm, P); tr.tangentAt(tm, T);
      for (let i = 0; i < 6; i++) { const s = -120 - i * 10; this.moviles.push({ tipo: 'vagon', x: P.x - T.z * s, z: P.z + T.x * s, vx: -T.z * 30, vz: T.x * 30, r: 3.2, vida: 11, stun: 2 }); }
    }
  }
  updateMoviles(dt) {
    this.tiempo += dt; if (this.tren) this.updateTren(dt);
    if (this.ev.tipo === 'estampida') {
      const lider = Math.max(...this.race.racers.map(r => r.t));
      if (this.estampidas < 2 && this.tiempo >= this.proxima && lider >= this.ev.zona[0] - 0.04 && lider <= this.ev.zona[1]) this.lanzaEstampida();
    } else { this.posicionaCarruajes(dt); if (!this.nAvisos && Math.max(...this.race.racers.map(r => r.t)) >= this.ev.zona[0] - 0.05) { this.aviso = 'carruajes'; this.nAvisos = 1; } }
    for (const m of this.moviles) if (m.vida !== undefined) { m.x += m.vx * dt; m.z += m.vz * dt; m.vida -= dt; } // móviles con vida propia (bisontes, vagones)
    this.moviles = this.moviles.filter(m => m.vida === undefined || m.vida > 0);
    for (const [r, c] of this.cdMov) if ((this.cdMov.set(r, c - dt), c - dt <= 0)) this.cdMov.delete(r);
    for (const m of this.moviles) for (const r of this.race.racers) {
      if (r.fx.invuln || (r.y || 0) > 0.5 || this.cdMov.has(r) || Math.hypot(r.x - m.x, r.z - m.z) > m.r) continue;
      this.race.stands.add(r, { tipo: 'stun', restante: m.stun || 0.8 }); r.speed *= 0.4; this.cdMov.set(r, 1.5);
    }
  }
  update(dt) {
    const R = this.race.racers;
    if (this.ev) this.updateMoviles(dt);
    for (const d of this.drops) {
      d.cd = Math.max(0, d.cd - dt);
      if (d.cd > 0) continue;
      for (const r of R) if (Math.hypot(r.x - d.x, r.z - d.z) < 2.2 && !r.fx.invuln) {
        this.race.stands.add(r, { tipo: 'speedMult', restante: this.tipo === 'desprendimientos' ? 1.5 : 1, v: this.tipo === 'desprendimientos' ? 0.4 : 0.5 }); d.cd = 2; break;
      }
    }
    if (this.tipo === 'mandom') {
      this.acc += dt;
      if (this.acc >= 0.1) {
        this.acc = 0; this.hist.push(R.map(r => ({ x: r.x, z: r.z, heading: r.heading, t: r.t, hint: r.hint, stamina: r.stamina })));
        if (this.hist.length > 61) this.hist.shift();
      }
      if (!this.hecho && Math.max(...R.map(r => r.t)) >= this.zona[0] && this.hist.length > 0) {
        this.hecho = true; const snap = this.hist[0];
        R.forEach((r, i) => Object.assign(r, snap[i]));
        this.flash = 1; this.race.stands.events.push({ tipo: 'mandom' });
      }
    }
    this.flash = Math.max(0, this.flash - dt / 1.2);
  }
}

// S5/QA-18: deriva del viento lateral de la tormenta (rad); 0 si no está activo o con reducirDestellos.
export function derivaViento(dt, activo, reducir) { return activo && !reducir ? 0.15 * dt : 0; }
