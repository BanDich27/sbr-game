import { STAGES } from '../src/data/stages.js';
import { Track } from '../src/race/track.js';
import { terrenoEn, construirRios } from '../src/race/terrain.js';
const fail = m => { console.error('FALLO terreno:', m); process.exit(1); };
const st = STAGES[1], tr = new Track(st), rios = construirRios(st, tr);
if (rios.length !== 1) fail('rios');
const i = Math.round(0.4 * 400), p = tr.pts[i];
if (terrenoEn(st, rios, p.x, p.z, 0).tipo !== 'camino') fail('el puente (camino) tiene prioridad');
const s = rios[0], nx = s.bx - s.ax, nz = s.bz - s.az, l = Math.hypot(nx, nz);
const ex = p.x + nx / l * 60, ez = p.z + nz / l * 60;
if (terrenoEn(st, rios, ex, ez, 60).tipo !== 'agua') fail('agua');
if (terrenoEn(st, rios, p.x + 400, p.z + 400, 500).tipo !== 'campo') fail('campo');
console.log('OK: terreno camino/agua/campo');
// F1: pozos recargan resistencia a baja velocidad.
{
  const { getRacer } = await import('../src/data/racers.js');
  const { Racer } = await import('../src/race/racer.js');
  const r = new Racer(getRacer('johnny')), w = tr.pozos?.[0] || (tr.pozos = (await import('../src/race/terrain.js')).construirPozos(st, tr))[0];
  r.x = w.x; r.z = w.z; r.speed = 0; r.stamina = 0.3;
  for (let i = 0; i < 60; i++) { r.x = w.x; r.z = w.z; r.update(1 / 60, { acel: 0, giro: 0, sprint: false }, tr); }
  if (!(r.stamina > 0.55) || !r.enPozo) fail('pozo no recarga ' + r.stamina);
  console.log('OK: pozos');
}
