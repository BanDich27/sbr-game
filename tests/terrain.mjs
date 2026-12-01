import { PISTAS_CAMINO } from './pistaCamino.mjs'; /* N2: etapas con camino de antes de N2 */
import { PISTA_DESIERTO } from './pistaCamino.mjs';
import { STAGES } from '../src/data/stages.js';
import { Track } from '../src/race/track.js';
import { terrenoEn, construirRios } from '../src/race/terrain.js';
const fail = m => { console.error('FALLO terreno:', m); process.exit(1); };
const st = PISTA_DESIERTO, tr = new Track(st), rios = construirRios(st, tr);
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
// T2: barro, hielo (agarre) y vado
{
  const { construirSuperficies } = await import('../src/race/terrain.js');
  const { getRacer } = await import('../src/data/racers.js');
  const { Racer } = await import('../src/race/racer.js');
  for (const [idx, tipo] of [[4, 'barro'], [5, 'hielo']]) {
    const s = STAGES[idx], t = new Track(s), rs = construirRios(s, t), sf = construirSuperficies(s, t).filter(f => !f.atajo);
    if (!sf.length || sf.some(f => f.tipo !== tipo)) fail('superficies de ' + tipo);
    if (terrenoEn(s, rs, sf[0].x, sf[0].z, 999, sf).tipo !== tipo) fail('punto dentro de la mancha = ' + tipo);
    if (terrenoEn(s, rs, sf[0].x + 5000, sf[0].z, 999, sf).tipo !== 'campo') fail('fuera = campo');
  }
  const s5 = PISTAS_CAMINO[4], t5 = new Track(s5), rs5 = construirRios(s5, t5), p5 = t5.pts[Math.round(0.25 * (t5.pts.length - 1))];
  if (terrenoEn(s5, rs5, p5.x, p5.z, 0).tipo !== 'vado') fail('vado en el cruce del camino');
  const s6 = STAGES[5], t6 = new Track(s6), sf6 = construirSuperficies(s6, t6).filter(f => !f.atajo);
  const r = new Racer(getRacer('johnny')); r.speed = 20; r.heading = 0; r.dirMov = 0; r.terreno = { tipo: 'hielo', vel: 1.05, resist: 0.9, agarre: 0.35 };
  r.heading = Math.PI / 2; let tAl = 0;
  for (let i = 0; i < 180; i++) { r.terreno = { tipo: 'hielo', vel: 1.05, resist: 0.9, agarre: 0.35 }; r.update(1 / 60, { acel: 1, giro: 0, sprint: false }, t6); r.x = 0; r.z = 0; if (Math.abs(Math.atan2(Math.sin(r.heading - r.dirMov), Math.cos(r.heading - r.dirMov))) < 0.1) { tAl = (i + 1) / 60; break; } }
  if (!(tAl > 0.3)) fail('en hielo dirMov debe tardar > 0.3 s en alinearse (' + tAl + ')');
  console.log('OK: barro, hielo con agarre y vado');
}
