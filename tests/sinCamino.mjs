// N1a: etapa 4 sin camino: eje recto interno, límites, parrilla de lado a lado y meta (spec docs/specs/sin-camino.md).
import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js'; import { RACERS } from '../src/data/racers.js'; import { cruzaMeta } from '../src/race/campoMeta.js';
const fail = m => { console.error('FALLO sinCamino:', m); process.exit(1); };
const st = { ...STAGES.find(s => s.id === 4) }; if (!st.sinCamino) fail('la etapa 4 no es sinCamino');
const tr = new Track(st);
if (!tr.sinCamino || tr.pts.some(p => Math.abs(p.x) > 1e-6)) fail('el eje no es recto');
const m = tr.pointAt(0.5); if (Math.abs(m.x) > 1e-6 || Math.abs(m.z - st.largo / 2) > 2) fail('pointAt(0.5) = ' + m.x + ',' + m.z);
if (Math.abs(tr.length - st.largo) > 1) fail('longitud ' + tr.length);
const L = tr.limites; if (L.xMin !== -st.anchoMapa / 2 || L.xMax !== st.anchoMapa / 2 || L.zMin !== -40 || L.zMax !== st.largo + 120) fail('límites');
const race = new Race(tr, RACERS.map(d => new Racer(d)));
const xs = race.racers.map(r => [r.x, r.z]);
for (const [x, z] of xs) if (x < L.xMin || x > L.xMax || z < L.zMin || z > 0) fail('parrilla fuera de límites/detrás de la línea');
for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) if (Math.hypot(xs[i][0] - xs[j][0], xs[i][1] - xs[j][1]) < 3) fail('parrilla con solapes');
const emb = st.embudo.ancho / 2;
if (!cruzaMeta(tr, emb - 1, st.largo + 1) || !cruzaMeta(tr, -(emb - 1), st.largo + 1) || cruzaMeta(tr, emb + 20, st.largo + 1) || cruzaMeta(tr, 0, st.largo - 5)) fail('cruzaMeta');
// N1b: ningún punto da bonificación de camino; no hay pasillo llano en el eje; obstáculos y decorado cerca del eje
const { terrenoEn } = await import('../src/race/terrain.js'), { crearRelieve } = await import('../src/race/relieve.js'), { generarObstaculos } = await import('../src/race/obstacles.js');
let sd = 12345; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 200; i++) { const x = (rnd() - 0.5) * st.anchoMapa, z = rnd() * st.largo, d = Math.abs(x); if (terrenoEn(st, tr.rios || [], x, z, d, []).tipo === 'camino') fail('terrenoEn devuelve camino en ' + x.toFixed(0) + ',' + z.toFixed(0)); }
const R = crearRelieve(st, tr); let hmax = 0, hmin = 0; for (let z = 100; z < st.largo - 100; z += 10) { const h = R.altura(0, z); hmax = Math.max(hmax, h); hmin = Math.min(hmin, h); }
if (hmax - hmin < 1) fail('el eje es un pasillo llano (' + hmin.toFixed(1) + '..' + hmax.toFixed(1) + ')');
tr.relieve = R; const obs = generarObstaculos(st, tr); if (!obs.some(o => Math.abs(o.x) < 10 && o.z > 60 && o.z < st.largo - 60)) fail('sin obstáculos cerca del eje');
console.log('OK: etapa 4 sin camino (eje recto, límites, parrilla, meta, sin pasillo ni bonificación)');
