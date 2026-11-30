import { STAGES } from '../src/data/stages.js';
import { Track } from '../src/race/track.js';
const { crearRetos, actualizarReto, cobrarReto, medallaPorTiempo } = await import('../src/race/retos.js');
const fail = m => { console.error('FALLO retos:', m); process.exit(1); };
const st = STAGES[0], tr = new Track(st), a = crearRetos(st, tr), b = crearRetos(st, new Track(st));
if (JSON.stringify(a) !== JSON.stringify(b)) fail('posiciones deterministas');
const an = a.find(r => r.tipo === 'anillos'), sl = a.find(r => r.tipo === 'slalom'); if (an.puntos.length !== 5 || sl.puntos.length !== 8) fail('5 aros y 8 banderines');
// orden obligatorio y aire
const j = { x: an.puntos[0].x, z: an.puntos[0].z, y: 0 };
actualizarReto(an, j, 0.1); if (an.estado !== 'espera') fail('en el suelo no cruza un aro');
j.y = 1; actualizarReto(an, j, 0.1); if (an.estado !== 'activo' || an.i !== 1) fail('activa al cruzar el primero');
Object.assign(j, { x: an.puntos[3].x, z: an.puntos[3].z }); actualizarReto(an, j, 0.1); if (an.i !== 1) fail('orden obligatorio (salta el 2.º y 3.º)');
for (let k = 1; k < 5; k++) { Object.assign(j, { x: an.puntos[k].x, z: an.puntos[k].z, y: 1 }); actualizarReto(an, j, 1); }
if (an.estado !== 'hecho' || an.medalla !== 'oro') fail('completar → oro (' + an.estado + ' ' + an.medalla + ' t=' + an.t + ')');
// tiempo límite
const lim = JSON.parse(JSON.stringify(sl)); Object.assign(j, { x: lim.puntos[0].x, z: lim.puntos[0].z }); actualizarReto(lim, j, 0.1); actualizarReto(lim, j, lim.limite + 1); if (lim.estado !== 'fallado') fail('tiempo límite');
// abandono
const ab = JSON.parse(JSON.stringify(sl)); actualizarReto(ab, { x: ab.puntos[0].x, z: ab.puntos[0].z, y: 0 }, 0.1); actualizarReto(ab, { x: ab.puntos[0].x + 500, z: ab.puntos[0].z, y: 0 }, 0.1); if (ab.estado !== 'fallado') fail('abandono > 80 u');
// medallas y premio sin repetir
if (medallaPorTiempo(10, 25) !== 'oro' || medallaPorTiempo(15, 25) !== 'plata' || medallaPorTiempo(24, 25) !== 'bronce' || medallaPorTiempo(26, 25) !== null) fail('umbrales');
let p = { dolares: 0, retos: {} }, c = cobrarReto(p, { ...an, medalla: 'bronce' }); if (c.premio !== 50) fail('bronce 50');
c = cobrarReto(c.perfil, { ...an, medalla: 'oro' }); if (c.premio !== 300) fail('oro tras bronce = plata+oro');
if (cobrarReto(c.perfil, { ...an, medalla: 'oro' }).premio !== 0 || cobrarReto(c.perfil, { ...an, medalla: 'bronce' }).premio !== 0) fail('sin premio repetido');
console.log('OK: retos de habilidad');
