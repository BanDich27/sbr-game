import * as THREE from 'three';
import { DIFICULTADES } from '../data/dificultad.js';
const tmp = new THREE.Vector3(), tan = new THREE.Vector3();
// IA de rivales: sigue la pista con carril propio, ritmo por stats y goma elástica suave.
export function initAi(r, opts = { dificultad: 'normal', etapa: 0 }) {
  const D = DIFICULTADES[opts.dificultad] || DIFICULTADES.normal, [lo, hi] = D.ritmo;
  r.ai = { carril: (Math.random() - 0.5) * 8, carrilObj: 0, dif: lo + Math.random() * (hi - lo) + (opts.etapa || 0) * D.rampaEtapa, giro: 0, nombre: r.def.nombre, D };
}
export function aiInput(r, race, player) {
  const track = race.track, a = r.ai;
  if (Math.random() < 0.01) a.carrilObj = (Math.random() - 0.5) * 8;
  a.carril += (a.carrilObj - a.carril) * 0.02;
  const t2 = Math.min(1, r.t + 25 / track.length);
  track.pointAt(t2, tmp); track.tangentAt(t2, tan);
  const tx = tmp.x - tan.z * a.carril, tz = tmp.z + tan.x * a.carril;
  let d = Math.atan2(tx - r.x, tz - r.z) - r.heading;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  a.giro += (Math.max(-1, Math.min(1, d * 3)) - a.giro) * 0.3;
  let dif = a.dif;
  const gap = (r.t - player.t) * track.length;
  const D = a.D || DIFICULTADES.normal;
  if (gap < -150) dif *= 1 + D.goma; else if (gap > 150) dif *= 1 - D.goma;
  const target = r.maxSpeed(false) * dif;
  const ahead = race.racers.some(o => o !== r && o.t > r.t && (o.t - r.t) * track.length < 10);
  const sprint = r.stamina > 0.6 && (r.stamina >= 0.35 || r.t > 0.9) && (r.t > 0.75 || (ahead && (D !== DIFICULTADES.dificil || Math.abs(a.giro) < 0.2)));
  const quiere = race.stands.aiWants(r) && (a.standOk ??= Math.random() < D.standIA);
  if (!race.stands.aiWants(r)) a.standOk = undefined;
  // Salto: obstáculo bajo en la sonda frontal a 5-8 u; con `error` salta pronto o no salta.
  let salto = false;
  if (r.y === 0 && race.rejilla) {
    const fx = r.x + Math.sin(r.heading) * 6.5, fz = r.z + Math.cos(r.heading) * 6.5;
    if (race.rejilla.cerca(fx, fz, 1.5).some(o => o.bajo)) {
      if (Math.random() < 0.05 * (1 - D.error)) salto = true; // se evalúa por frame: ~sin error salta casi siempre dentro de la ventana
      else if (a.saltoOk === undefined) a.saltoOk = Math.random() >= D.error;
    } else a.saltoOk = undefined;
    if (a.saltoOk) { salto = true; a.saltoOk = undefined; }
  }
  return { salto, acel: r.speed < target ? 1 : 0, giro: a.giro, sprint, stand: !!quiere };
}
