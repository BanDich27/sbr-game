import { decidirCalidad } from '../src/calidad.js';
const fail = m => { console.error('FALLO calidad:', m); process.exit(1); };
let e = { bajo: 0, hecho: false }, r = false;
for (let i = 0; i < 60 * 6 && !r; i++) r = decidirCalidad(e, 25, 1 / 60);
if (!r) fail('25 FPS durante 6 s no baja');
if (decidirCalidad(e, 25, 1)) fail('baja dos veces');
e = { bajo: 0, hecho: false }; r = false;
for (let i = 0; i < 600; i++) r ||= decidirCalidad(e, i % 100 === 0 ? 10 : 60, 1 / 60);
if (r) fail('picos sueltos bajan la calidad');
console.log('OK: calidad automática');
// CC6: resolución dinámica (pura)
{ const { pasoResolucion, estadoResolucion, NIVELES_RESOLUCION } = await import('../src/calidad.js'); const f = m => { console.error('FALLO calidad CC6:', m); process.exit(1); };
  const e = estadoResolucion(); let r = null; for (let i = 0; i < 25; i++) { r = pasoResolucion(e, 30, 0.1) ?? r; } if (e.nivel !== 0 && r !== 1.5) f('3 s a 30 FPS → 1.5');
  if (e.nivel !== 0) { const e2 = estadoResolucion(); const cambios = []; for (let i = 0; i < 400; i++) { const x = pasoResolucion(e2, 20, 0.1); if (x !== null) cambios.push(x); } if (cambios.join() !== '1.5,1.25,1') f('baja por pasos: ' + cambios); if (pasoResolucion(e2, 20, 10) !== null) f('no baja de 1'); }
  const e3 = estadoResolucion(); e3.nivel = 2; let sube = null; for (let i = 0; i < 100; i++) sube = pasoResolucion(e3, 60, 0.1) ?? sube; if (sube !== 1.5 && e3.nivel !== 1) f('sube con > 55 FPS 8 s'); const e4 = estadoResolucion(); for (let i = 0; i < 300; i++) pasoResolucion(e4, 50, 0.1); if (e4.nivel !== 0) f('entre 40 y 55 no cambia');
  console.log('OK: resolución dinámica en táctil'); }
// DD7: ahorro de batería (puro)
{ const { debeDibujar, TOPE_FPS } = await import('../src/calidad.js'); const f = m => { console.error('FALLO calidad DD7:', m); process.exit(1); };
  let ult = 0, n = 0; for (let t = 0; t <= 1000; t += 1000 / 60) if (debeDibujar(ult, t, TOPE_FPS.carrera)) { ult = t; n++; } if (n < 28 || n > 32) f('60 Hz con tope 30 dibuja ~30: ' + n);
  ult = 0; n = 0; for (let t = 0; t <= 1000; t += 1000 / 60) if (debeDibujar(ult, t, TOPE_FPS.menu)) { ult = t; n++; } if (n < 18 || n > 22) f('menú ~20: ' + n); if (!debeDibujar(0, 1, 0)) f('sin tope siempre dibuja'); console.log('OK: ahorro de batería'); }
