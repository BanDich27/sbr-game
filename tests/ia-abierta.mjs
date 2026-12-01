// M2: la IA termina la etapa abierta (mapa con relieve y campo de distancias) y no se queda contra una pared > 3 s.
import { STAGES } from '../src/data/stages.js'; import { RACERS } from '../src/data/racers.js'; import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js'; import { initAi, aiInput } from '../src/race/ai.js'; import { crearRelieve } from '../src/race/relieve.js'; import { crearCampoMeta } from '../src/race/campoMeta.js';
let seed = 777; Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const fail = m => { console.error('FALLO ia-abierta:', m); process.exit(1); };
// M3: la etapa 4 en las 3 dificultades y el resto de etapas abiertas en normal
const casos = [...['facil', 'normal', 'dificil'].map(d => [STAGES.find(s => s.id === 4), d]), ...STAGES.filter(s => s.abierto && s.id !== 4).map(s => [s, 'normal'])];
for (const [st0, dif] of casos) { const st = { ...st0, relieveFisico: true };
  const track = new Track(st), rs = RACERS.slice(0, 4).map(d => new Racer(d)); rs.forEach(r => initAi(r, { dificultad: dif, etapa: st.id - 1 }));
  const race = new Race(track, rs); if (!track.campo || !track.relieve) fail('Race no creó relieve/campo');
  const quieto = rs.map(() => 0), NO = { acel: 0, giro: 0, sprint: false }; let maxQuieto = 0;
  for (let i = 0; i < 60 * 400 && rs.some(r => !r.finished); i++) {
    race.update(1 / 60, rs.map(r => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0])));
    if (race.state === 'resultados') race.state = 'carrera';
    rs.forEach((r, k) => { if (!r.finished && r.speed < 1.5 && !r.fx.stun && race.state === 'carrera') { quieto[k] += 1 / 60; maxQuieto = Math.max(maxQuieto, quieto[k]); } else quieto[k] = 0; });
  }
  if (rs.some(r => !r.finished)) fail(st.id + '/' + dif + ': no terminan ' + rs.filter(r => r.finished).length + '/4; t=' + rs.map(r => r.t.toFixed(2)).join(','));
  if (maxQuieto > 3.5) fail(st.id + '/' + dif + ': parado ' + maxQuieto.toFixed(1) + ' s');
  console.log('  etapa ' + st.id + ' ' + dif + ': terminan en ' + Math.max(...rs.map(r => r.time)).toFixed(0) + ' s, parada máx ' + maxQuieto.toFixed(1) + ' s');
}
console.log('OK: IA en mapa abierto');
