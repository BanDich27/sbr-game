const { actualizarRacha, limpiaRacha, PREMIOS_RACHA, diasEntre } = await import('../src/racha.js');
const fail = m => { console.error('FALLO racha:', m); process.exit(1); };
let p = { dolares: 0 }, r = actualizarRacha(p, 20261130); if (!r.nuevo || r.dia !== 1 || r.premio !== 100 || r.perfil.dolares !== 100) fail('primer día');
const mismo = actualizarRacha(r.perfil, 20261130); if (mismo.nuevo || mismo.premio !== 0 || mismo.perfil.dolares !== 100) fail('mismo día no cobra dos veces');
let q = r.perfil; const dias = [20261201, 20261202, 20261203, 20261204, 20261205, 20261206];
dias.forEach((d, i) => { const x = actualizarRacha(q, d); if (x.dia !== i + 2 || x.premio !== PREMIOS_RACHA[i + 1]) fail('día ' + (i + 2)); q = x.perfil; });
if (PREMIOS_RACHA[6] !== 1000) fail('cofre día 7'); const v = actualizarRacha(q, 20261207); if (v.dia !== 1) fail('tras el 7 vuelve al 1');
if (actualizarRacha(r.perfil, 20261201).dia !== 2 || actualizarRacha(r.perfil, 20261202).dia !== 1) fail('perder un día reinicia');
if (diasEntre(20261231, 20270101) !== 1 || diasEntre(20260228, 20260301) !== 1) fail('cambio de mes/año');
{ const f = actualizarRacha({ dolares: 7, racha: { fecha: 20261230, n: 3 } }, 20261129); if (f.nuevo || f.perfil.dolares !== 7) fail('fecha futura no cobra'); }
if (limpiaRacha({ fecha: 20261340, n: 1 }) !== null) fail('fecha inexistente');
for (const x of [null, 5, { fecha: 'x', n: 2 }, { fecha: 20261130, n: 9 }, { fecha: 20261130, n: 2.5 }]) if (limpiaRacha(x) !== null) fail('corrupto');
if (actualizarRacha({ dolares: 0, racha: { fecha: 'x', n: 99 } }, 20261130).dia !== 1) fail('racha corrupta reinicia');
console.log('OK: racha diaria');
