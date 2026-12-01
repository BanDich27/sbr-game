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
// AA7: racha de victorias de etapa en el campeonato (aura de maestro a las 3 seguidas)
{ const { Campeonato, RACHA_MAESTRO } = await import('../src/race/stageRun.js'); const ids = ['a', 'b', 'c'], c = new Campeonato(ids);
  const res = g => ids.slice().sort((x, y) => (x === g ? -1 : y === g ? 1 : 0)).map((id, i) => ({ id, finished: true, time: 100 + i }));
  if (RACHA_MAESTRO !== 3) fail('umbral 3');
  c.registrar(res('a')); c.registrar(res('a')); if (c.maestros.length) fail('2 victorias no bastan');
  c.registrar(res('a')); if (c.maestros.join() !== 'a') fail('3 seguidas = maestro');
  const c2 = new Campeonato(ids, JSON.parse(JSON.stringify(c.toJSON()))); if (c2.maestros.join() !== 'a') fail('la racha se guarda');
  c.registrar(res('b')); if (c.maestros.length || c.rachas.a !== 0 || c.rachas.b !== 1) fail('perder la racha');
  c.registrar(res('a')); c.registrar(res('a')); c.registrar(res('b')); c.registrar(res('a')); if (c.maestros.length) fail('racha rota no cuenta'); }
console.log('OK: racha diaria');
