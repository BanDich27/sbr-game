// W7: Modo Arena de Stands 1 contra 1. Lógica pura (sin Three): vida, asaltos al mejor de 3 y premio. Spec: docs/specs/fase13.md §W7.
// Consume los eventos del StandSystem ('golpe', 'impacto', con `racer` = víctima y `por` = atacante); no toca la física.
import { rozar } from './bordes.js';
export const ARENA = { radio: 40, asaltos: 3, tiempo: 60, vida: 100, daño: { golpe: 16, impacto: 20, melee: 24 }, premio: { dolares: 300, xp: 60 }, maxAsaltos: 5 };
export class Arena {
  constructor(jugador, rival, cfg = ARENA) {
    this.cfg = cfg; this.j = jugador; this.r = rival; this.vida = new Map([[jugador, cfg.vida], [rival, cfg.vida]]);
    this.victorias = new Map([[jugador, 0], [rival, 0]]); this.asalto = 1; this.t = cfg.tiempo; this.estado = 'asalto'; this.ganador = null; this.log = [];
  }
  dañar(victima, n) { if (this.estado !== 'asalto' || !this.vida.has(victima)) return 0; const v = Math.max(0, this.vida.get(victima) - n); this.vida.set(victima, v); return n; }
  // Aplica eventos de combate de un frame; devuelve el daño total causado.
  procesar(events) {
    let total = 0;
    for (const e of events) {
      if (!e.por || e.por === e.racer || !this.vida.has(e.racer) || !this.vida.has(e.por)) continue; // solo daño entre los dos combatientes
      const d = e.tipo === 'golpe' ? this.cfg.daño.golpe : e.tipo === 'impacto' ? (e.melee ? this.cfg.daño.melee : this.cfg.daño.impacto) : 0;
      if (d) total += this.dañar(e.racer, d);
    }
    return total;
  }
  // Avanza el reloj. Devuelve null, o { fin: 'ko'|'tiempo', ganadorAsalto, partidaTerminada, ganador }.
  update(dt) {
    if (this.estado !== 'asalto') return null;
    this.t = Math.max(0, this.t - dt);
    const vj = this.vida.get(this.j), vr = this.vida.get(this.r), ko = vj <= 0 || vr <= 0;
    if (!ko && this.t > 0) return null;
    const ganadorAsalto = vj === vr ? null : vj > vr ? this.j : this.r; // empate: nadie puntúa
    if (ganadorAsalto) this.victorias.set(ganadorAsalto, this.victorias.get(ganadorAsalto) + 1);
    const nec = Math.ceil(this.cfg.asaltos / 2);
    for (const c of [this.j, this.r]) if (this.victorias.get(c) >= nec) this.ganador = c;
    if (!this.ganador && this.asalto >= this.cfg.maxAsaltos) this.ganador = this.victorias.get(this.j) >= this.victorias.get(this.r) ? this.r : this.j; // tras 5 asaltos manda el que va por delante (empate: gana el rival)
    this.estado = this.ganador ? 'fin' : 'entreasaltos';
    this.log.push({ asalto: this.asalto, ganador: ganadorAsalto, fin: ko ? 'ko' : 'tiempo' });
    return { fin: ko ? 'ko' : 'tiempo', ganadorAsalto, partidaTerminada: !!this.ganador, ganador: this.ganador };
  }
  // Pasa al siguiente asalto: vida y reloj completos.
  siguienteAsalto() {
    if (this.estado !== 'entreasaltos') return false;
    this.asalto++; this.t = this.cfg.tiempo; for (const k of this.vida.keys()) this.vida.set(k, this.cfg.vida); this.estado = 'asalto'; return true;
  }
  premio() { return this.ganador === this.j ? { ...this.cfg.premio } : { dolares: 0, xp: 0 }; }
}
// Racha de victorias seguidas del jugador en la arena.
export const rachaArena = (previa, gano) => gano ? (previa || 0) + 1 : 0;

// Pista circular de la arena: puntos en círculo (el Track necesita un trazado) y la etapa elegida sin ríos, eventos ni jefe.
export const puntosCirculo = (radio = ARENA.radio, n = 16) => Array.from({ length: n }, (_, i) => [Math.round(Math.sin(i / n * Math.PI * 2) * radio * 100) / 100, Math.round(Math.cos(i / n * Math.PI * 2) * radio * 100) / 100]);
export const etapaArena = base => ({ ...base, arena: true, puntos: puntosCirculo(), escala: 1, abierto: false, relieveFisico: false, relieve: undefined, embudo: undefined, rios: [], puentes: [], superficies: [], eventos: [], peligro: null, jefe: null, jefeT: undefined, zona: undefined });
// Posiciones de salida de cada asalto: lados opuestos del círculo mirándose.
export const salidasArena = (radio = ARENA.radio) => [{ x: -radio * 0.5, z: 0, heading: Math.PI / 2 }, { x: radio * 0.5, z: 0, heading: -Math.PI / 2 }];
// Mantiene a un corredor dentro de la arena (muro suave): devuelve true si lo recolocó.
export function limitarArena(r, radio = ARENA.radio, dt = 1 / 60) { const d = Math.hypot(r.x, r.z); if (d <= radio) { if (r.tBorde > 0) r.tBorde -= dt; return false; } const nx = r.x / d, nz = r.z / d, sen = Math.sin(r.heading) * nx + Math.cos(r.heading) * nz, g = Math.sin(r.heading) * nz - Math.cos(r.heading) * nx > 0 ? 1 : -1; r.x = nx * radio; r.z = nz * radio; if (sen > 0) rozar(r, sen, g * nz - nx * 0.45, -g * nx - nz * 0.45, dt); return true; } // la valla te desliza y te devuelve al ruedo
