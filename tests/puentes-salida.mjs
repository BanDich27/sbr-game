// QA: ninguna roca/árbol sólido cierra el paso de salida (ni entrada) de un puente o vado en las 7 etapas (holgura ≥ 1.5 u al carril).
import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { generarObstaculos } from '../src/race/obstacles.js'; import { coordBanda } from '../src/race/bandas.js';
const fail = m => { console.error('FALLO puentes-salida:', m); process.exit(1); };
let n = 0;
for (const id of [1, 2, 3, 4, 5, 6, 7]) {
  const st = { ...STAGES.find(x => x.id === id), relieveFisico: true }, track = new Track(st), obs = generarObstaculos(st, track);
  for (const b of track.bandas || []) {
    if (!['barranco', 'rio'].includes(b.tipo)) continue; const esp = (b.fondo || b.ancho || 20) / 2;
    for (const h of b.huecos) {
      if (h.tipo !== 'puente' && h.tipo !== 'vado') continue; n++;
      for (const o of obs) { if (o.bajo || o.enAgua) continue; const c = coordBanda(b, o.x, o.z); if (Math.abs(c.v) > esp + 25 || Math.abs(c.v) < esp - 2) continue;
        const holgura = Math.abs(c.u - h.u) - o.r - (h.ancho / 2 + 1); if (holgura < 1.5) fail(`E${id} ${b.tipo} ${h.tipo}@u=${h.u.toFixed(0)}: ${o.tipo}@(${o.x.toFixed(1)},${o.z.toFixed(1)}) cierra el paso (holgura ${holgura.toFixed(2)} u)`); }
    }
  }
}
if (n < 30) fail(`solo ${n} huecos revisados (se esperaban ≥ 30)`);
console.log(`OK: ningún sólido cierra la salida/entrada de puentes y vados (${n} huecos, 7 etapas)`);
