// BB6: dificultad sugerida (pura)
import { sugerirDificultad, registrarPartida, marcarSugerencia, limpiaPartidas } from '../src/dificultadSugerida.js';
const fail = m => { console.error('FALLO dificultadSugerida:', m); process.exit(1); };
let p = { partidas: null };
if (sugerirDificultad(p, 'normal') !== 'facil') fail('perfil nuevo → fácil');
if (sugerirDificultad(p, 'facil') !== null) fail('ya en fácil no se sugiere nada');
p = registrarPartida(p, 2, 'facil'); if (sugerirDificultad(p, 'facil') !== 'normal') fail('podio en fácil → normal');
p = marcarSugerencia(p, 'normal'); if (sugerirDificultad(p, 'facil') !== null) fail('no repite la sugerencia mostrada');
p = registrarPartida(p, 1, 'facil'); if (sugerirDificultad(p, 'facil') !== 'normal') fail('tras otra carrera vuelve a sugerir');
let q = { partidas: null }; q = registrarPartida(q, 5, 'normal'); q = registrarPartida(q, 6, 'normal'); if (sugerirDificultad(q, 'normal') !== null) fail('2 fuera de podio no bastan');
q = registrarPartida(q, 4, 'normal'); if (sugerirDificultad(q, 'normal') !== 'facil') fail('3 fuera de podio en normal → fácil');
q = registrarPartida(q, 2, 'normal'); if (sugerirDificultad(q, 'normal') !== null) fail('un podio rompe la racha');
let r = { partidas: null }; for (let i = 0; i < 9; i++) r = registrarPartida(r, 1, 'normal'); if (r.partidas.ult.length !== 5 || r.partidas.n !== 9) fail('solo las 5 últimas');
if (limpiaPartidas({ n: -3, ult: [{ p: 0, d: 'x' }, { p: 2, d: 'normal' }], sug: 'zzz' }).ult.length !== 1) fail('limpieza de datos corruptos');
console.log('OK: dificultad sugerida');
{ const { leerPerfil } = await import('../src/perfil.js'); const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
  mem.sbrPerfil = JSON.stringify({ xp: 300, dolares: 50 }); if (leerPerfil().partidas.n < 1) { console.error('FALLO dificultadSugerida: perfil antiguo con XP no es nuevo'); process.exit(1); }
  mem.sbrPerfil = JSON.stringify({}); if (leerPerfil().partidas.n !== 0) { console.error('FALLO dificultadSugerida: perfil vacío es nuevo'); process.exit(1); } delete globalThis.localStorage; console.log('OK: perfil antiguo/nuevo'); }
