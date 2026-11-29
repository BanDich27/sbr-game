// Encuentros de Stand / jefes (H10). Lógica pura, sin Three.js. Spec: docs/specs/jefes.md (versión simplificada: ver DECISIONS.md).
import * as THREE from 'three';
import { ganarSpin } from '../stands/standSystem.js';
export const JEFES = {
  blackmore: { nombre: 'Blackmore', stand: 'Catch the Rainbow', vida: 3, radio: 2.5, color: 0x80c0ff },
  ringo: { nombre: 'Ringo Roadagain', stand: 'Mandom', vida: 3, radio: 2.0, color: 0x606060 },
  d4c: { nombre: 'Valentine (otra dimensión)', stand: 'D4C', vida: 6, radio: 2.2, color: 0x2a4aa0 },
  sandman: { nombre: 'Sandman', stand: 'In a Silent Way', vida: 3, radio: 2.0, color: 0xd9b25a },
};
const P = new THREE.Vector3(), T = new THREE.Vector3();

export class Jefe {
  constructor(race, id) {
    this.race = race; this.id = id; this.def = JEFES[id]; this.vida = this.def.vida * 1; if (id === 'd4c') { this.vida = { facil: 4, normal: 6, dificil: 8 }[race.dificultad || 'normal'] || 6; this.vidaMax = this.vida; this.edad = 0; this.clones = []; this.aturdido = 0; this.avisoSwap = 0; } this.estado = 'espera'; this.inv = 0; this.t0 = 0; this.cola = [];
    const st = race.track.stage; this.tBase = st.jefeT ?? 0.5; this.x = 0; this.z = 0; this.heading = 0; this.t = 0;
    this.st = { id: 'jefe', def: { visual: { color: this.def.color } }, efectos: [] }; // para que standFx pueda dibujar sus proyectiles
    this.fx = { invuln: true }; this.jefe = true; this.timer = 1.5; this.timer2 = 5;
    this.colocar(this.tBase);
  }
  colocar(t) {
    const tr = this.race.track; tr.pointAt(t, P); tr.tangentAt(t, T);
    this.x = P.x - T.z * 6; this.z = P.z + T.x * 6; this.t = t; this.heading = Math.atan2(T.x, T.z);
  }
  dañar(n) {
    if (this.estado !== 'activo' || this.inv > 0) return false;
    this.vida -= n * (this.doble > 0 ? 2 : 1); this.inv = 0.6;
    if (this.vida <= 0) {
      this.estado = 'derrotado'; const r = this.race;
      r.partes.push({ x: this.x, z: this.z, r: 5, dueño: null, poder: 'corazon', extra: true });
      const pl = r.racers[0]; ganarSpin(pl, 0.5); pl.jefes = (pl.jefes || 0) + 1;
      r.stands.events.push({ tipo: 'jefe', id: this.id, fase: 'derrota', racer: pl });
    } else this.race.stands.events.push({ tipo: 'jefeGolpe', racer: this });
    return true;
  }
  // S3: D4C. Ciclo de 9 s (más rápido al bajar del 50 % de vida): clones (0-3 s), intercambio (3-5 s, aviso a los 3 s), bandera (5-7 s).
  updateD4c(dt, pl, L) {
    this.edad += dt * (this.vida <= this.vidaMax / 2 ? 1.2 : 1); const c = this.edad % 9, ev = this.race.stands.events;
    if (this.aturdido > 0) { this.aturdido -= dt; return; }
    if (c < 5 || c >= 7) this.colocar(Math.min(this.tBase + 0.04, Math.max(this.tBase - 0.04, pl.t + 22 / L)));
    // clones: 3 copias en abanico delante del jugador; cada una dispara una vez; desaparecen al tocarlas o a los 3 s
    if (c < 3 && !this.clonesHechos) {
      this.clonesHechos = true; const base = pl.dirMov ?? pl.heading;
      this.clones = [-0.5, 0, 0.5].map(a => ({ x: pl.x + Math.sin(base + a) * 22, z: pl.z + Math.cos(base + a) * 22, t: 3, disparo: false }));
    }
    if (c >= 3) this.clonesHechos = false;
    this.clones = this.clones.filter(k => {
      k.t -= dt; if (!k.disparo && k.t < 2.5) { k.disparo = true; const a = Math.atan2(pl.x - k.x, pl.z - k.z); this.race.stands.proyectiles.push({ owner: this, x: k.x, z: k.z, vx: Math.sin(a) * 25, vz: Math.cos(a) * 25, recorrido: 0, alcance: 60, radio: 1.5, stun: 0.5, homing: false }); }
      const tocado = Math.hypot(pl.x - k.x, pl.z - k.z) < 3 || this.race.stands.proyectiles.some(p => p.owner === pl && Math.hypot(p.x - k.x, p.z - k.z) < 3);
      if (tocado) { ev.push({ tipo: 'jefeGolpe', racer: this }); return false; } // destello: sin daño
      return k.t > 0;
    });
    // intercambio de posición: aviso 1 s antes, solo si el jugador está en el cono de 25 u y no hace dash
    if (c >= 3 && c < 3 + dt * 1.5) { this.avisoSwap = 1; ev.push({ tipo: 'jefeAviso', racer: this, texto: '¡INTERCAMBIO!' }); }
    if (this.avisoSwap > 0 && (this.avisoSwap -= dt) <= 0) {
      if (Math.hypot(pl.x - this.x, pl.z - this.z) < 25 && !(pl.cb?.dashT > 0)) { for (const k of ['x', 'z']) { const tmp = pl[k]; pl[k] = this[k]; this[k] = tmp; } ev.push({ tipo: 'jefeAviso', racer: this, texto: '¡DOJYAAAN!' }); }
    }
    // bandera: carga en línea recta hacia el jugador; si bloquea a tiempo, aturde 1.5 s y el daño vale doble
    if (c >= 5 && c < 7) {
      const a = Math.atan2(pl.x - this.x, pl.z - this.z); this.x += Math.sin(a) * 30 * dt; this.z += Math.cos(a) * 30 * dt;
      if (Math.hypot(pl.x - this.x, pl.z - this.z) < 3) {
        if (pl.cb?.bloqueo) { this.aturdido = 1.5; this.doble = 1.5; this.edad += 2.1; ev.push({ tipo: 'bloqueo', racer: pl }); }
        else if (!pl.fx.invuln) { this.race.stands.add(pl, { tipo: 'stun', restante: 0.8 }); pl.speed *= 0.4; this.edad += 2.1; }
      }
    }
    if (this.doble > 0) this.doble -= dt;
  }
  disparar(pl, n, abanico, vel, stun, extra = {}) {
    const base = Math.atan2(pl.x - this.x, pl.z - this.z);
    for (let i = 0; i < n; i++) {
      const a = base + (i - (n - 1) / 2) * abanico;
      this.race.stands.proyectiles.push({ owner: this, x: this.x, z: this.z, vx: Math.sin(a) * vel, vz: Math.cos(a) * vel, recorrido: 0, alcance: 80, radio: 1.5, stun, homing: false, ...extra });
    }
  }
  update(dt) {
    const race = this.race, pl = race.racers[0], L = race.track.length;
    if (this.estado === 'derrotado' || this.estado === 'superado') return;
    this.inv = Math.max(0, this.inv - dt);
    const dist = Math.hypot(pl.x - this.x, pl.z - this.z);
    if (this.estado === 'espera') {
      if (dist < 60) { this.estado = 'activo'; if (this.id === 'd4c') { this.vida = this.vidaMax = { facil: 4, normal: 6, dificil: 8 }[race.dificultad || 'normal'] || 6; } race.stands.events.push({ tipo: 'jefe', id: this.id, fase: 'inicio', racer: pl }); }
      return;
    }
    if ((pl.t - this.t) * L > 90) { this.estado = 'superado'; return; }
    // daño por proyectiles del jugador que pasan cerca
    race.stands.proyectiles = race.stands.proyectiles.filter(p => { if (p.owner !== pl || Math.hypot(p.x - this.x, p.z - this.z) > this.def.radio + 1) return true; return !this.dañar(1); });
    if (this.estado !== 'activo') return;
    if (this.id === 'd4c') { this.updateD4c(dt, pl, L); return; }
    this.timer -= dt;
    this.cola = this.cola.filter(c => { c.t -= dt; if (c.t > 0) return true; c.f(); return false; });
    if (this.id === 'blackmore') { // se mantiene ~25 u por delante dentro de la zona
      this.colocar(Math.min(this.tBase + 0.04, Math.max(this.tBase - 0.04, pl.t + 25 / L)));
      if (this.timer <= 0) { this.timer = 3; this.disparar(pl, 5, 0.18, 45, 0.6); }
    } else if (this.id === 'ringo') { // duelo: 3 balas apuntadas con anticipación
      if (this.timer <= 0) {
        this.timer = 2.5;
        for (let i = 0; i < 3; i++) this.cola.push({ t: i * 0.15, f: () => { const tp = { x: pl.x + Math.sin(pl.dirMov ?? pl.heading) * pl.speed * 0.4, z: pl.z + Math.cos(pl.dirMov ?? pl.heading) * pl.speed * 0.4 }; this.disparar(tp, 1, 0, 70, 1.0); } });
      }
    } else if (this.id === 'sandman') { // se mantiene 15-30 u por delante; cuchillas de sonido
      this.colocar(Math.min(this.tBase + 0.04, Math.max(this.tBase - 0.04, pl.t + 22 / L)));
      if (this.timer <= 0) { this.timer = 2; this.disparar(pl, 3, 0.25, 55, 0.5, { manejoMult: 0.5, dur: 2 }); }
    }
  }
}
