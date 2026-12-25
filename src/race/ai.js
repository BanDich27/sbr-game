import { factorEtapa } from './dificultadProgresiva.js';
import { qDe } from '../stands/standSystem.js';
import * as THREE from 'three';
import { DIFICULTADES } from '../data/dificultad.js';
import { tomaAtajo } from './atajos.js';
import { construirSuperficies } from './terrain.js';
import { iaDe } from '../data/ia.js';
import { recolocar } from './recovery.js';
import { darTurbo, vmaxDe } from './flujo.js';
import { usaConductor, conducir, hueco, esSombra } from './conductor.js';
const tmp = new THREE.Vector3(), tan = new THREE.Vector3();
// IA de rivales. En las etapas sin camino conduce race/conductor.js; aquí quedan el ritmo, el sprint, los poderes, el combate y la conducción simple de la Arena y de las pistas con camino.
export function initAi(r, opts = { dificultad: 'normal', etapa: 0 }) {
  const D = DIFICULTADES[opts.dificultad] || DIFICULTADES.normal, [lo, hi] = D.ritmo;
  r.maestria = D.maestria ?? 0; // H2b: maestría del Spin de la IA según dificultad
  r.ai = { carril: (Math.random() - 0.5) * 8, carrilObj: 0, dif: (lo + Math.random() * (hi - lo) + (opts.etapa || 0) * D.rampaEtapa) * (opts.progresivo ? factorEtapa(opts.etapa || 0) : 1), /* JS12 */ giro: 0, nombre: r.def.nombre, D, ruta: Math.random() < 0.4 ? 'atajo' : 'camino', atasco: 0 };
}
// Conducción simple: pistas con camino (tests) y la Arena, donde se va a por el rival.
function porCamino(r, race, dt, D0) {
  const track = race.track, a = r.ai;
  if (Math.random() < 0.01) a.carrilObj = (Math.random() - 0.5) * 8;
  a.carril += (a.carrilObj - a.carril) * 0.02;
  const t2 = Math.min(1, r.t + 25 / track.length);
  track.pointAt(t2, tmp); track.tangentAt(t2, tan);
  let tx = tmp.x - tan.z * a.carril, tz = tmp.z + tan.x * a.carril;
  if (a.ruta === 'atajo') { // en línea recta hacia un punto del camino 150 u por delante (o la meta si está cerca)
    const N = track.pts.length - 1, j = Math.min(N, r.hint + Math.round(150 / (track.length / N)));
    const q = Math.hypot(track.meta.x - r.x, track.meta.z - r.z) < 200 ? track.meta : track.pts[j];
    tx = q.x; tz = q.z;
  }
  { // V5: atajos de riesgo (cuerda que corta una curva, con barro): decisión por atajo según dificultad
    track.atajos ||= (track.superficies ? [] : (construirSuperficies(track.stage, track), track.atajos)); const at = track.atajos.findIndex(q => r.t > q.desde - 0.01 && r.t < q.hasta);
    if (at >= 0) { a.tomar ||= {}; if (a.tomar[at] === undefined) a.tomar[at] = tomaAtajo(D0 === DIFICULTADES.dificil ? 'dificil' : D0 === DIFICULTADES.facil ? 'facil' : 'normal', r.stamina, Math.random()); if (a.tomar[at] && !(a.sinAtajoHasta > r.t)) { tx = track.atajos[at].b.x; tz = track.atajos[at].b.z; } }
  }
  if (track.campo && a.ruta !== 'atajo') { // mapa abierto con camino: la mejor de 9 direcciones a 30 u según el campo de distancias a la meta
    const R = track.relieve; let mc = Infinity; for (let k = -4; k <= 4; k++) { const g = r.heading + k * 0.35, sx = Math.sin(g), sz = Math.cos(g), px = r.x + sx * 30, pz = r.z + sz * 30; if (R?.muro(px, pz) || R?.muro(r.x + sx * 15, r.z + sz * 15)) continue; const c = track.campo.restante(px, pz) + Math.abs(k) * 4; if (c < mc) { mc = c; tx = px; tz = pz; } }
  }
  if (track.campo && Math.hypot(track.meta.x - r.x, track.meta.z - r.z) < 60) { const Q = track.pts, N = Q.length - 1, ex = Q[N].x - Q[N - 3].x, ez = Q[N].z - Q[N - 3].z, l = Math.hypot(ex, ez) || 1; tx = track.meta.x + ex / l * 15; tz = track.meta.z + ez / l * 15; } // junto a la meta, directo a cruzar la línea
  if (r.st?.def?.rol === 'melee' && race.state === 'carrera' && r.st.cd <= 0 && !r.fx.stun) { // J3b: el melee se pega al rival más cercano (< 30 u) cuando tiene el golpe listo
    let mo = null, md = 30; for (const o of race.racers) { if (o === r || o.eliminado || o.finished || (r.bando && o.bando === r.bando)) continue; const dd = Math.hypot(o.x - r.x, o.z - r.z); if (dd < md && (o.t - r.t) * track.length > -3) { md = dd; mo = o; } } // solo rivales por delante o a la par: así nunca se persiguen en círculo
    if (mo && md > 5) { const lim = track.ancho / 2 + 2; track.pointAt(Math.min(1, mo.t), tmp); track.tangentAt(Math.min(1, mo.t), tan); const off = (mo.x - tmp.x) * -tan.z + (mo.z - tmp.z) * tan.x, k = Math.max(-lim, Math.min(lim, off)) - off; tx = mo.x - tan.z * k; tz = mo.z + tan.x * k; } // QA-124: el objetivo se recorta al ancho de la pista
  }
  if (race.arena && race.state === 'carrera') { const o = race.racers.find(q => q !== r); if (o) { if (race.cosasArena) [tx, tz] = race.cosasArena.destino(r, o); else { tx = o.x; tz = o.z; } } } // W7: en la arena el rival va a por su oponente
  a.tgt = [tx, tz]; // depuración (tests)
  let d = Math.atan2(tx - r.x, tz - r.z) - r.heading;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  // Evitación: 3 sondas (frente, ±25°) a 12 u contra obstáculos no saltables; gira hacia la sonda libre.
  if (race.rejilla && r.y === 0) {
    const libre = off => { const h = r.heading + off; return !race.rejilla.cerca(r.x + Math.sin(h) * 12, r.z + Math.cos(h) * 12, 1.2).some(o => !o.bajo); };
    if (!libre(0)) { const L = libre(0.44), R = libre(-0.44); d = L ? 0.8 : R ? -0.8 : 0.8; }
  }
  // Atasco: velocidad casi nula 2 s => vuelve al camino.
  a.atasco = r.speed < 1.5 && race.state === 'carrera' ? a.atasco + dt : 0;
  if (a.atasco > 2) { if (track.relieve) recolocar(r, track); a.ruta = 'camino'; a.atasco = 0; a.sinAtajoHasta = r.t + 0.1; } // QA-82: atascada → abandona también el atajo de riesgo
  // QA-68: sin progreso real (rebotes contra obstáculos) durante 3 s => vuelve al camino aunque la velocidad no sea nula
  if (race.state === 'carrera') { if (a.tRef === undefined || r.t - a.tRef > 0.003) { a.tRef = r.t; a.tSin = 0; } else if ((a.tSin += dt) > 3) { if (track.campo && a.ruta === 'camino') recolocar(r, track); a.ruta = 'camino'; a.sinAtajoHasta = r.t + 0.1; a.carrilObj = 0; a.tSin = 0; a.tRef = r.t; } }
  a.giro += (Math.max(-1, Math.min(1, d * 3)) - a.giro) * 0.3;
  if (race.state === 'carrera' && !r.finished) { // derrape de la IA: tras una curva sostenida suelta un turbo según su nivel
    if (Math.abs(a.giro) > 0.45 && r.speed > 14) a.tCurva = (a.tCurva || 0) + dt; else { if (a.tCurva > 0.75 && Math.random() < (D0.standIA ?? 0.6)) darTurbo(r, a.tCurva > 1.5 ? 2 : 1, 'derrape'); a.tCurva = 0; }
  }
}
// Sprint con cabeza: tramos largos en recta con las fuerzas altas, gratis mientras dura un turbo, y lo guarda para vaciarse justo en la meta.
function esprinta(r, race, C, P, D) {
  const a = r.ai, k = (r.terreno?.resist ?? 1) * (race.track.stage.terreno?.resistencia ?? 1) * (1.5 - r.def.stats.resistencia) * (r.mods?.resist ?? 1), tf = C.resta / Math.max(12, vmaxDe(r.def) * 1.25);
  if (P.sprintInicio === false && r.t < 0.35 || r.exhausted) return (a.spr = false); // Sandman: corredor de fondo
  const recta = C.recta || P.remate && r.t > 0.6 && C.vMax > vmaxDe(r.def) * 1.1, on = P.remate && r.t > 0.6 ? 0.3 : 0.6 + 0.5 * D.error, off = P.remate && r.t > 0.6 ? 0.08 : 0.3; if (a.spr ? r.stamina < off : r.stamina > on) a.spr = !a.spr;
  if (C.resta < 500 && r.stamina - 0.19 * k * tf > 0.03) return recta || a.spr; // le llega hasta la meta: a tope
  return recta && (a.spr || !!r.turbo && r.stamina > 0.1 && D.error < 0.3);
}
function esprintaCamino(r, race, P, D) {
  const ahead = race.racers.some(o => o !== r && o.t > r.t && (o.t - r.t) * race.track.length < 10);
  if (P.remate && r.t > 0.6 && r.stamina > 0.3) return true; if (P.sprintInicio === false && r.t < 0.35) return false;
  return r.stamina > 0.6 && (r.t > 0.75 || (ahead && (D !== DIFICULTADES.dificil || Math.abs(r.ai.giro) < 0.2)));
}
export function aiInput(r, race, player, dt = 1 / 60) {
  const track = race.track, a = r.ai, P = iaDe(r.def.id), D0 = a.D || DIFICULTADES.normal; // V3: personalidad
  const C = usaConductor(race) ? conducir(r, race, player, dt, P, D0) : null;
  if (!C) porCamino(r, race, dt, D0);
  const D = D0, solo = r === player, gap = solo ? 0 : (r.t - player.t) * track.length - (C ? hueco(r, race, player) : 0);
  let dif = a.dif; if (!C) dif *= 1 - D.goma * 2.2 * Math.max(-1, Math.min(1, gap / 220));
  else { const so = esSombra(r) && !solo, e = Math.max(-1, Math.min(1, gap / (so ? 45 : 75))); dif *= e > 0 ? 1 - D.frena * e : 1 - (so ? D.cazaSombra : D.caza) * e; } // afloja si se escapa de su hueco, aprieta si se queda: el pelotón va siempre cerca
  if (r.t > 0.88) dif *= 1 + D.goma * 0.6; // el último pique
  if (C) dif *= 1 + 0.012 * Math.sin(race.time * 0.21 + (a.fase ??= Math.random() * 6.3)); // nadie corre como un reloj
  const sprint = C ? esprinta(r, race, C, P, D) : esprintaCamino(r, race, P, D), vm = r.maxSpeed(C ? sprint : false) * dif * (P.cauto && Math.abs(a.giro) > 0.5 ? 0.93 : 1); // Mountain Tim frena en curvas cerradas
  if (C && !solo) { const pegado = r.t < player.t && Math.hypot(r.x - player.x, r.z - player.z) < 28; r.ayuda = Math.min(pegado ? 1.08 : esSombra(r) ? 1.42 : 1.3, Math.max(1, dif)); } // para remontar puede pasar de su tope, pero nunca adelanta como un misil en tu cara
  const target = C ? Math.min(vm, C.vMax) : vm;
  const op = race.stands.aiWants(r);
  // Retardo humano (1-4 s) tras salir del cooldown; el escudo reacciona al instante.
  a.arranque ??= race.arena ? 0 : 6 + Math.random() * 8; const calma = race.time < a.arranque; // la salida se corre: nadie dispara hasta que el pelotón se ha estirado
  if (!race.stands.ready(r)) a.espera = undefined; else a.espera ??= 1 + Math.random() * 3;
  if (a.espera > 0 && race.state === 'carrera' && r.st.def?.efecto?.tipo !== 'invuln') a.espera -= 1 / 60;
  const quiere = op && !calma && !(a.espera > 0 && r.st.def?.efecto?.tipo !== 'invuln') && (a.standOk ??= Math.random() < D.standIA);
  if (!op) a.standOk = undefined;
  // Salto: obstáculo bajo en la sonda frontal a 5-8 u; con `error` salta pronto o no salta.
  let salto = false;
  if (r.y === 0 && race.rejilla) {
    const fx = r.x + Math.sin(r.heading) * 6.5, fz = r.z + Math.cos(r.heading) * 6.5;
    if (race.rejilla.cerca(fx, fz, 1.5).some(o => o.bajo)) {
      if (a.saltoOk === undefined) a.saltoOk = P.salto ? true : Math.random() >= D.error;
    } else a.saltoOk = undefined;
    if (a.saltoOk) { salto = true; a.saltoOk = undefined; }
  }
  if (quiere) { const o = race.stands.rivalAhead(r, 80) || race.stands.rivalAhead(r, 400); if (o) { // puntería con anticipación lineal y error gaussiano (σ por dificultad)
      const dist = Math.hypot(o.x - r.x, o.z - r.z), tv = dist / 60, px = o.x + Math.sin(o.dirMov) * o.speed * tv, pz = o.z + Math.cos(o.dirMov) * o.speed * tv;
      const g = (Math.random() + Math.random() + Math.random() - 1.5) * 2; // ~N(0,1)
      r.aim = Math.atan2(px - r.x, pz - r.z) + g * (D.sigma ?? 0.15);
    } }
  // H1: movimientos 2 y 3 (Q/F): con la espera propia y solo si el slot 0 no se lanza ahora
  let mov = 0; a.movEspera = (a.movEspera ?? 2) - dt;
  if (!quiere && !calma && race.state === 'carrera' && a.movEspera <= 0) for (const sl of (r.spin >= 1 && !(P.gastoSpin === false && r.t < 0.7) ? [3, qDe(r.st.def)] : [qDe(r.st.def)])) { // JS5: la IA usa solo E, la Q elegida y la definitiva
    if (!race.stands.aiWants(r, sl) || Math.random() > D.standIA * 0.6) continue;
    mov = sl; a.movEspera = 2 + Math.random() * 3;
    const o = ['projectile', 'melee'].includes((sl === 3 ? r.st.def.definitivo : r.st.def.extra[sl - 1]).efecto.tipo) && (race.stands.rivalAhead(r, 80) || race.stands.rivalAhead(r, 400));
    if (o) { const dist = Math.hypot(o.x - r.x, o.z - r.z), tv = dist / 60; r.aim = Math.atan2(o.x + Math.sin(o.dirMov) * o.speed * tv - r.x, o.z + Math.cos(o.dirMov) * o.speed * tv - r.z) + (Math.random() - 0.5) * (D.sigma ?? 0.15); }
    break;
  }
  // H7: combate ligero. Golpea con probabilidad por segundo si hay rival al alcance; bloquea o esquiva proyectiles cercanos.
  let golpe = false, bloqueo = false, dash = null;
  if (race.state === 'carrera' && race.arena) { // JS6: golpe/bloqueo/dash solo en la Arena
    if (race.stands.enConoMejor(r, 1.2, 5, false) && Math.random() < (D.agresividad ?? 1.5) * (P.agresividad ?? 1) * dt) golpe = true;
    const amenaza = race.stands.proyectiles.some(p => p.owner !== r && Math.hypot(p.x - r.x, p.z - r.z) < 12 && (r.x - p.x) * p.vx + (r.z - p.z) * p.vz > 0);
    if (amenaza && Math.random() > D.error) bloqueo = true;
    else if (amenaza && Math.random() < 0.5 * (1 - D.error)) dash = Math.random() < 0.5 ? -1 : 1;
  }
  return { salto, acel: C && r.speed > C.vMax + 2.5 ? -1 : r.speed < target ? 1 : 0, giro: C ? C.giro : a.giro * (r.terreno?.tipo === 'hielo' ? 0.7 : 1), derrape: !!C?.derrape, sprint, stand: !!quiere, mov, golpe, bloqueo, dash };
}
