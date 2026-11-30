const { detectarDuelo, resolverDuelo, estadoDuelo } = await import('../src/race/duelo.js');
const fail = m => { console.error('FALLO duelo:', m); process.exit(1); };
const J = { t: 0.9, x: 0, z: 0 }, R = { def: { id: 'diego' }, x: 5, z: 0, finished: false };
let e = estadoDuelo(), ini = false;
for (let i = 0; i < 60; i++) { const o = detectarDuelo(e, 1 / 30, { ...J, t: 0.5 }, [R]); e = o.estado; ini ||= o.inicio; }
if (ini) fail('no antes del 88 %');
for (let i = 0; i < 70; i++) { const o = detectarDuelo(e, 1 / 30, J, [R]); e = o.estado; ini ||= o.inicio; }
if (!ini || !e.activo || e.rival !== 'diego') fail('inicia tras 2 s pegado');
if (detectarDuelo(e, 1, J, [R]).inicio) fail('un solo inicio');
let g = resolverDuelo(e, 100, [{ ...R, finished: true, time: 105 }]); if (!g.gana || !g.estado.hecho) fail('gana si termina delante');
if (resolverDuelo(e, 100, [{ ...R, finished: true, time: 95 }]).gana) fail('pierde si el rival llega antes');
if (detectarDuelo(g.estado, 5, J, [R]).inicio) fail('máximo 1 por carrera');
let e2 = estadoDuelo(); for (let i = 0; i < 20; i++) e2 = detectarDuelo(e2, 0.05, J, [{ ...R, x: 30 }]).estado; if (e2.t !== 0) fail('se reinicia al alejarse');
{ const o = detectarDuelo(estadoDuelo(), 3, { t: 0.9, x: 0, z: 0 }, [{ def: { id: 'a' }, x: 3, z: 0, t: 0.5, finished: false }]); if (o.inicio || o.estado.t !== 0) fail('rival lejos en t no cuenta'); }
console.log('OK: duelo final');
