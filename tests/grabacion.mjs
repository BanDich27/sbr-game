const { crearGrabador, grabar, muestra, rango } = await import('../src/race/grabacion.js');
const fail = m => { console.error('FALLO grabación:', m); process.exit(1); };
const g = crearGrabador(2, 20, 8), cap = g.cap, bytes0 = g.buf[0].length;
for (let k = 0; k < 2000; k++) grabar(g, k / 20, [{ x: k, z: 0, heading: 0, speed: 10, y: 0 }, { x: 0, z: k, heading: Math.PI - 0.1 + (k % 2) * 0.2, speed: 1 }]);
if (g.buf[0].length !== bytes0 || g.len !== cap) fail('el buffer circular no crece');
const [t0, t1] = rango(g); if (!(t1 - t0 > 7.9 && t1 - t0 < 8.2)) fail('guarda ~8 s: ' + (t1 - t0));
const m = muestra(g, 0, t1 - 0.025); if (Math.abs(m.x - (1999 - 0.5)) > 0.01) fail('interpola posición ' + m.x);
// ángulo: de π-0.1 a -π+0.1 pasa por ±π sin dar la vuelta larga
const g2 = crearGrabador(1, 20, 1); grabar(g2, 0, [{ x: 0, z: 0, heading: Math.PI - 0.1 }]); grabar(g2, 0.05, [{ x: 0, z: 0, heading: -Math.PI + 0.1 }]);
const a = muestra(g2, 0, 0.025).heading; if (Math.abs(Math.abs(a) - Math.PI) > 0.01) fail('paso por ±π: ' + a);
// fuera de rango → extremos
if (muestra(g, 0, -5).x !== muestra(g, 0, t0).x || muestra(g, 0, 1e9).x !== 1999) fail('extremos');
if (grabar(g, t1 + 0.001, [{ x: 0, z: 0, heading: 0 }, { x: 0, z: 0, heading: 0 }])) fail('respeta la frecuencia de muestreo');
console.log('OK: grabación circular');
