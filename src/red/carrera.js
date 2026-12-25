// CARRERA EN RED: cada persona simula a su jinete; los de la IA (y los de quien se desconecte) los simula la primera persona de la lista que siga viva.
// · Posiciones: 10 fotos por segundo; entre foto y foto se adelanta la posición por velocidad y se corrige suave.
// · Poderes: se avisa de cada activación y todos la reproducen. El daño lo decide quien ataca («lo que ves es lo que pasa») y se lo manda a la víctima.
// · Reloj: todos se ajustan al del anfitrión, así que la salida es a la vez y los tiempos se pueden comparar.
import { RACERS } from '../data/racers.js';
import { ganarSpin } from '../stands/standSystem.js';
import { estimarTiempo } from '../race/race.js';
export const CADA = 0.1, VIVO = 4, CUENTA = 5, ESPERA_CARGA = 45, CIERRE = 60;
const F = { stun: 1, sprint: 2, cansado: 4, fin: 8, fantasma: 16 }, ang = a => Math.atan2(Math.sin(a), Math.cos(a)), R = (v, d) => { const k = 10 ** d; return Math.round((v || 0) * k) / k; }, num = (...v) => v.every(Number.isFinite), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const IDX = Object.fromEntries(RACERS.map((r, i) => [r.id, i])), EFECTOS = ['stun', 'speedMult', 'turn'];

export class RedCarrera {
  constructor({ sala, reloj = () => Date.now() / 1000 }) {
    Object.assign(this, { sala, canal: sala.canal, id: sala.id, reloj }); this.n = sala.E.partida; this.T = null; this.fin = null; this.finAplicado = false; this.desfase = 0; this.rtt = Infinity; this.listos = new Set(); this.yoListo = 0; this.fotos = new Map(); this.golpes = new Map(); this.tFoto = 0; this.tPing = 0; this.nPing = 0;
    this.personas = new Map(sala.E.jugadores.map(j => [j.corredor, j])); this.fuente = null; this.race = null; this.ultima = new Map(sala.E.jugadores.map(j => [j.id, reloj()])); this.recolocado = false;
  }
  ahora() { return this.reloj() + this.desfase; }
  tiempo() { return this.T === null ? 0 : Math.max(0, this.ahora() - this.T); }
  // Engancha la carrera: pone nombres, la parrilla (igual para todos) y quién mueve a quién.
  conectar(race, orden) {
    this.race = race; race.red = this; const n = race.racers.length;
    for (const r of race.racers) { const k = orden.indexOf(r.def.id), p = this.personas.get(r.def.id); r.apodo = p?.nombre; r.persona = p?.id ?? null; r.piedad = r === race.racers[0] || !!p; r.x = ((k % 6) - (Math.min(6, n) - 1) / 2) * 7; r.z = -6 * Math.floor(k / 6); r._red = null; }
    this.porIdx = new Map(race.racers.map(r => [IDX[r.def.id], r])); this.reparte();
  }
  vive(id) { return id === this.id || (!this.sala.idos.has(id) && (this.T === null || this.reloj() - (this.ultima.get(id) ?? -1e9) < VIVO || this.tiempo() < VIVO)); }
  dueño(r) { if (r.persona && this.vive(r.persona)) return r.persona; return this.sala.E.jugadores.find(j => this.vive(j.id))?.id ?? this.id; }
  reparte() { for (const r of this.race.racers) { const antes = r.remoto; r.remoto = r !== this.race.racers[0] && this.dueño(r) !== this.id; if (antes && !r.remoto) { r._red = null; r.dirMov = r.heading; r.der = null; r.turbo = null; if (r.ai) { r.ai.nodos = undefined; r.ai.linea = null; } } } }
  // ---- salida ----
  listo() { if (!this.yoListo) this.yoListo = this.reloj(); this.listos.add(this.id); }
  faltan() { return this.sala.E.jugadores.filter(j => !this.listos.has(j.id) && !this.sala.idos.has(j.id)); }
  latido() { // una vez por segundo (también con la pestaña en segundo plano)
    this.sala.late(); if (this.yoListo && this.T === null) this.canal.enviar({ k: 'listo', n: this.n });
    if (!this.sala.mando()) return;
    if (this.T === null && this.yoListo && (!this.faltan().length || this.reloj() - this.yoListo > ESPERA_CARGA)) this.T = this.ahora() + CUENTA;
    if (this.T !== null) { if (!this.fin && this.cerrada()) this.fin = this.acta(); this.canal.enviar({ k: 'T', n: this.n, T: R(this.T, 3), fin: this.fin }); }
  }
  pings() { const h = this.sala.anfitrion(); if (h === this.id || !h || this.reloj() < this.tPing) return; this.tPing = this.reloj() + (++this.nPing < 8 ? 0.4 : 6); this.canal.enviar({ k: 'q', a: h, t: this.reloj() }); }
  // Antes de cada paso de la carrera.
  antesPaso() {
    this.pings(); const race = this.race; this.reparte();
    if (race.state === 'cuenta') { race.count = this.T === null ? 9 : Math.max(1e-4, this.T - this.ahora()); if (race.count > 3.99) race.count = 3.99 + 0.06; }
  }
  despuesPaso() {
    const race = this.race, yo = race.racers[0]; if (race.state === 'cuenta') return;
    if (race.state === 'carrera') { const d = this.tiempo() - race.time; race.time += Math.abs(d) > 0.25 ? d : d * 0.05; }
    if (!this.recolocado) { // quien vuelve a entrar a mitad de carrera sigue desde donde iba su jinete
      const f = this.fotos.get(yo); if (this.tiempo() < 4) this.recolocado = true; else if (f) { this.recolocado = true; Object.assign(yo, { x: f.x, z: f.z, heading: f.h, dirMov: f.h, speed: f.v }); } else if (this.tiempo() > 12) this.recolocado = true; }
    const t = this.reloj(); if (t >= this.tFoto) { this.tFoto = t + CADA; this.manda(); }
  }
  manda() {
    const l = []; for (const r of this.race.racers) if (!r.remoto) l.push([IDX[r.def.id], R(r.x, 2), R(r.z, 2), R(ang(r.heading), 3), R(ang(r.dirMov), 3), R(r.speed, 2), R(r.y, 2), R(r.t, 5), R(r.restante, 1), (r.fx.stun ? F.stun : 0) | (r.sprinting ? F.sprint : 0) | (r.exhausted ? F.cansado : 0) | (r.finished ? F.fin : 0) | (r.fx.fantasma ? F.fantasma : 0), r.turbo ? r.turbo.nivel || 1 : 0, R(r.derVis, 2), r.finished ? R(r.time, 3) : 0]);
    const m = { k: 's', n: this.n, t: R(this.ahora(), 3), r: l };
    if (this.golpes.size) { m.g = [...this.golpes].map(([o, g]) => [IDX[o.def.id], IDX[g.de.def.id], R(g.dx, 2), R(g.dz, 2), R(g.v, 3), g.abs || 0, g.e]); this.golpes.clear(); }
    this.canal.enviar(m);
  }
  // Mueve a un corredor que simula otra persona.
  mover(r, dt) {
    const f = this.fotos.get(r); if (!f) return; const at = clamp(this.ahora() - f.t, 0, 0.45), tx = f.x + Math.sin(f.d) * f.v * at, tz = f.z + Math.cos(f.d) * f.v * at, e = Math.hypot(tx - r.x, tz - r.z);
    if (!r._red || e > 22) { r.x = tx; r.z = tz; r.heading = f.h; r._red = true; } else { const k = 1 - Math.exp(-9 * dt); r.x += Math.sin(f.d) * f.v * dt; r.z += Math.cos(f.d) * f.v * dt; r.x += (tx - r.x) * k; r.z += (tz - r.z) * k; r.heading += ang(f.h - r.heading) * k; }
    r.dirMov = f.d; r.speed = f.v; r.y += (f.y - r.y) * Math.min(1, 14 * dt); if (r.y < 0.02) r.y = 0; const T = this.race.track; if (T.relieve) r.suelo += (T.relieve.altura(r.x, r.z) - r.suelo) * Math.min(1, dt / 0.12);
    r.t = Math.min(1, f.pt + f.v * at / Math.max(1, T.length)); r.restante = Math.max(0, f.re - f.v * at); r.sprinting = !!(f.b & F.sprint); r.exhausted = !!(f.b & F.cansado); r.derVis = f.dv; r.turbo = f.tu ? { v: 1, t: 0.2, dur: 0.5, nivel: f.tu } : null; if (r.ai) r.ai.giro = 0;
    if (f.b & F.stun) r.fx.stun = true; if (f.b & F.fantasma) r.fx.fantasma = true; if (f.b & F.fin && !this.finAplicado) { r.finished = true; r.estimado = false; r.time = f.fin; }
  }
  // ---- poderes ----
  activa(r, slot) { if (this.fuera || r.remoto) return; this.canal.enviar({ k: 'a', n: this.n, r: IDX[r.def.id], s: slot, h: R(r.aim ?? r.heading, 3) }); }
  // Contexto de quién está atacando: permite separar lo que decide este aparato de lo que decide otro.
  con(src, fn) {
    if (this.fuente || !src) return fn(); this.fuente = src; const L = this.race.racers.filter(r => r !== src && !!r.remoto !== !!src.remoto), A = L.map(r => [r.x, r.z, r.speed, r.heading, r.t, r.hint]);
    try { return fn(); } finally {
      this.fuente = null; for (let i = 0; i < L.length; i++) { const r = L[i], a = A[i];
        if (src.remoto) { [r.x, r.z, r.speed, r.heading, r.t, r.hint] = a; } // ataca otro: a los míos no les toca nada hasta que llegue su aviso
        else if (r.x !== a[0] || r.z !== a[1] || r.speed !== a[2]) { const g = this.apunta(r, src), dx = r.x - a[0], dz = r.z - a[1]; if (Math.hypot(dx, dz) > 12) g.abs = [R(r.x, 1), R(r.z, 1), R(r.heading, 2)]; else { g.dx += dx; g.dz += dz; } if (a[2] > 1 && !g.abs) g.v *= clamp(r.speed / a[2], 0, 1.5); } }
    }
  }
  apunta(o, de) { let g = this.golpes.get(o); if (!g) this.golpes.set(o, g = { de, dx: 0, dz: 0, v: 1, e: [] }); g.de = de; return g; }
  permite(r) { return !(this.fuente && this.fuente.remoto && !r.remoto && r !== this.fuente); }
  sumado(r, e) { if (this.fuente && !this.fuente.remoto && r.remoto && EFECTOS.includes(e.tipo)) this.apunta(r, this.fuente).e.push([e.tipo, R(e.restante, 2), e.v === undefined ? 0 : R(e.v, 3)]); }
  parte(p, ladron) { if (!ladron.remoto) this.canal.enviar({ k: 'z', n: this.n, i: this.race.partes.indexOf(p), r: IDX[ladron.def.id] }); }
  encaja([io, ide, dx, dz, v, abs, efectos]) {
    const race = this.race, r = this.porIdx.get(io), de = this.porIdx.get(ide); if (!r || !de || r.remoto || !de.remoto || r.finished || race.state !== 'carrera' || !Array.isArray(efectos) || !num(dx, dz, v)) return; const S = race.stands;
    if (r.fx.invuln) { if (efectos.length && r.st.efectos.some(x => x.bloqueo)) S.bloqueo(r); return; }
    let dio = false; for (const e of efectos.slice(0, 6)) { if (!Array.isArray(e) || !EFECTOS.includes(e[0]) || !num(e[1], e[2])) continue; if (S.add(r, { tipo: e[0], restante: clamp(e[1], 0, 4), ...(e[0] === 'stun' ? {} : { v: clamp(e[2], 0.3, 1.3) }) }) && e[0] === 'stun') dio = true; }
    const muro = (x, z) => race.track.relieve?.muro?.(x, z);
    if (Array.isArray(abs) && num(...abs) && abs.length === 3) { if (!muro(abs[0], abs[1])) { r.x = abs[0]; r.z = abs[1]; r.heading = r.dirMov = abs[2]; } } else { const nx = r.x + clamp(dx, -8, 8), nz = r.z + clamp(dz, -8, 8); if (!muro(nx, nz)) { r.x = nx; r.z = nz; } }
    if (dio) { r.speed *= clamp(v, 0.2, 1); S.events.push({ tipo: 'impacto', racer: r, por: de, melee: true }); } else if (v > 1) r.speed *= clamp(v, 1, 1.2);
  }
  // ---- mensajes ----
  recibe(m) {
    this.ultima.set(m.de, this.reloj());
    if (m.k === 'q' && m.a === this.id && num(m.t)) return void this.canal.enviar({ k: 'r', a: m.de, t: m.t, h: this.ahora() });
    if (m.k === 'r' && m.a === this.id && num(m.t, m.h)) { const v = this.reloj() - m.t; if (v >= 0 && v < this.rtt + 0.01) { this.rtt = v; this.desfase = m.h + v / 2 - this.reloj(); } return; }
    if (m.n !== this.n) return; const race = this.race;
    if (m.k === 'listo') { this.listos.add(m.de); return; }
    if (m.k === 'T' && m.de === this.sala.anfitrion() && num(m.T)) { if (this.T === null) this.T = m.T; if (Array.isArray(m.fin) && !this.fin) this.fin = m.fin; return; }
    if (!race) return;
    if (m.k === 's' && Array.isArray(m.r) && num(m.t)) {
      for (const a of m.r) { if (!Array.isArray(a) || !num(...a) || a.length < 13) continue; const r = this.porIdx.get(a[0]); if (!r) continue; if (r === race.racers[0] ? this.recolocado : (!r.remoto || this.dueño(r) !== m.de)) continue; const v = this.fotos.get(r); if (v && v.de === m.de && v.t >= m.t) continue; this.fotos.set(r, { de: m.de, t: Math.min(m.t, this.ahora()), x: a[1], z: a[2], h: a[3], d: a[4], v: clamp(a[5], -5, 90), y: a[6], pt: clamp(a[7], 0, 1), re: a[8], b: a[9] | 0, tu: clamp(a[10], 0, 3), dv: a[11], fin: a[12] }); }
      if (Array.isArray(m.g)) for (const g of m.g) if (Array.isArray(g) && this.dueño(this.porIdx.get(g[1]) || {}) === m.de) this.encaja(g);
    } else if (m.k === 'a' && race.state === 'carrera') { const r = this.porIdx.get(m.r); if (r?.remoto && this.dueño(r) === m.de && num(m.h) && [0, 1, 2, 3].includes(m.s)) race.stands.ajena(r, m.s, m.h); }
    else if (m.k === 'z') { const p = race.partes[m.i], r = this.porIdx.get(m.r); if (p && r && r.remoto && p.dueño !== r) { if (p.dueño) p.dueño.partes = Math.max(0, p.dueño.partes - 1); p.dueño = r; r.partes = (r.partes || 0) + 1; } }
  }
  // ---- final ----
  enPista() { return this.race.racers.filter(r => r.persona && !r.finished && this.vive(r.persona)); } // personas que aún corren
  quedan() { const t = this.race.racers.filter(r => r.persona && r.finished).map(r => r.time); return t.length ? Math.max(0, Math.min(...t) + CIERRE - this.tiempo()) : null; }
  cerrada() { const q = this.race ? this.quedan() : null; return q !== null && (q <= 0 || !this.enPista().length); }
  acta() { // clasificación oficial: la escribe el anfitrión y todos muestran la misma
    const race = this.race, ahora = this.tiempo(); return race.racers.map(r => [IDX[r.def.id], r.finished ? 1 : 0, R(r.finished ? r.time : Math.max(ahora + 0.1, estimarTiempo(ahora, r, race.track.length)), 3), r.partes || 0, r.sprintPts || 0, r.sprintsOro || 0]);
  }
  aplicaFin() { // devuelve true la primera vez
    if (!this.fin || this.finAplicado || !this.race) return false; this.finAplicado = true; const race = this.race; if (race.state !== 'resultados') race.cerrar();
    for (const a of this.fin) { if (!Array.isArray(a) || !num(...a)) continue; const r = this.porIdx.get(a[0]); if (!r) continue; r.finished = !!a[1]; r.estimado = !a[1]; r.time = a[2]; r.partes = a[3]; r.sprintPts = a[4]; r.sprintsOro = a[5]; } return true;
  }
}
