// QA: impostor LOD (G1b) y bocadillos (F7). Sin WebGL: stub mínimo de canvas como en render.mjs.
import { PISTA_CAMINO } from './pistaCamino.mjs';
import { readFileSync } from 'node:fs';
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ width: 0 })), set: (t, k, v) => ((t[k] = v), true) });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
const fail = m => { console.error('FALLO qa:', m); process.exit(1); };
const { RACERS } = await import('../src/data/racers.js');
const { impostor } = await import('../src/render/characters.js');

// 1) Impostor LOD: R4 bloques fusionados en UNA malla con color por vértice, posiciones finitas.
for (const d of RACERS) {
  const g = impostor(d);
  let n = 0;
  g.traverse(o => {
    if (!o.isMesh) return;
    n++;
    const pos = o.geometry?.attributes?.position;
    if (!pos || pos.count === 0) fail(`${d.id}: impostor con malla vacía`);
    for (let i = 0; i < pos.array.length; i += 37) if (!Number.isFinite(pos.array[i])) fail(`${d.id}: impostor con posición no finita`);
  });
  const esperadas = 1;
  if (n !== esperadas) fail(`${d.id}: impostor con ${n} mallas (se esperan ${esperadas})`);
}

// 2) Bocadillos (F7) en src/game.js: las claves de FRASES deben ser ids de corredor reales
//    (si no, esas frases nunca se usan) y el bocadillo debe añadirse ANTES que la etiqueta
//    de nombre, porque game.js oculta/muestra m.children[último] como etiqueta.
const src = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const frases = src.match(/const FRASES = \{([^;]*)\};/);
if (!frases) fail('no se encuentra FRASES en src/game.js');
const claves = [...frases[1].matchAll(/(\w+):\s*\[/g)].map(m => m[1]).filter(k => k !== 'default');
const ids = new Set(RACERS.map(r => r.id));
for (const k of claves) if (!ids.has(k)) fail(`FRASES.${k} no es id de corredor`);
const iBub = src.indexOf('m.add(bub)'), iTag = src.indexOf('m.add(nameTag(ap || nombreCorto(d)');
if (iBub < 0 || iTag < 0 || iBub > iTag) fail('el bocadillo debe añadirse antes que nameTag (m.children[último])');

console.log(`OK: impostor LOD (${RACERS.length} corredores), bocadillos F7 (${claves.length} claves, orden de hijos)`);
// F5: partes del Cadáver Santo (3 por etapa, se recogen una sola vez y dan resistencia)
{
  const { Track } = await import('../src/race/track.js'), { Racer } = await import('../src/race/racer.js'), { Race } = await import('../src/race/race.js');
  const { STAGES } = await import('../src/data/stages.js'), { RACERS } = await import('../src/data/racers.js');
  const rc = new Race(new Track(PISTA_CAMINO), [new Racer(RACERS[0]), new Racer(RACERS[1])]);
  if (rc.partes.length !== 3) { console.error('FALLO partes: no hay 3'); process.exit(1); }
  const p = rc.partes[0]; rc.racers[0].x = p.x; rc.racers[0].z = p.z; rc.racers[0].stamina = 0.2; rc.recogerPartes(); rc.racers[1].x = p.x; rc.racers[1].z = p.z; rc.recogerPartes();
  if (rc.racers[0].partes !== 1 || rc.racers[1].partes !== 0 || rc.racers[0].stamina < 0.49) { console.error('FALLO partes: recogida'); process.exit(1); }
  console.log('OK: partes del Cadáver Santo');
}
// F5: ninguna parte cae en el agua
{
  const { Track } = await import('../src/race/track.js'), { construirPartes, construirRios, terrenoEn } = await import('../src/race/terrain.js'), { STAGES } = await import('../src/data/stages.js');
  for (const st of STAGES) { const t = new Track(st); for (const p of construirPartes(st, t)) if (terrenoEn(st, construirRios(st, t), p.x, p.z, 999).tipo === 'agua') { console.error('FALLO partes en agua', st.id); process.exit(1); } }
  console.log('OK: partes fuera del agua');
}
// H11: carrera de un solo corredor (Contrarreloj/Exploración, sin rivales) completa la etapa
{
  const { Track } = await import('../src/race/track.js'), { Racer } = await import('../src/race/racer.js'), { Race } = await import('../src/race/race.js');
  const { STAGES } = await import('../src/data/stages.js'), { RACERS } = await import('../src/data/racers.js');
  const track = new Track(PISTA_CAMINO), p = new Racer(RACERS[0]), race = new Race(track, [p]);
  for (let i = 0; i < 60 * 400 && race.state !== 'resultados'; i++) {
    const q = track.pts[Math.min(400, p.hint + 6)];
    let d = Math.atan2(q.x - p.x, q.z - p.z) - p.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
    race.update(1 / 60, [{ acel: 1, giro: Math.max(-1, Math.min(1, d * 3)), sprint: i % 600 < 200 }]);
  }
  if (race.state !== 'resultados' || !p.finished) fail('un solo corredor no completa la etapa');
  const res = race.results();
  if (res.length !== 1 || res[0] !== p) fail('results() de un solo corredor incorrecto');
  if (race.position(p) !== 1 || p.estimado || !(race.time > 0) || !Number.isFinite(p.time)) fail('posición/tiempo de un solo corredor incorrectos');
  console.log('OK: carrera de un solo corredor completa la etapa');
}

// QA: modelos CC0 (O1/D1, O16). En Node no hay window: precargarModelos resuelve al instante sin modelos; los obstáculos
// usan su primitiva (null). O13/O14: raptor y bisonte de bloques se construyen sin GLB ni DOM.
{
  const { precargarModelos, geoObstaculo, geoMovil } = await import('../src/render/modelos.js');
  const { raptorBloque, raptorJinete } = await import('../src/render/criaturasBloque.js');
  const M = await precargarModelos(100);
  if (!M || typeof M !== 'object') fail('precargarModelos no devuelve objeto');
  const gc = geoObstaculo('cactus'); if (!gc?.attributes?.color) fail('obstáculo cactus de bloques sin color por vértice (O19)');
  const bis = geoMovil('bisonte'); if (!bis?.attributes?.color) fail('bisonte de bloques sin color por vértice');
  bis.computeBoundingBox(); const bb = bis.boundingBox;
  if (bb.min.y < -0.05 || bb.max.z - bb.min.z < 2.8 || bb.max.z - bb.min.z > 4) fail('bisonte: base o largo fuera de medida');
  const rj = raptorJinete(true, 0x1a1a6a); if (rj.visible || typeof rj.userData.mixer?.update !== 'function') fail('raptor del jinete: debe empezar oculto y tener mixer');
  rj.userData.mixer.update(0.1);
  let n = 0; raptorBloque().traverse(o => { if (o.isMesh) n++; }); if (n === 0 || n > 40) fail('raptor de bloques: mallas ' + n + ' (fusionado esperado)');
  console.log('OK: modelos sin GLB (obstáculos, raptor y bisonte de bloques)');
}
{ // S4: migración de partidas guardadas antiguas
  const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => delete mem[k] };
  const { save } = await import('../src/storage.js');
  mem.sbrSave = JSON.stringify({ player: 'johnny', camp: { etapaActual: 4 } }); if (save.get().camp.etapaActual !== 6) { console.error('FALLO qa: migración de partida'); process.exit(1); }
  mem.sbrSave = JSON.stringify({ v: 2, player: 'johnny', camp: { etapaActual: 4 } }); if (save.get().camp.etapaActual !== 4) { console.error('FALLO qa: partida ya migrada'); process.exit(1); }
  delete globalThis.localStorage;
}
console.log('OK: migración de partidas');

// AA4/QA: tabla general del campeonato. vistaPrevia no muta el estado, la gran final da ×1,5 y sin némesis no hay error.
{
  const { Campeonato, ULTIMA_ETAPA_CAMPEONATO } = await import('../src/race/stageRun.js');
  const { nemesisDe } = await import('../src/race/nemesis.js');
  const ids = ['a', 'b', 'c'];
  const c = new Campeonato(ids, { etapaActual: 0 });
  const res = [{ id: 'a', finished: true, time: 100 }, { id: 'b', finished: true, time: 101 }, { id: 'c', finished: true, time: 102 }];
  const antes = JSON.stringify(c.toJSON());
  const vp = c.vistaPrevia(res);
  if (JSON.stringify(c.toJSON()) !== antes) fail('vistaPrevia muta el campeonato');
  if (vp.some(g => !Number.isFinite(g.puntos) || !Number.isFinite(g.tiempoTotal))) fail('vistaPrevia con NaN');
  const base = c.calcular(res).puntos.a;
  c.etapaActual = ULTIMA_ETAPA_CAMPEONATO;
  const fin = c.calcular(res).puntos.a;
  if (Math.abs(fin - base * 1.5) > 1) fail(`gran final sin ×1,5 (${base} -> ${fin})`);
  if (nemesisDe(undefined) !== null || nemesisDe({ puntos: {} }) !== null) fail('nemesisDe sin némesis no es null');
}
console.log('OK: tabla general del campeonato (vistaPrevia, gran final, sin némesis)');
