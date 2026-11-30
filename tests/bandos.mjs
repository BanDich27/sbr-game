const { puntosEquipo, bandoDe, BANDOS } = await import('../src/data/bandos.js');
const fail = m => { console.error('FALLO bandos:', m); process.exit(1); };
const ids = ['johnny', 'valentine', 'sandman', 'gyro', 'diego', 'hot_pants', 'pocoloco', 'wekapipo', 'mountain_tim', 'magent', 'norisuke'];
let r = puntosEquipo(ids.map(id => ({ id })));
if (r[0].bando !== 'joestar' || r[0].puntos !== 1 + 4 + 7) fail('joestar 12 pts ' + JSON.stringify(r));
if (r.length !== 3 || r.some(x => x.n !== 3)) fail('3 miembros por bando');
// empate: mismos puntos, gana el mejor puesto individual
// libres 1+5+9, joestar 2+6+7, presidente 3+4+8: los tres suman 15; gana libres (tiene el 1.º puesto)
r = puntosEquipo(['sandman', 'johnny', 'valentine', 'diego', 'hot_pants', 'gyro', 'pocoloco', 'wekapipo', 'mountain_tim'].map(id => ({ id })));
if (r.map(x => x.puntos).join() !== '15,15,15') fail('empate de 15 pts ' + JSON.stringify(r));
if (r[0].bando !== 'libres' || r[1].bando !== 'joestar' || r[2].bando !== 'presidente') fail('desempate por mejor puesto ' + JSON.stringify(r));
if (bandoDe('magent') !== null || bandoDe('gyro') !== 'joestar') fail('bandoDe');
if (new Set(Object.values(BANDOS).flatMap(b => b.miembros)).size !== 9) fail('sin repetidos');
console.log('OK: bandos y puntos por equipo');
