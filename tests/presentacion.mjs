import { elegirPresentados } from '../src/presentacion.js';
const fail = m => { console.error('FALLO presentacion:', m); process.exit(1); };
const R = (id, x) => ({ def: { id }, x, z: 0 }), j = R('j', 0), rs = [R('a', 50), R('b', 5), R('c', 20), R('d', 1), j];
let p = elegirPresentados(rs, j, null); if (p.map(r => r.def.id).join() !== 'd,b,c,j') fail('cercanos ' + p.map(r => r.def.id));
p = elegirPresentados(rs, j, { a: 10, b: 30, c: 20, d: 0 }); if (p.map(r => r.def.id).join() !== 'b,c,a,j') fail('clasificación');
if (elegirPresentados([j], j, null).length !== 1) fail('solo jugador');
console.log('OK: presentación');
