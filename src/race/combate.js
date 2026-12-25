// Combate ligero a caballo (H7) y robo/poderes de partes del Cadáver (H8). Lógica pura, sin Three.js. Spec: docs/specs/combate.md.
import { ganarSpin, enCono } from '../stands/standSystem.js';
export const GOLPE = { cd: 0.8, alcance: 5, cono: 1.2, stun: 0.35, coste: 0.03 };
export const DASH = { cd: 2.5, dur: 0.25, vel: 18, coste: 0.06 };
export const PARRY = { ventana: 0.2, stun: 0.6, spin: 0.15, probIA: 0.25 };
// U5: ¿el bloqueo de `o` es un parry? (bloqueo recién iniciado, ventana configurable; la IA Difícil lo logra con probabilidad probIA)
export function esParry(o, rnd = Math.random) {
  const cb = o.cb; if (!cb?.bloqueo) return false;
  if ((cb.bloqueoT ?? 0) <= PARRY.ventana) return true; // QA-46: el primer frame de bloqueo (aún sin bloqueoT) cuenta
  return !!o.ai && o.ai.D?.nombre === 'Difícil' && rnd() < PARRY.probIA;
}
export const PODERES = ['ojos', 'brazo', 'corazon'];
export const NOMBRE_PODER = { ojos: 'Ojos del Santo', brazo: 'Brazo del Santo', corazon: 'Corazón del Santo' };
export const crearCb = () => ({ golpeCd: 0, dashCd: 0, dashT: 0, dashDir: 0, bloqueo: false });

// ¿Tiene `r` la parte con ese poder?
export function tienePoder(race, r, poder) { return !!race.partes?.some(p => p.dueño === r && p.poder === poder); }

// H8: la víctima pierde su última parte, que pasa al ladrón. Respeta roboCd (5 s).
export function robarParte(race, ladron, victima) {
  if (!race.partes || !(victima.partes > 0) || (victima.roboCd || 0) > 0) return null;
  const parte = [...race.partes].reverse().find(p => p.dueño === victima); if (!parte) return null;
  parte.dueño = ladron; parte.avisada = false; ladron.partes = (ladron.partes || 0) + 1; victima.partes--; victima.roboCd = 5;
  race.red?.parte(parte, ladron); race.stands.events.push({ tipo: 'robo', racer: ladron, victima, parte });
  return parte;
}

// U7: poder «Santo»: con las 3 partes distintas a la vez (ojos, brazo, corazón) se carga un único uso por carrera.
export const SANTO = { dur: 5, vel: 1.15 };
export const santoListo = (race, r) => !r.santoUsado && !r.finished && !r.fx?.stun && PODERES.every(p => tienePoder(race, r, p));
export function activarSanto(race, r) {
  if (!santoListo(race, r)) return false;
  r.santoUsado = true;
  race.stands.add(r, { tipo: 'invuln', restante: SANTO.dur }); race.stands.add(r, { tipo: 'speedMult', restante: SANTO.dur, v: SANTO.vel });
  race.stands.events.push({ tipo: 'santo', racer: r }); return true;
}
export function golpear(race, r) {
  const cb = r.cb; if (!cb || cb.golpeCd > 0 || r.fx?.stun || r.finished) return false;
  cb.golpeCd = GOLPE.cd; r.stamina = Math.max(0, r.stamina - GOLPE.coste);
  const cono = GOLPE.cono * (tienePoder(race, r, 'ojos') ? 1.2 : 1);
  const o = race.stands.enConoMejor(r, cono, GOLPE.alcance, false);
  if (!o && r === race.racers[0] && race.jefe?.estado === 'activo' && enCono(r, race.jefe, cono, GOLPE.alcance + 2)) { if (race.jefe.dañar(1)) race.stands.events.push({ tipo: 'golpe', racer: race.jefe, por: r }); return 'jefe'; }
  if (!o) { race.stands.events.push({ tipo: 'golpeFallo', racer: r }); return 'fallo'; }
  if (o.cb?.bloqueo && esParry(o)) { // U5: parry
    race.stands.add(r, { tipo: 'stun', restante: PARRY.stun }); ganarSpin(o, PARRY.spin);
    race.stands.events.push({ tipo: 'parry', racer: o, por: r }); return 'parry';
  }
  if (o.cb?.bloqueo) {
    o.stamina = Math.max(0, o.stamina - 0.05); race.stands.add(r, { tipo: 'stun', restante: 0.3 }); ganarSpin(o, 0.1);
    race.stands.events.push({ tipo: 'bloqueado', racer: o, por: r }); return 'bloqueado';
  }
  if (race.stands.add(o, { tipo: 'stun', restante: GOLPE.stun })) {
    o.speed *= 0.75;
    const dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz) || 1; o.x += dx / d * 1.5; o.z += dz / d * 1.5; // empuje lateral
    ganarSpin(r, 0.1); robarParte(race, r, o); race.stands.add(r, { tipo: 'speedMult', restante: 2, v: 1.05 }); // Y1: el golpe que acierta da un pequeño premio de velocidad
  }
  else return 'inmune'; // invulnerable: sin feedback de golpe
  race.stands.events.push({ tipo: 'golpe', racer: o, por: r });
  return 'golpe';
}

export function iniciarDash(r, dir) {
  const cb = r.cb; if (!cb || cb.dashCd > 0 || r.fx?.stun || r.stamina < DASH.coste || r.finished) return false;
  cb.dashCd = DASH.cd; cb.dashT = DASH.dur; cb.dashDir = dir; r.stamina -= DASH.coste;
  if (dir === 0) r.speed += 6;
  return true;
}

export function actualizarCombate(race, dt) {
  for (const r of race.racers) {
    const cb = r.cb; if (!cb) continue;
    cb.golpeCd = Math.max(0, cb.golpeCd - dt); cb.dashCd = Math.max(0, cb.dashCd - dt); r.roboCd = Math.max(0, (r.roboCd || 0) - dt);
    if (r.ai && r.t > 0.7 && race.position(r) >= 2) activarSanto(race, r); // la IA lo usa al ir 2.º o peor en el último 30 %
    cb.bloqueoT = cb.bloqueo ? (cb.bloqueoT ?? 0) + dt : undefined;
    if (cb.bloqueo) r.stamina = Math.max(0, r.stamina - 0.05 * dt);
    if (tienePoder(race, r, 'corazon')) r.stamina = Math.min(1, r.stamina + 0.02 * dt);
  }
}
