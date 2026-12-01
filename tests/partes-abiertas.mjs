// X8: en las etapas abiertas las 3 partes están lejos del camino, en terreno transitable, alcanzables y son deterministas.
import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js';
import { RACERS } from '../src/data/racers.js'; import { terrenoEn } from '../src/race/terrain.js';
const fail = m => { console.error('FALLO partes-abiertas:', m); process.exit(1); };
let n = 0;
for (const st0 of STAGES.filter(s => s.abierto)) {
  const st = { ...st0, relieveFisico: true }, mk = () => { const tr = new Track(st); return { tr, race: new Race(tr, RACERS.slice(0, 2).map(d => new Racer(d))) }; };
  const a = mk(), b = mk(); if (a.race.partes.length !== 3) fail(st.id + ': nº de partes');
  a.race.partes.forEach((p, i) => {
    const q = b.race.partes[i]; if (Math.abs(p.x - q.x) > 1e-6 || Math.abs(p.z - q.z) > 1e-6) fail(st.id + ': no determinista');
    if (a.tr.relieve.muro(p.x, p.z) || terrenoEn(st, a.tr.rios, p.x, p.z, 999).tipo === 'agua') fail(st.id + ': parte en muro/agua');
    if (!(a.tr.campo.restante(p.x, p.z) < 1e4)) fail(st.id + ': parte inalcanzable');
    if (st.decor !== 'ciudad' && a.tr.restante(p.x, p.z, 0, true).dist < 50) fail(st.id + ': parte a ' + a.tr.restante(p.x, p.z, 0, true).dist.toFixed(0) + ' u del camino'); n++;
  });
}
console.log('OK: partes en sitios de riesgo-premio (' + n + ' partes)');
