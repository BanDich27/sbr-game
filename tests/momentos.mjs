// Momentos de cada etapa: hay sitio para ellos, chocar frena pero no tira, no se cuelan en muros ni en ríos y acaban solos.
import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { generarObstaculos } from '../src/race/obstacles.js'; import { Momentos } from '../src/race/momentos.js';
const fail = m => { console.error('FALLO momentos: ' + m); process.exit(1); };
for (const [id, tipo] of [[1], [2], [3, 'avalancha'], [4, 'manada'], [5], [6, 'avalancha'], [7]]) {
  const st = STAGES[id - 1], t = new Track(st); generarObstaculos(st, t); const j = { x: 0, z: 0, y: 0, speed: 26, heading: 0, herraduras: 10, flujo: [] }, race = { track: t, racers: [j], time: 0 }, m = new Momentos(race);
  if (m.tipo !== tipo) fail(`E${id} esperaba ${tipo} y hay ${m.tipo}`); if (!tipo) continue; if (m.z1 - m.z0 < 200) fail(`E${id} tramo corto`);
  j.z = m.z0 + 2; let max = 0, golpes = 0, min = 26; for (let i = 0; i < 60 * 40; i++) { const dt = 1 / 60; race.time += dt; const v0 = j.speed; m.update(dt); if (j.speed < v0) { golpes++; min = Math.min(min, j.speed / v0); } j.speed += (26 - j.speed) * dt; j.z += j.speed * dt; max = Math.max(max, m.lista.length); for (const q of m.lista) if (t.relieve.muro(q.x, q.z)) fail(`E${id} ${q.tipo} dentro de un muro`); }
  if (m.evento !== tipo) fail(`E${id} sin letrero`); if (max < 5) fail(`E${id} casi vacío (${max})`); if (max > 28) fail(`E${id} no cabe en el dibujo (${max})`); if (m.lista.length) fail(`E${id} no acaba`); if (min < 0.45) fail(`E${id} frena demasiado`); if (j.fx?.stun) fail('tira al jinete');
  console.log(`OK E${id}: ${tipo}, hasta ${max} a la vez, ${golpes} golpes`);
}
{ // el barco de vapor es sólido: nadie acaba dentro del casco
  const { vaporDe, mueveVapor, chocaVapor } = await import('../src/race/momentos.js'), { STAGES } = await import('../src/data/stages.js'), { Track } = await import('../src/race/track.js'); const tv = new Track(STAGES[4]); generarObstaculos(STAGES[4], tv); const V = vaporDe(tv); if (!V) { console.error('FALLO momentos: sin vapor'); process.exit(1); } mueveVapor(V, 3);
  for (let i = 0; i < 400; i++) { const a = Math.random() * 6.28, r = { x: V.x + Math.cos(a) * Math.random() * 20, z: V.z + Math.sin(a) * Math.random() * 20 }; chocaVapor(V, r); if (chocaVapor(V, { ...r, x: r.x * 1 }) && Math.hypot(r.x - V.x, r.z - V.z) < V.W * 0.9) { console.error('FALLO momentos: dentro del vapor'); process.exit(1); } } console.log('OK: vapor sólido'); }
