// X1: cola de letreros (prioridad, encadenado, una sola cosa por capa).
import { colaLetreros, MIN_ENTRE } from '../src/ui/letreros.js';
const fail = m => { console.error('FALLO letreros:', m); process.exit(1); };
const q = colaLetreros();
q.pedir('A', { prio: 1 }); q.pedir('B', { prio: 1 });
let r = q.paso(0.1); if (r.secundario !== 'A') fail('A visible');
r = q.paso(1.2); if (r.secundario !== null) fail('A termina y hay pausa mínima');
r = q.paso(MIN_ENTRE + 0.01); if (r.secundario !== 'B') fail('B se encadena tras la pausa: ' + r.secundario);
q.pedir('C', { prio: 5 }); r = q.paso(0.01); if (r.secundario !== 'C') fail('mayor prioridad reemplaza');
q.pedir('X', { capa: 'principal', prio: 2 }); r = q.paso(0.01); if (r.principal !== 'X' || r.secundario !== 'C') fail('capas independientes');
for (let i = 0; i < 20; i++) q.pedir('Z' + i, { prio: 1 }); // nunca más de 3 en espera
let vistos = new Set(); for (let i = 0; i < 400; i++) { const s = q.paso(0.05).secundario; if (s) vistos.add(s); } if (vistos.size > 5) fail('demasiados en cola: ' + vistos.size);
q.limpiar(); r = q.paso(0.1); if (r.principal || r.secundario) fail('limpiar');
console.log('OK: cola de letreros');
