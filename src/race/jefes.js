// Encuentros de Stand / jefes (H10). Lógica pura, sin Three.js. Spec: docs/specs/jefes.md (versión simplificada: ver DECISIONS.md).
import * as THREE from 'three';
import { ganarSpin } from '../stands/standSystem.js';
export const JEFES = {
  blackmore: { nombre: 'Blackmore', stand: 'Catch the Rainbow', vida: 3, radio: 2.5, color: 0x80c0ff },
  ringo: { nombre: 'Ringo Roadagain', stand: 'Mandom', vida: 3, radio: 2.0, color: 0x606060 },
  sandman: { nombre: 'Sandman', stand: 'In a Silent Way', vida: 3, radio: 2.0, color: 0xd9b25a },
};
const P = new THREE.Vector3(), T = new THREE.Vector3();

export class Jefe {
  constructor(race, id) {
    this.race = race; this.id = id; this.def = JEFES[id]; this.vida = this.def.vida; this.estado = 'espera'; this.inv = 0; this.t0 = 0; this.cola = [];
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
    this.vida -= n; this.inv = 0.6;
    if (this.vida <= 0) {
      this.estado = 'derrotado'; const r = this.race;
      r.partes.push({ x: this.x, z: this.z, r: 5, dueño: null, poder: 'corazon', extra: true });
      const pl = r.racers[0]; ganarSpin(pl, 0.5); pl.jefes = (pl.jefes || 0) + 1;
      r.stands.events.push({ tipo: 'jefe', id: this.id, fase: 'derrota', racer: pl });
    } else this.race.stands.events.push({ tipo: 'jefeGolpe', racer: this });
    return true;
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
      if (dist < 60) { this.estado = 'activo'; race.stands.events.push({ tipo: 'jefe', id: this.id, fase: 'inicio', racer: pl }); }
      return;
    }
    if ((pl.t - this.t) * L > 90) { this.estado = 'superado'; return; }
    // daño por proyectiles del jugador que pasan cerca
    race.stands.proyectiles = race.stands.proyectiles.filter(p => { if (p.owner !== pl || Math.hypot(p.x - this.x, p.z - this.z) > this.def.radio + 1) return true; this.dañar(1); return false; });
    if (this.estado !== 'activo') return;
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
