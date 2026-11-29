import { marcha, fasePatas, DESFASES } from '../src/render/anim.js';
const fail = m => { console.error('FALLO anim:', m); process.exit(1); };
if (marcha(0.1) !== 'paso' || marcha(0.3) !== 'trote' || marcha(0.7) !== 'galope' || marcha(0.25) !== 'trote' || marcha(0.6) !== 'galope') fail('umbrales');
if (JSON.stringify(DESFASES.trote) !== '[0,0.5,0.5,0]' || DESFASES.galope[3] !== 0.65) fail('desfases');
for (const m of ['paso', 'trote', 'galope']) for (let f = 0; f < 1; f += 0.05) for (const p of fasePatas(m, f)) if (Math.abs(p.muslo) > 1 || p.cana < 0 || p.cana > 1.2) fail('ángulo fuera de rango ' + m);
console.log('OK: ciclo de marcha');
