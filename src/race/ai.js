import * as THREE from 'three';
const tmp = new THREE.Vector3(), tan = new THREE.Vector3();
// IA de rivales: sigue la pista con carril propio, ritmo por stats y goma elástica suave.
export function initAi(r) {
  r.ai = { carril: (Math.random() - 0.5) * 8, carrilObj: 0, dif: 0.88 + Math.random() * 0.07, giro: 0, nombre: r.def.nombre };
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
  if (gap < -150) dif *= 1.05; else if (gap > 150) dif *= 0.95;
  const target = r.maxSpeed(false) * dif;
  const ahead = race.racers.some(o => o !== r && o.t > r.t && (o.t - r.t) * track.length < 10);
  const sprint = r.stamina > 0.6 && (r.t > 0.75 || ahead);
  return { acel: r.speed < target ? 1 : 0, giro: a.giro, sprint, stand: race.stands.aiWants(r) };
}
