// JEFES (encuentros de Stand). Puro, sin Three. El jefe cae del cielo delante de ti y galopa contigo: no te libras dejándolo atrás ni se queda en un rincón.
//   · Va unos 23 u por delante, haciendo eses. Si algo le corta el paso (sierra, tajo, casas) lo salta.
//   · Cada pocos segundos se cansa y se queda a tu alcance: es el momento de darle.
//   · Se le hace daño con CUALQUIER poder o embistiéndole con turbo. Sus ataques se ven venir (marcas en el suelo, cargas, disparos en abanico).
import { ganarSpin } from '../stands/standSystem.js';
import { vmaxDe, estilo, sumarHerradura } from './flujo.js';
export const JEFES = {
  blackmore: { nombre: 'Blackmore', stand: 'Catch the Rainbow', vida: 4, color: 0x6ab4ff, ataque: 'Lluvia que cae a plomo: sal de los círculos' },
  ringo: { nombre: 'Ringo Roadagain', stand: 'Mandom', vida: 4, color: 0xe0609a, ataque: 'Tres disparos seguidos: cambia de lado' },
  d4c: { nombre: 'Valentine de otro mundo', stand: 'D4C', vida: 6, color: 0x7a9aff, ataque: 'Copias, cambios de sitio y una carga' },
  sandman: { nombre: 'Sandman', stand: 'In a Silent Way', vida: 4, color: 0xf0a840, ataque: 'Cuchillas de sonido en abanico' },
};
export const RITMO = { lejos: 19, cerca: 6.5, ciclo: 8, cansado: 3, dura: 28, turbo: 4 };
const giraHacia = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k);
export class Jefe {
  constructor(race, id) {
    const J = JEFES[id]; this.race = race; this.id = id; this.jefe = true; this.estado = 'espera'; this.def = { id: 'jefe_' + id, nombre: J.nombre, stats: { velocidad: 1, resistencia: 1, manejo: 1 }, stand: null, tecnica: null, look: {} }; this.ficha = J;
    this.vidaMax = this.vida = J.vida; this.inv = 0; this.cola = []; this.marcas = []; this.clones = []; this.timer = 1.8; this.edad = 0; this.fase = 0; this.vj = 20; this.dj = 0; this.doble = 0; this.nAtaque = 0; this.duro = this.calma = 1;
    race.stands.init(this); this.st = { id: 'jefe', def: { visual: { color: J.color } }, cd: 0, cds: [0, 0, 0], efectos: [], ars: [], act: 1 };
    Object.assign(this, { x: 0, z: 0, y: 0, suelo: 0, heading: 0, dirMov: 0, speed: 0, hint: 0, t: 0, stamina: 1, finished: false, eliminado: false }); this.tBase = race.track.stage.jefeT ?? 0.5;
  }
  get radio() { return 2; }
  aviso(texto) { this.race.stands.events.push({ tipo: 'jefeAviso', racer: this, texto }); }
  libre(x, z) { const T = this.race.track, L = T.limites; return !(L && (x < L.xMin + 3 || x > L.xMax - 3 || z > L.zMax - 3)) && !T.relieve?.muro?.(x, z) && !this.race.rejilla?.cerca(x, z, 1.4).some(o => !o.bajo); }
  cansado() { return this.id === 'd4c' ? this.edad % 9 >= 7 : this.fase % RITMO.ciclo > RITMO.ciclo - RITMO.cansado; }
  empieza(pl) {
    const D = { facil: -1, dificil: 2 }[this.race.dificultad || 'normal'] || 0; this.vidaMax = this.vida = Math.max(3, this.ficha.vida + D * (this.id === 'd4c' ? 1 + (D < 0) : 1)); this.estado = 'activo'; this.vj = Math.max(12, pl.speed); this.dj = this.heading = this.dirMov = pl.dirMov ?? pl.heading; this.tFin = RITMO.dura; const dif = this.race.dificultad || 'normal'; this.duro = (!this.race.finAlJefe && this.vidaMax > 4 ? 0.6 : 1) * (this.race.finAlJefe ? { facil: 0.7, normal: 1, dificil: 1.15 }[dif] : { facil: 0.4, normal: 0.65, dificil: 1 }[dif]); this.calma = (this.race.finAlJefe ? 1 : 1.2) * { facil: 1.45, normal: 1.1, dificil: 1 }[dif]; /* en plena etapa el jefe molesta, pero no te cuesta la carrera */
    const [x, z] = this.sitio(pl, RITMO.lejos + 14, 0); this.x = x; this.z = z; this.salto = { x0: x, z0: z, x1: x, z1: z, k: 0.5, T: 1.5, h: 26 }; this.y = 26; this.race.stands.events.push({ tipo: 'jefe', id: this.id, fase: 'inicio', racer: pl });
  }
  sitio(pl, G, lat) { const s = Math.sin(this.dj), c = Math.cos(this.dj); for (const [g, l] of [[0, 0], [0, 6], [0, -6], [8, 0], [-7, 0], [8, 10], [8, -10], [16, 0], [-7, 9], [-7, -9], [26, 0], [0, 16], [0, -16], [36, 0]]) { const x = pl.x + s * (G + g) + c * (lat + l), z = pl.z + c * (G + g) - s * (lat + l); if (this.libre(x, z)) return [x, z]; } return [pl.x + s * 6, pl.z + c * 6]; }
  saltar(x, z, h = 7) { const d = Math.hypot(x - this.x, z - this.z); this.salto = { x0: this.x, z0: this.z, x1: x, z1: z, k: 0, T: Math.max(0.65, d / 60), h: h + d * 0.08 }; }
  dañar(n) {
    if (this.estado !== 'activo' || this.inv > 0) return false; const race = this.race, pl = race.racers[0];
    this.vida -= n * (this.doble > 0 ? 2 : 1); this.inv = 1;
    if (this.vida <= 0) {
      this.vida = 0; this.estado = 'derrotado'; this.marcas = []; this.clones = []; (race.partes ||= []).push({ x: this.x, z: this.z, r: 5, dueño: null, poder: 'corazon', extra: true });
      ganarSpin(pl, 0.5); for (let i = 0; i < 5; i++) sumarHerradura(pl); pl.jefes = (pl.jefes || 0) + 1; race.stands.events.push({ tipo: 'jefe', id: this.id, fase: 'derrota', racer: pl, x: this.x, z: this.z });
    } else { race.stands.events.push({ tipo: 'jefeGolpe', racer: this, vida: this.vida }); this.tras = 0.75; this.cola = [];
      if (this.id === 'ringo' && !this.rebobino && this.vida <= this.vidaMax / 2) { this.rebobino = true; this.vida = Math.min(this.vidaMax, this.vida + 1); this.aviso('¡SEIS SEGUNDOS ATRÁS!'); } }
    return true;
  }
  mover(dt, pl, G, lat, extra = 14) {
    const T = this.race.track, x0 = this.x, z0 = this.z;
    if (this.salto) { const q = this.salto; q.k = Math.min(1, q.k + dt / q.T); this.x = q.x0 + (q.x1 - q.x0) * q.k; this.z = q.z0 + (q.z1 - q.z0) * q.k; this.y = 4 * q.h * q.k * (1 - q.k); if (q.k >= 1) { this.salto = null; this.y = 0; this.race.stands.events.push({ tipo: 'jefeCae', racer: this, x: this.x, z: this.z }); } }
    else { const [tx, tz] = this.sitio(pl, G, lat), dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz) || 1e-6, vm = (this.fx.stun ? this.vj * 0.35 : this.vj + extra) * dt, s = Math.min(d * Math.min(1, dt * 4) + (this.fx.stun ? 0 : this.vj * dt * 0.6), vm, d), nx = this.x + dx / d * s, nz = this.z + dz / d * s; if (d > 44 || !this.libre(nx, nz)) this.saltar(tx + Math.sin(this.dj) * this.vj * 0.7, tz + Math.cos(this.dj) * this.vj * 0.7); else { this.x = nx; this.z = nz; } if (this.salto && !this.libre(this.salto.x1, this.salto.z1)) { this.salto.x1 = tx; this.salto.z1 = tz; } }
    const vx = (this.x - x0) / dt, vz = (this.z - z0) / dt, v = Math.hypot(vx, vz); this.speed += (Math.min(45, v) - this.speed) * Math.min(1, dt * 6); if (v > 3) { this.dirMov = Math.atan2(vx, vz); this.heading = giraHacia(this.heading, this.dirMov, dt * 7); } this.t = Math.min(1, pl.t + G / T.length); void T;
  }
  disparar(pl, n, abanico, vel, stun, extra = {}) { stun *= this.duro; const base = Math.atan2(pl.x - this.x, pl.z - this.z); for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * abanico; this.race.stands.proyectiles.push({ owner: this, id: 'jefe', x: this.x, z: this.z, vx: Math.sin(a) * vel, vz: Math.cos(a) * vel, recorrido: 0, alcance: 80, radio: 1.4, stun, homing: false, rebotes: 0, ...extra }); } }
  marcar(x, z, r, t) { this.marcas.push({ x, z, r, t, dura: t }); this.race.stands.events.push({ tipo: 'jefeMarca', racer: this, x, z, r, t }); }
  update(dt) {
    const race = this.race, pl = race.racers[0]; if (this.estado === 'derrotado' || this.estado === 'superado' || !pl) return;
    if (this.estado === 'espera') { const L = race.track.stage.largo, z = race.track.sinCamino && L ? (race.finAlJefe ? 90 : Math.min(this.tBase, 0.74) * L - 40) : null; if (!pl.finished && (z !== null ? pl.z > z && pl.z < z + 400 : pl.t > this.tBase - 0.03) && !pl._vuelo) this.empieza(pl); return; }
    if (pl.finished) { this.estado = 'superado'; return; }
    this.inv = Math.max(0, this.inv - dt); this.doble = Math.max(0, this.doble - dt); this.fase += dt; this.edad += dt / this.calma * (this.vida <= this.vidaMax / 2 ? 1.2 : 1); if (this.tras > 0) this.tras -= dt;
    if (!race.finAlJefe && (this.tFin -= dt) <= 0) { this.estado = 'superado'; this.marcas = []; this.clones = []; race.stands.events.push({ tipo: 'jefe', id: this.id, fase: 'huye', racer: pl, x: this.x, z: this.z }); return; }
    this.vj += (Math.min(Math.max(6, pl.speed), vmaxDe(pl.def) * 1.12) - this.vj) * Math.min(1, dt * 0.9); this.dj = giraHacia(this.dj, pl.dirMov ?? pl.heading, dt * 2.2);
    const c = this.edad % 9, carga = this.id === 'd4c' && c >= 5 && c < 7 && !this.cargaHecha, can = this.cansado(), G = this.tras > 0 ? 11 : carga ? 0 : can ? RITMO.cerca : RITMO.lejos;
    if (can !== this._can) { this._can = can; if (can) race.stands.events.push({ tipo: 'jefeCansado', racer: this }); }
    this.mover(dt, pl, G, carga ? 0 : Math.sin(this.fase * 1.15) * (can ? 3.5 : 6) + (can ? 0 : 3.5 * Math.sign(Math.sin(this.fase * 1.15) || 1)), carga ? 26 : 14);
    // contacto: con turbo le das tú; si te carga él, te frena
    const d = Math.hypot(pl.x - this.x, pl.z - this.z);
    if (d < RITMO.turbo && this.y < 2.5 && !(pl.y > 3)) { const nx = (pl.x - this.x) / (d || 1), nz = (pl.z - this.z) / (d || 1); if (d < 2.2) { pl.x += nx * (2.2 - d) * 0.5; pl.z += nz * (2.2 - d) * 0.5; }
      if (pl.turbo && !pl.turbo.suave && this.dañar(1)) { race.stands.add(this, { tipo: 'stun', restante: 0.7 }); pl.spinPend = (pl.spinPend || 0) + estilo(pl, 'golpe'); race.stands.events.push({ tipo: 'impacto', racer: this, por: pl, melee: true }); this.cargaHecha = carga; }
      else if (carga) { this.cargaHecha = true; if (!pl.fx?.invuln && !(this.inv > 0)) { race.stands.add(pl, { tipo: 'stun', restante: 0.7 * this.duro }); pl.speed *= 1 - 0.5 * this.duro; race.stands.events.push({ tipo: 'impacto', racer: pl, por: this, melee: true }); } } }
    if (c < 5) this.cargaHecha = false;
    this.marcas = this.marcas.filter(q => { if ((q.t -= dt) > 0) return true; race.stands.events.push({ tipo: 'jefeEstalla', racer: this, x: q.x, z: q.z, r: q.r }); if (Math.hypot(pl.x - q.x, pl.z - q.z) < q.r + 0.5 && !(pl.y > 1.6) && !pl.fx?.invuln) { race.stands.add(pl, { tipo: 'stun', restante: 0.6 * this.duro }); pl.speed *= 1 - 0.4 * this.duro; race.stands.events.push({ tipo: 'impacto', racer: pl, por: this }); } return false; });
    this.cola = this.cola.filter(q => { if ((q.t -= dt) > 0) return true; q.f(); return false; });
    if (this.id === 'd4c') { this.mundos(dt, pl, c); return; }
    if (can || this.fx.stun || this.y > 4) return; this.timer -= dt / this.calma; if (this.timer > 0) return; const furia = this.vida <= this.vidaMax / 2; this.nAtaque++; const h = pl.dirMov ?? pl.heading, s = Math.sin(h), k = Math.cos(h);
    if (this.id === 'blackmore') { this.timer = furia ? 1.9 : 2.5; const v = pl.speed; for (const [q, l] of furia ? [[1, 0], [1, 6], [1, -6], [1.7, 3], [1.7, -3]] : [[1.05, 0], [1.05, 6.5], [1.5, -5]]) this.marcar(pl.x + s * v * q + k * l, pl.z + k * v * q - s * l, 2.7, 0.95 + (q - 1) * 0.7); }
    else if (this.id === 'ringo') { this.timer = furia ? 2.1 : 2.8; this.aviso(''); for (let i = 0; i < 3; i++) this.cola.push({ t: 0.35 + i * 0.22, f: () => this.disparar({ x: pl.x + Math.sin(pl.dirMov ?? pl.heading) * pl.speed * 0.32, z: pl.z + Math.cos(pl.dirMov ?? pl.heading) * pl.speed * 0.32 }, 1, 0, 62, 0.8) }); }
    else { this.timer = furia ? 1.7 : 2.3; this.disparar(pl, furia ? 5 : 3, furia ? 0.2 : 0.25, 50, 0.5, { manejoMult: 0.6, dur: 1.5 }); }
  }
  // D4C, ciclo de 9 s: copias (0-3), cambio de sitio (3-5), carga (5-7) y cansancio (7-9)
  mundos(dt, pl, c) {
    const S = this.race.stands, ev = S.events;
    if (c < 3 && !this.clonesHechos) { this.clonesHechos = true; const b = pl.dirMov ?? pl.heading; this.clones = [-0.5, 0, 0.5].map(a => ({ a, d: 24, x: pl.x + Math.sin(b + a) * 24, z: pl.z + Math.cos(b + a) * 24, t: 3, disparo: false })); }
    if (c >= 3) this.clonesHechos = false;
    this.clones = this.clones.filter(k => {
      k.t -= dt; k.d = Math.max(0, k.d - dt * 3); const b = this.dj + k.a, x = pl.x + Math.sin(b) * k.d, z = pl.z + Math.cos(b) * k.d; if (k.d !== undefined && !k.fijo) { k.x += (x - k.x) * Math.min(1, dt * 6); k.z += (z - k.z) * Math.min(1, dt * 6); }
      if (!k.disparo && k.t < 2.2 - (k.a + 0.5) * 0.7) { k.disparo = true; const a = Math.atan2(pl.x - k.x, pl.z - k.z); S.proyectiles.push({ owner: this, id: 'jefe', x: k.x, z: k.z, vx: Math.sin(a) * 34, vz: Math.cos(a) * 34, recorrido: 0, alcance: 60, radio: 1.4, stun: 0.5 * this.duro, homing: false, rebotes: 0 }); }
      if (Math.hypot(pl.x - k.x, pl.z - k.z) < 3 || S.proyectiles.some(p => p.owner === pl && Math.hypot(p.x - k.x, p.z - k.z) < 3)) { ev.push({ tipo: 'destello', racer: this }); return false; } return k.t > 0; });
    if (c >= 3 && c < 3 + dt * 1.5) { this.avisoSwap = 1; this.aviso('¡CAMBIO DE MUNDO!'); }
    if (this.avisoSwap > 0 && (this.avisoSwap -= dt) <= 0 && !this.salto && !(pl.y > 0) && !pl._vuelo && Math.hypot(pl.x - this.x, pl.z - this.z) < 30 && this.libre(this.x, this.z)) { const o = { x: pl.x, z: pl.z }; ev.push({ tipo: 'cambio', racer: this, otro: pl, x0: this.x, z0: this.z, x1: pl.x, z1: pl.z }); pl.x = this.x; pl.z = this.z; pl.prevX = pl.x; pl.prevZ = pl.z; this.x = o.x; this.z = o.z; }
  }
}
