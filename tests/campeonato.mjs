import { Campeonato } from '../src/race/stageRun.js';
const fail = m => { console.error('FALLO campeonato:', m); process.exit(1); };
const R = (id, t) => ({ id, finished: t != null, time: t ?? 0 });
const c = new Campeonato(['a', 'b', 'c']);
c.registrar([R('a', 100), R('b', 105), R('c', null)]);
c.registrar([R('b', 100), R('a', 110), R('c', 120)]);
if (c.puntos.a !== 18 || c.puntos.b !== 18 || c.puntos.c !== 12) fail('puntos');
if (c.tiempo.c !== 250) fail('penalización +30 s');
if (c.general()[0].id !== 'b') fail('desempate por tiempo total');
const d = new Campeonato(['a', 'b', 'c'], c.toJSON());
if (d.etapaActual !== 2 || d.puntos.a !== 18) fail('serialización');
for (let i = 0; i < 5; i++) c.registrar([R('a', 1), R('b', 2), R('c', 3)]);
if (!c.terminado) fail('terminado tras todas las etapas');
// vistaPrevia no muta; desempate por tiempo total con igual puntos
const e = new Campeonato(['a', 'b']);
e.vistaPrevia([R('a', 100), R('b', 90)]);
if (e.etapaActual !== 0 || e.puntos.a !== 0) fail('vistaPrevia muta el estado');
e.registrar([R('a', 100), R('b', 90)]); e.registrar([R('b', 95), R('a', 90)]);
// a: 18+12=30 pts, 190 s; b: 12+18=30 pts, 185 s -> b gana el desempate
if (e.puntos.a !== e.puntos.b || e.general()[0].id !== 'b') fail('desempate por tiempo');
console.log('OK: campeonato');
{ // JS12: dificultad progresiva y ayuda al jugador atrasado
  const { factorEtapa, ayudaAtrasado, AYUDA } = await import('../src/race/dificultadProgresiva.js');
  if (Math.abs(factorEtapa(0) - 0.88) > 1e-9 || Math.abs(factorEtapa(6) - 1) > 1e-9 || !(factorEtapa(3) > factorEtapa(2))) { console.error('FALLO campeonato: factorEtapa'); process.exit(1); }
  const L = 1000, mk = t => ({ t, finished: false }), rs = [mk(0.9), mk(0.8), mk(0.7), mk(0.3)];
  if (ayudaAtrasado(rs[1], rs, L) !== 1) { console.error('FALLO campeonato: 2.º sin ayuda'); process.exit(1); }
  const a = ayudaAtrasado(rs[3], rs, L); if (!(a > 1 && a <= 1 + AYUDA.max + 1e-9)) { console.error('FALLO campeonato: ayuda al atrasado ' + a); process.exit(1); }
  if (ayudaAtrasado(mk(0.6), [...rs.slice(0, 3), mk(0.6)], L) !== 1) { console.error('FALLO campeonato: a < 150 m del 3.º sin ayuda'); process.exit(1); }
  console.log('OK: dificultad progresiva y ayuda al atrasado');
}
// CC9: dificultad adaptativa suave (pura) y guardado del historial
{ const { ajusteAdaptativo } = await import('../src/race/dificultadProgresiva.js'); const { Campeonato } = await import('../src/race/stageRun.js'); const f = m => { console.error('FALLO campeonato CC9:', m); process.exit(1); };
  if (ajusteAdaptativo([]) !== 1 || ajusteAdaptativo([{ p: 8 }]) !== 1) f('sin historial = 1');
  if (Math.abs(ajusteAdaptativo([{ p: 7 }, { p: 9 }]) - 0.96) > 1e-9) f('2 fuera del top 5 → 0.96');
  if (Math.abs(ajusteAdaptativo([{ p: 1, v: 12 }, { p: 1, v: 15 }]) - 1.03) > 1e-9) f('2 victorias por > 10 s → 1.03'); if (ajusteAdaptativo([{ p: 1, v: 5 }, { p: 1, v: 15 }]) !== 1) f('victorias ajustadas no suben');
  const malas = Array.from({ length: 8 }, () => ({ p: 9 })); if (Math.abs(ajusteAdaptativo(malas) - 0.92) > 1e-9) f('tope −8 %'); if (Math.abs(ajusteAdaptativo(Array.from({ length: 12 }, () => ({ p: 1, v: 30 }))) - 1.08) > 1e-9) f('tope +8 %');
  const ids = ['a', 'b', 'c'], c = new Campeonato(ids), res = (orden) => orden.map((id, i) => ({ id, finished: true, time: 100 + i * 12 }));
  c.registrar(res(['a', 'b', 'c']), 'a'); c.registrar(res(['b', 'a', 'c']), 'a'); if (c.historial.length !== 2 || c.historial[0].p !== 1 || c.historial[0].v !== 12 || c.historial[1].p !== 2) f('historial ' + JSON.stringify(c.historial));
  const c2 = new Campeonato(ids, JSON.parse(JSON.stringify(c.toJSON()))); if (c2.historial.length !== 2) f('el historial se guarda'); console.log('OK: dificultad adaptativa del campeonato'); }
