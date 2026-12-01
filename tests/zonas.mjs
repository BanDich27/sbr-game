// Y3: zonas de evento (aviso → golpe → recarga; se esquivan saltando).
import { STAGES } from '../src/data/stages.js'; import { RACERS } from '../src/data/racers.js'; import { Track } from '../src/race/track.js'; import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js';
const fail = m => { console.error('FALLO zonas:', m); process.exit(1); };
const st = { ...STAGES[0], relieveFisico: true }, track = new Track(st), rs = RACERS.slice(0, 2).map(d => new Racer(d)), race = new Race(track, rs);
const z = race.zonas.lista[0]; if (!z || z.estado !== 'idle') fail('sin zona en la etapa 1');
const [a, b] = rs; a.x = z.x; a.z = z.z; b.x = z.x + 3; b.z = z.z; b.y = 1; // b salta
race.state = 'carrera'; let aviso = false, golpe = false;
for (let i = 0; i < 200 && !golpe; i++) { race.zonas.update(1 / 30); for (const e of race.stands.events.splice(0)) if (e.tipo === 'zona') { if (e.fase === 'aviso') aviso = true; if (e.fase === 'golpe') golpe = true; } }
if (!aviso || !golpe) fail('aviso/golpe ' + aviso + golpe);
if (!(a.fx.speedMult < 1 || a.st.efectos.some(e => e.tipo === 'speedMult'))) fail('el que estaba dentro no fue golpeado');
if (b.st.efectos.some(e => e.tipo === 'speedMult' && e.v === 0.6)) fail('el que salta debe esquivar');
if (z.estado !== 'cd') fail('debe recargarse'); a.x = b.x = 1e5; for (let i = 0; i < 400; i++) race.zonas.update(1 / 30); if (z.estado !== 'idle') fail('no vuelve a idle');
console.log('OK: zonas de evento (aviso, golpe, esquiva, recarga)');
// Z2 / QA-153: en todas las etapas las zonas no están en muros ni agua y son alcanzables
{
  const { terrenoEn } = await import('../src/race/terrain.js'); let n = 0;
  for (const s of STAGES) { const st2 = { ...s, relieveFisico: !!s.abierto }, tr = new Track(st2), rc = new Race(tr, RACERS.slice(0, 2).map(d => new Racer(d)));
    for (const q of rc.zonas.lista) { n++; if (tr.relieve && (tr.relieve.muro(q.x, q.z) || !(tr.campo.restante(q.x, q.z) < 1e4))) fail(s.id + ': zona ' + q.tipo + ' en muro o inalcanzable'); if (terrenoEn(st2, tr.rios || [], q.x, q.z, 999).tipo === 'agua') fail(s.id + ': zona ' + q.tipo + ' en el agua'); } }
  if (n < 8) fail('pocas zonas: ' + n); console.log('OK: zonas con sentido en las 7 etapas (' + n + ')');
}
{ // AA3: cada tipo de zona tiene icono para minimapa y mapa grande
  const { ZONA_ICONO } = await import('../src/ui/zonaIconos.js'); const { ZONAS: Z } = await import('../src/race/zonas.js');
  for (const t of Object.keys(Z)) if (!ZONA_ICONO[t]) { console.error('FALLO zonas: sin icono para ' + t); process.exit(1); }
  console.log('OK: icono por tipo de zona');
}
