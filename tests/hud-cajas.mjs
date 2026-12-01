// Z8b: los botones táctiles no se solapan, caben en pantalla y cumplen el tamaño mínimo (con y sin modo zurdo).
import { cajasTactiles, medidaTactil } from '../src/ui/touch.js';
const fail = m => { console.error('FALLO hud-cajas:', m); process.exit(1); };
for (const [w, h] of [[844, 390], [390, 844], [1280, 720], [1920, 1080], [360, 640]]) for (const zurdo of [false, true]) {
  const c = cajasTactiles(w, h, zurdo, { arena: true, manual: true }), base = cajasTactiles(w, h, zurdo), min = h < 500 ? 48 : 56;
  if (base.length > 8) fail(`${base.length} botones en carrera (máx. 8)`);
  for (const a of c) { if (a.w < min || a.x < 0 || a.y < 0 || a.x + a.w > w || a.y + a.h > h) fail(`${w}×${h} ${a.n} fuera o pequeño`); }
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const a = c[i], b = c[j]; if (a.x < b.x + b.w + 8 - 1e-6 && b.x < a.x + a.w + 8 - 1e-6 && a.y < b.y + b.h + 8 - 1e-6 && b.y < a.y + a.h + 8 - 1e-6) fail(`${w}×${h} zurdo=${zurdo}: ${a.n} y ${b.n} se pisan`); }
}
if (medidaTactil(390) < 48 || medidaTactil(800) < 56) fail('medidas');
console.log('OK: cajas táctiles sin solapes');
