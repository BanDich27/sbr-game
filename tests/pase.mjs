const { nivelPase, premiosPendientes, cobrarPase, sumarXpPase, limpiaPase, mesDe } = await import('../src/pase.js'); const { XP_ACUM, PREMIOS, NIVELES } = await import('../src/data/pase.js');
const fail = m => { console.error('FALLO pase:', m); process.exit(1); };
const M = '2026-12'; if (mesDe(20261205) !== M) fail('mesDe');
let p = { dolares: 0, xp: 0 }; if (nivelPase(p, M) !== 0) fail('perfil viejo sin pase = nivel 0');
let r = sumarXpPase(p, M, XP_ACUM[0] - 1); if (nivelPase(r.perfil, M) !== 0 || r.subio) fail('justo bajo el nivel 1');
r = sumarXpPase(r.perfil, M, 1); if (nivelPase(r.perfil, M) !== 1 || r.subio !== 1) fail('nivel 1');
if (XP_ACUM[NIVELES - 1] < 2000 || XP_ACUM[NIVELES - 1] > 4000) fail('XP total razonable');
let c = cobrarPase(r.perfil, M, 1); if (!c.ok || c.perfil.dolares !== PREMIOS[0].dolares) fail('cobra nivel 1');
if (cobrarPase(c.perfil, M, 1).ok) fail('no se cobra dos veces'); if (cobrarPase(r.perfil, M, 2).ok) fail('no se cobra un nivel no alcanzado');
if (premiosPendientes(r.perfil, M).join() !== '1' || premiosPendientes(c.perfil, M).length) fail('pendientes');
// traje del pase (nivel 10) y mes nuevo
let big = sumarXpPase({ dolares: 0, xp: 0, vestuario: { comprados: [], puesto: {} } }, M, XP_ACUM[NIVELES - 1]).perfil; c = cobrarPase(big, M, 10); if (!c.ok || !c.perfil.vestuario.comprados.includes('gyro:alternativo')) fail('traje gratis');
if (nivelPase(c.perfil, '2027-01') !== 0 || limpiaPase(c.perfil.pase, '2027-01').cobrados.length) fail('reinicio al cambiar de mes');
for (const x of [null, 5, { mes: M, xp: 'x', cobrados: 'no' }, { mes: M, xp: -5, cobrados: [0, 99, 3, 3] }]) { const l = limpiaPase(x, M); if (l.xp < 0 || l.cobrados.some(n => n < 1 || n > NIVELES) || new Set(l.cobrados).size !== l.cobrados.length) fail('corrupto'); }
{ const dup = cobrarPase({ ...big, vestuario: { comprados: ['gyro:alternativo'], puesto: {} } }, M, 10); if (!dup.ok || dup.perfil.dolares !== 600) fail('traje ya comprado → compensación'); }
console.log('OK: pase de temporada');
