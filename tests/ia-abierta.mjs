// M2: la IA termina la etapa abierta (mapa con relieve y campo de distancias) y no se queda contra una pared > 3 s.
import { coordBanda } from '../src/race/bandas.js';
import { STAGES } from '../src/data/stages.js'; import { RACERS } from '../src/data/racers.js'; import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js'; import { initAi, aiInput } from '../src/race/ai.js'; import { crearRelieve } from '../src/race/relieve.js'; import { crearCampoMeta } from '../src/race/campoMeta.js';
let seed = 777; Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const fail = m => { console.error('FALLO ia-abierta:', m); process.exit(1); };
// M3: la etapa 4 en las 3 dificultades y el resto de etapas abiertas en normal
const casos = [...['facil', 'normal', 'dificil'].map(d => [STAGES.find(s => s.id === 4), d]), ...STAGES.filter(s => s.abierto && s.id !== 4).map(s => [s, 'normal'])];
for (const [st0, dif] of casos) { const st = { ...st0, relieveFisico: true };
  const track = new Track(st), rs = RACERS.slice(0, dif === 'normal' && st.sinCamino ? 11 : 4).map(d => new Racer(d)); rs.forEach(r => initAi(r, { dificultad: dif, etapa: st.id - 1 })); // N2: en normal, los 11 corredores en cada etapa sin camino
  const race = new Race(track, rs); if (!track.campo || !track.relieve) fail('Race no creó relieve/campo');
  const cruces = new Map(), vPrev = new Map(); // N4e: hueco por el que cruza cada corredor cada banda
  const quieto = rs.map(() => 0), NO = { acel: 0, giro: 0, sprint: false }; let maxQuieto = 0;
  for (let i = 0; i < 60 * 400 && rs.some(r => !r.finished); i++) {
    race.update(1 / 60, rs.map(r => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0])));
    if (race.state === 'resultados') race.state = 'carrera';
    if (st.sinCamino && dif === 'normal') for (const b of track.bandas) { if (b.tipo === 'bosque' || b.huecos.length < 2) continue; for (const r of rs) { const c = coordBanda(b, r.x, r.z), key = r.def.id + b.cz, pv = vPrev.get(key); vPrev.set(key, c.v); if (pv !== undefined && pv < 0 && c.v >= 0) { let bi = 0, bd = Infinity; b.huecos.forEach((h, j) => { if (Math.abs(h.u - c.u) < bd) { bd = Math.abs(h.u - c.u); bi = j; } }); (cruces.get(b) || cruces.set(b, new Set()).get(b)).add(bi); } } }
    rs.forEach((r, k) => { if (!r.finished && r.speed < 1.5 && !r.fx.stun && race.state === 'carrera') { quieto[k] += 1 / 60; maxQuieto = Math.max(maxQuieto, quieto[k]); } else quieto[k] = 0; });
  }
  if (rs.some(r => !r.finished)) fail(st.id + '/' + dif + ': no terminan ' + rs.filter(r => r.finished).length + '/' + rs.length + '; t=' + rs.map(r => r.t.toFixed(2)).join(',') + ' ' + rs.filter(r => !r.finished).map(r => r.def.id + '@' + r.x.toFixed(0) + ',' + r.z.toFixed(0) + ' h' + (track.relieve?.altura(r.x, r.z) ?? 0).toFixed(1) + ' hd' + r.heading.toFixed(2) + ' v' + r.speed.toFixed(1)).join(' '));
  if (st.sinCamino && dif === 'normal') { const rep = track.bandas.filter(b => b.tipo !== 'bosque' && b.huecos.length >= 2).map(b => b.tipo + '@' + b.cz + ':' + (cruces.get(b)?.size || 0)); console.log('    huecos distintos por banda: ' + rep.join(' ')); const unicas = track.bandas.filter(b => b.tipo !== 'bosque' && b.huecos.length >= 2 && (cruces.get(b)?.size || 0) < 2); if (unicas.length > 1) fail(st.id + '/normal: todos cruzan por el mismo hueco en ' + unicas.map(b => b.tipo + '@' + b.cz).join(', ') + ' (se tolera una banda; la primera manzana de Nueva York tiene una calle frente a la salida)'); } // N4e: rutas distintas
  if (maxQuieto > 3.5) fail(st.id + '/' + dif + ': parado ' + maxQuieto.toFixed(1) + ' s');
  if (st.sinCamino && Math.max(...rs.map(r => r.time)) > 240) fail(st.id + '/' + dif + ': el último tarda ' + Math.max(...rs.map(r => r.time)).toFixed(0) + ' s (> 240)'); // N2: spec sin-camino §6
  { const sj = rs.reduce((n, r) => n + (r.saltosBarranco || 0), 0), cj = rs.reduce((n, r) => n + (r.cayoBarranco || 0), 0); if (sj || cj) console.log('  saltos de barranco etapa ' + st.id + ' ' + dif + ': ' + sj + ' (caídas ' + cj + ')'); }
  console.log('  etapa ' + st.id + ' ' + dif + ': terminan en ' + Math.max(...rs.map(r => r.time)).toFixed(0) + ' s, parada máx ' + maxQuieto.toFixed(1) + ' s');
}
// R1a: con 8 rivales en la etapa 4 no van en fila: dispersión lateral (desv. típica de la distancia al camino) ≥ 25 u entre t 0.3 y 0.7
{
  const st = { ...STAGES.find(s => s.id === 4), relieveFisico: true }, track = new Track(st), rs = RACERS.slice(0, 8).map(d => new Racer(d)); rs.forEach(r => initAi(r, { dificultad: 'normal', etapa: 3 }));
  const race = new Race(track, rs), NO = { acel: 0, giro: 0, sprint: false }, mu = [], cruce = new Map();
  for (let i = 0; i < 60 * 300 && rs.some(r => !r.finished); i++) {
    race.update(1 / 60, rs.map(r => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0])));
    if (race.state === 'resultados') race.state = 'carrera';
    if (i % 60 === 0) for (const r of rs) if (r.t > 0.3 && r.t < 0.7) mu.push(track.restante(r.x, r.z, 0, true).dist);
    for (const r of rs) if (st.sinCamino && !cruce.has(r) && r.z >= 645) cruce.set(r, r.x); // N1: x al cruzar el barranco
  }
  const m = mu.reduce((a, b) => a + b, 0) / mu.length, sd = Math.sqrt(mu.reduce((a, b) => a + (b - m) ** 2, 0) / mu.length);
  console.log('  dispersión lateral E4: ' + sd.toFixed(1) + ' u (media ' + m.toFixed(1) + ')');
  if (!(sd >= (st.sinCamino ? 12 : 25))) fail('rivales en fila: dispersión ' + sd.toFixed(1)); // N1a: en la etapa sin camino la IA aún usa el pasillo antiguo; N1c lo sube
  if (st.sinCamino) { const us = [-150, -20, 70, 150], usados = new Set([...cruce.values()].map(x => us.reduce((b, u, k) => (Math.abs(x - u) < Math.abs(x - us[b]) ? k : b), 0))); console.log('  puentes del barranco usados: ' + [...usados].join(',')); if (usados.size < 2) fail('los rivales usan un solo puente: ' + [...cruce.values()].map(x => x.toFixed(0)).join(',')); }
  if (rs.some(r => !r.finished)) fail('dispersión: no terminan: ' + rs.filter(r => !r.finished).map(r => r.def.id + '@' + r.x.toFixed(0) + ',' + r.z.toFixed(0) + ' h' + (track.relieve.altura(r.x, r.z)).toFixed(1)).join(' '));
}
console.log('OK: IA en mapa abierto');
