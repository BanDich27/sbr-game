import { STAGES } from '../src/data/stages.js';
import { RACERS } from '../src/data/racers.js';
import { DIFICULTADES } from '../src/data/dificultad.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race, estimarTiempo } from '../src/race/race.js';
import { initAi, aiInput } from '../src/race/ai.js';
import { Campeonato } from '../src/race/stageRun.js';
const fail = m => { console.error('FALLO dificultad:', m); process.exit(1); };
// Rango de ritmo por nivel y rampa por etapa
for (const [k, D] of Object.entries(DIFICULTADES)) for (let e = 0; e < 5; e++) {
  const r = new Racer(RACERS[1]); initAi(r, { dificultad: k, etapa: e });
  const lo = D.ritmo[0] + e * D.rampaEtapa, hi = D.ritmo[1] + e * D.rampaEtapa;
  if (r.ai.dif < lo - 1e-9 || r.ai.dif > hi + 1e-9) fail(`ritmo ${k} etapa ${e}`);
}
// Fácil más lenta que Difícil (media del tiempo del grupo de IA)
const track = new Track(STAGES[0]);
function media(dif) {
  const rs = RACERS.map(d => new Racer(d)); rs.forEach(r => initAi(r, { dificultad: dif, etapa: 0 }));
  const race = new Race(track, rs); const NO = { acel: 0, giro: 0, sprint: false };
  for (let i = 0; i < 60 * 40 && race.state !== 'resultados'; i++) race.update(1 / 60, rs.map((r, k) => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0])));
  return rs.reduce((s, r) => s + r.t, 0) / rs.length;
}
{ let a = 12345; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; } // semilla fija: sin flakiness
let sf = 0, sd = 0; for (let i = 0; i < 6; i++) { sf += media('facil'); sd += media('dificil'); }
if (!(sd > sf * 1.02)) fail(`Difícil no avanza más que Fácil (${sd} vs ${sf})`);
// Camp guarda dificultad
const c = new Campeonato(['a'], { dificultad: 'dificil', etapaActual: 1, puntos: { a: 0 }, tiempo: { a: 0 } });
if (c.toJSON().dificultad !== 'dificil') fail('dificultad no persiste');
// Tiempo estimado
const r = new Racer(RACERS[0]); r.t = 0.5; r.speed = 10;
const est = estimarTiempo(100, r, 2000);
if (!(est > 100 && Number.isFinite(est))) fail('estimarTiempo');
r.speed = 0; if (!Number.isFinite(estimarTiempo(100, r, 2000))) fail('estimarTiempo con velocidad 0');
// Race: rivales sin llegar reciben tiempo estimado al terminar el jugador
const a = new Racer(RACERS[0]), b = new Racer(RACERS[1]); const rc = new Race(track, [a, b]); rc.state = 'carrera';
rc.time = 100; a.finished = true; a.time = 100; b.t = 0.5; b.speed = 12; rc.update(1 / 60, [{ acel: 1, giro: 0, sprint: false }, { acel: 0, giro: 0, sprint: false }]);
if (rc.state !== 'resultados' || !b.estimado || !(b.time > a.time)) fail('resultados con estimado');
if (rc.results()[0] !== a) fail('orden de resultados ' + rc.results().map(x => x.def.id + ':' + x.time + ':' + x.finished + x.estimado));
// Datos: tres niveles con nombre y rangos bien ordenados (Fácil <= Normal <= Difícil)
const niv = ['facil', 'normal', 'dificil'].map(k => DIFICULTADES[k]);
if (niv.some(D => !D || !D.nombre || D.ritmo[0] > D.ritmo[1])) fail('datos de nivel');
if (!(niv[0].ritmo[1] <= niv[1].ritmo[1] && niv[1].ritmo[1] <= niv[2].ritmo[1])) fail('ritmos no ordenados');
if (!(niv[0].goma >= niv[1].goma && niv[1].goma >= niv[2].goma)) fail('goma no ordenada');
console.log('OK: dificultad y resultados justos');
