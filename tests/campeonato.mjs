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
c.registrar([R('a', 1), R('b', 2), R('c', 3)]); c.registrar([R('a', 1), R('b', 2), R('c', 3)]); c.registrar([R('a', 1), R('b', 2), R('c', 3)]);
if (!c.terminado) fail('terminado tras 5 etapas');
// vistaPrevia no muta; desempate por tiempo total con igual puntos
const e = new Campeonato(['a', 'b']);
e.vistaPrevia([R('a', 100), R('b', 90)]);
if (e.etapaActual !== 0 || e.puntos.a !== 0) fail('vistaPrevia muta el estado');
e.registrar([R('a', 100), R('b', 90)]); e.registrar([R('b', 95), R('a', 90)]);
// a: 18+12=30 pts, 190 s; b: 12+18=30 pts, 185 s -> b gana el desempate
if (e.puntos.a !== e.puntos.b || e.general()[0].id !== 'b') fail('desempate por tiempo');
console.log('OK: campeonato');
