const { estadoNemesis, sumar, nemesisDe, registrarFinal } = await import('../src/race/nemesis.js');
const { Campeonato } = await import('../src/race/stageRun.js');
const fail = m => { console.error('FALLO némesis:', m); process.exit(1); };
let e = estadoNemesis(null, 'johnny');
if (e.puntos.diego !== 3 || nemesisDe(e)) fail('Diego parte con 3 y sin némesis');
if (estadoNemesis(null, 'valentine').puntos.diego) fail('solo Johnny/Gyro');
e = sumar(e, 'diego', 2); if (nemesisDe(e) !== 'diego') fail('umbral 5');
e = sumar(estadoNemesis(null, 'x'), 'a', 5); e = sumar(e, 'b', 5); if (nemesisDe(e) !== 'a') fail('empate: gana el primero');
const r = registrarFinal({ puntos: { b: 6 } }, 'j', [{ id: 'a', finished: true }, { id: 'j', finished: true }, { id: 'b', finished: true }]);
if (!r.venganza || r.estado.puntos.b !== 2 || r.estado.puntos.a !== 3) fail('venganza resta 4 y +3 a quien termina delante');
if (registrarFinal({ puntos: { b: 6 } }, 'j', [{ id: 'b', finished: true }, { id: 'j', finished: true }]).venganza) fail('sin venganza si el némesis gana');
for (const x of [5, 'x', { puntos: [1] }, { puntos: { a: -2, b: 'z' } }]) { const l = estadoNemesis(x, 'j'); if (Object.keys(l.puntos).length) fail('guardado inválido se ignora'); }
const c = new Campeonato(["a", "b"]); c.nemesis = { puntos: { a: 6 } }; if (JSON.parse(JSON.stringify(c.toJSON())).nemesis.puntos.a !== 6) fail('camp guarda némesis');
console.log('OK: rival némesis');
if (registrarFinal({ puntos: { b: 6 } }, 'j', [{ id: 'j', finished: true }, { id: 'b', finished: false }]).venganza) { console.error('FALLO némesis: sin venganza si no termina'); process.exit(1); }
