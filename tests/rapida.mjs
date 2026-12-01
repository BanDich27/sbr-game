// CC1: Carrera rápida (pura) y duración con IA
import { tramoRapido, elegirRivales, premioRapido, LARGO_RAPIDA } from '../src/race/rapida.js'; import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { construirBandas } from '../src/race/bandas.js';
import { RACERS } from '../src/data/racers.js'; import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js'; import { initAi, aiInput } from '../src/race/ai.js';
const fail = m => { console.error('FALLO rapida:', m); process.exit(1); };
for (const st of STAGES.filter(s => s.sinCamino)) for (const sem of [1, 77, 5000]) { const t = tramoRapido(st, sem); if (t.largo < 900 || t.largo > 1100 || !t.rapida) fail('largo ' + t.largo + ' E' + st.id);
  const tr = new Track(t), bandas = construirBandas(t, tr); for (const b of bandas) if (b.tipo !== 'bosque' && Math.abs(b.cz - t.largo) < (b.fondo || b.ancho || 20) / 2 + 40) fail('banda sobre la meta en E' + st.id); }
const ids = RACERS.map(r => r.id), a = elegirRivales(ids, 5, 42), b = elegirRivales(ids, 5, 42), c = elegirRivales(ids, 5, 43);
if (a.length !== 5 || new Set(a).size !== 5 || a.join() !== b.join() || a.join() === c.join()) fail('elegirRivales'); if (premioRapido({ dolares: 1000, xp: 100 }).dolares !== 400) fail('premio ×0.4');
// duración media con IA ≤ 100 s (6 corredores, E1/E4/E7)
let seed = 4242; Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tiempos = []; for (const id of [1, 4, 7]) { const st = { ...tramoRapido(STAGES.find(s => s.id === id), 9), relieveFisico: true }, tr = new Track(st), rs = RACERS.slice(0, 6).map(d => new Racer(d)); rs.forEach(r => initAi(r, { dificultad: 'normal', etapa: id - 1 })); const race = new Race(tr, rs), NO = { acel: 0, giro: 0, sprint: false };
  for (let i = 0; i < 60 * 300 && rs.some(r => !r.finished); i++) { race.update(1 / 60, rs.map(r => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0]))); if (race.state === 'resultados') race.state = 'carrera'; }
  if (rs.some(r => !r.finished)) fail('no terminan en E' + id); tiempos.push(Math.max(...rs.map(r => r.time))); }
const med = tiempos.reduce((x, y) => x + y, 0) / tiempos.length; if (med > 100) fail('duración media ' + med.toFixed(0) + ' s (> 100)');
console.log('OK: carrera rápida (tramos, rivales, premio; último de media ' + med.toFixed(0) + ' s)');
// DD3: la rápida siempre tiene un evento a mitad y un atajo con riesgo (7 etapas × varias semillas)
{ const { garantiasRapida, tramoRapido } = await import('../src/race/rapida.js');
  for (const st of STAGES.filter(s => s.sinCamino)) for (let sem = 1; sem <= 20; sem++) { const g = garantiasRapida(tramoRapido(st, sem)); if (!g.evento) fail('sin evento a mitad en E' + st.id); if (!g.atajo) fail('sin atajo con riesgo en E' + st.id); }
  console.log('OK: la rápida garantiza evento y atajo en las 7 etapas'); }
