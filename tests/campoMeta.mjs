import { PISTAS_CAMINO } from './pistaCamino.mjs'; /* N2: etapas con camino de antes de N2 */
const { crearCampoMeta, LEJOS } = await import('../src/race/campoMeta.js'); const { crearRelieve } = await import('../src/race/relieve.js');
const { STAGES } = await import('../src/data/stages.js'); const { Track } = await import('../src/race/track.js');
const fail = m => { console.error('FALLO campoMeta:', m); process.exit(1); };
const st = PISTAS_CAMINO.find(s => s.id === 5), tr = new Track(st), R = crearRelieve(st, tr); const t0 = Date.now(); const C = crearCampoMeta(st, tr, R); const ms = Date.now() - t0;
if (ms > 6000) fail('tarda ' + ms + ' ms');
const p0 = tr.pts[0], m = tr.meta, recta = Math.hypot(p0.x - m.x, p0.z - m.z), L = tr.acum[tr.acum.length - 1];
if (!(C.salida >= recta * 0.9 && C.salida <= L * 1.6)) fail('salida fuera de rango: ' + C.salida + ' (recta ' + recta + ', camino ' + L + ')');
// a lo largo del camino el valor baja (con tolerancia por las cuestas)
let prev = Infinity, bajadas = 0, n = 0; for (let t = 0.02; t < 0.98; t += 0.02) { const p = tr.pointAt(t), v = C.restante(p.x, p.z); if (v < prev) bajadas++; prev = v; n++; } if (bajadas < n - 3) fail('no decrece a lo largo del camino (' + bajadas + '/' + n + ')');
// la meta vale ~0 y una pared (embudo) vale LEJOS
if (!(C.restante(m.x, m.z) < 40)) fail('meta ≈ 0: ' + C.restante(m.x, m.z));
const e = tr.pointAt(0.95), e2 = tr.pointAt(0.952), le = Math.hypot(e2.x - e.x, e2.z - e.z), wx = e.x - (e2.z - e.z) / le * 60, wz = e.z + (e2.x - e.x) / le * 60;
if (R.muro(wx, wz) && !(C.restante(wx, wz) > 5000)) fail('muro ≈ ∞: ' + C.restante(wx, wz));
// el camino es más rápido que el campo: un punto fuera del camino a la misma distancia recta tiene mayor coste
const a = tr.pointAt(0.3), b = tr.pointAt(0.302), lb = Math.hypot(b.x - a.x, b.z - a.z), fx = a.x - (b.z - a.z) / lb * 80, fz = a.z + (b.x - a.x) / lb * 80;
if (!(C.restante(fx, fz) > C.restante(a.x, a.z) - 20)) fail('fuera del camino no debería ser más cerca');
if (C.restante(1e6, 1e6) !== LEJOS) fail('fuera de la rejilla');
console.log('OK: campo de distancias a meta (' + ms + ' ms)');
// M1c: con track.campo el progreso del corredor sale del campo (más cerca de meta = mayor t)
{
  const { Racer } = await import('../src/race/racer.js'); const { getRacer } = await import('../src/data/racers.js');
  tr.relieve = R; tr.campo = C; const r = new Racer(getRacer('gyro')), pa = tr.pointAt(0.3), pb = tr.pointAt(0.7);
  r.x = pa.x; r.z = pa.z; r.update(1 / 60, { acel: 0, giro: 0, sprint: false }, tr); const ta = r.t; r.x = pb.x; r.z = pb.z; r.update(1 / 60, { acel: 0, giro: 0, sprint: false }, tr);
  if (!(r.t > ta + 0.2)) fail('t sale del campo: ' + ta + ' → ' + r.t); if (!(r.restante < C.restante(pa.x, pa.z))) fail('restante');
  console.log('OK: t y restante desde el campo');
}
// M1e: llegada por cruce del plano de meta dentro del ancho del embudo
{
  const { cruzaMeta } = await import('../src/race/campoMeta.js'); const m = tr.meta, P = tr.pts, N = P.length - 1, gx = P[N].x - P[N - 3].x, gz = P[N].z - P[N - 3].z, lg = Math.hypot(gx, gz), tx = gx / lg, tz = gz / lg;
  if (cruzaMeta(tr, m.x - tx * 10, m.z - tz * 10)) fail('antes del plano no llega'); if (!cruzaMeta(tr, m.x + tx * 3, m.z + tz * 3)) fail('al cruzar el plano llega');
  if (cruzaMeta(tr, m.x + tx * 3 - tz * 80, m.z + tz * 3 + tx * 80)) fail('fuera del embudo no llega'); if (!cruzaMeta(tr, m.x + tx * 3 - tz * 30, m.z + tz * 3 + tx * 30)) fail('dentro del ancho llega');
  console.log('OK: meta de lado a lado');
}
