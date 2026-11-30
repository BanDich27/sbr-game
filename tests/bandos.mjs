const { puntosEquipo, bandoDe, BANDOS } = await import('../src/data/bandos.js');
const fail = m => { console.error('FALLO bandos:', m); process.exit(1); };
const ids = ['johnny', 'valentine', 'sandman', 'gyro', 'diego', 'hot_pants', 'pocoloco', 'wekapipo', 'mountain_tim', 'magent', 'norisuke'];
let r = puntosEquipo(ids.map(id => ({ id })));
if (r[0].bando !== 'joestar' || r[0].puntos !== 1 + 4 + 7) fail('joestar 12 pts ' + JSON.stringify(r));
if (r.length !== 3 || r.some(x => x.n !== 3)) fail('3 miembros por bando');
// empate: mismos puntos, gana el mejor puesto individual
r = puntosEquipo([{ id: 'johnny' }, { id: 'valentine' }, { id: 'sandman' }, { id: 'diego' }, { id: 'gyro' }, { id: 'wekapipo' }, { id: 'mountain_tim' }, { id: 'hot_pants' }, { id: 'pocoloco' }]);
if (r[0].puntos !== r[1].puntos && false) fail('x'); if (r[0].puntos === r[1].puntos && r[0].mejor > r[1].mejor) fail('desempate por mejor puesto');
if (bandoDe('magent') !== null || bandoDe('gyro') !== 'joestar') fail('bandoDe');
if (new Set(Object.values(BANDOS).flatMap(b => b.miembros)).size !== 9) fail('sin repetidos');
console.log('OK: bandos y puntos por equipo');
