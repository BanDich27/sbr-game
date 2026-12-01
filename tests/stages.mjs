// Todas las etapas de STAGES: longitud razonable y carrera simulada que termina en 60-200 s.
import { PISTA_CAMINO } from './pistaCamino.mjs';
import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
for (const st of STAGES) {
  const track = new Track(st);
  if (track.length < (track.sinCamino ? 1400 : 1700) || track.length > 2600) { console.error('FALLO longitud etapa', st.id, track.length); process.exit(1); }
  if (track.sinCamino) { console.log('etapa', st.id, '(sin camino: la simulación la cubre ia-abierta.mjs)'); continue; } // N1b: un bot que sigue el eje choca con obstáculos repartidos por todo el mapa
  const r = new Racer(getRacer('johnny')), race = new Race(track, [r]);
  for (let i = 0; i < 60 * 300 && race.state !== 'resultados'; i++) {
    const q = track.pts[Math.min(400, r.hint + 6)];
    let d = Math.atan2(q.x - r.x, q.z - r.z) - r.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
    race.update(1 / 60, [{ acel: 1, giro: Math.max(-1, Math.min(1, d * 3)), sprint: i % 600 < 200 }]);
  }
  if (race.state !== 'resultados' || race.time < 60 || race.time > 200) { console.error('FALLO etapa', st.id, race.state, race.time); process.exit(1); }
  console.log('etapa', st.id, race.time.toFixed(1), 's');
}
console.log(`OK: ${STAGES.length} etapas`);
// V6: clima determinista
{ const { llueve, gris } = await import('../src/data/clima.js'); const { STAGES } = await import('../src/data/stages.js'); const { Track } = await import('../src/race/track.js'); const { Racer } = await import('../src/race/racer.js'); const { getRacer } = await import('../src/data/racers.js');
  const f = m => { console.error('FALLO clima:', m); process.exit(1); };
  if (!llueve(STAGES[4], 20261201) || !llueve(STAGES[4], 20261202)) f('Misisipi siempre llueve'); if (llueve(STAGES[0], 20261202) || llueve(STAGES[6], 20261202) || llueve(STAGES[2], 20261202) || llueve(STAGES[1], 20261202)) f('otras etapas secas');
  if (llueve(STAGES[3], 20261201) === llueve(STAGES[3], 20261202) || llueve(STAGES[3], 20261202) !== llueve(STAGES[3], 20261202) || STAGES[3].decor !== 'llanura') f('Llanuras: días alternos y determinista');
  if (gris(0xffffff, 0) !== 0xffffff || gris(0xffffff, 1) !== 0x828282) f('gris');
  const tr = new Track(PISTA_CAMINO), seco = new Racer(getRacer('johnny')), mojado = new Racer(getRacer('johnny')); seco.x = mojado.x = tr.pts[5].x; seco.z = mojado.z = tr.pts[5].z; tr.clima = null; seco.update(1 / 60, { acel: 1, giro: 0, sprint: false }, tr); tr.clima = { lluvia: true }; mojado.update(1 / 60, { acel: 1, giro: 0, sprint: false }, tr);
  if (seco.terreno.vel !== 1 || mojado.terreno.vel !== 0.9 || mojado.terreno.tipo !== 'camino') f('lluvia: camino ×0.9 (' + mojado.terreno.vel + ')');
  console.log('OK: clima'); }
