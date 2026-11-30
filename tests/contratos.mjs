const { contratosDelDia, progresar, limpiaContratos, estadoVacio } = await import('../src/contratos.js');
const { CONTRATOS } = await import('../src/data/contratos.js');
const fail = m => { console.error('FALLO contratos:', m); process.exit(1); };
const F = 20261130, a = contratosDelDia(F), b = contratosDelDia(F);
if (a.length !== 3 || new Set(a.map(c => c.id)).size !== 3) fail('3 contratos distintos');
if (a.map(c => c.id).join() !== b.map(c => c.id).join()) fail('misma fecha, mismos contratos');
let dist = 0; for (let d = 1; d <= 10; d++) if (contratosDelDia(F + d).map(c => c.id).join() !== a.map(c => c.id).join()) dist++;
if (dist < 7) fail('fechas distintas deberían dar contratos distintos');
// progreso acumulado y sin doble cobro
const r = { finished: true, puesto: 1, partes: 3, aciertos: 20, velMax: 90, mejorCombo: 3, jefes: 1, usosE: 0, dificultad: 'dificil', modo: 'campeonato' };
let e = estadoVacio(F), cobrado = 0, cofres = 0;
for (let i = 0; i < 6; i++) { const o = progresar(e, F, r); e = o.estado; cobrado += o.premio.dolares; if (o.cofre) cofres++; }
if (!a.every(c => e.cobrados.includes(c.id))) fail('los 3 deberían completarse');
const esperado = a.reduce((s, c) => s + c.premio, 0) + 500;
if (cobrado !== esperado || cofres !== 1) fail(`no cobra dos veces (${cobrado} vs ${esperado}, cofres ${cofres})`);
// cambio de fecha reinicia
if (progresar(e, F + 1, { ...r, finished: false, partes: 0, aciertos: 0, velMax: 0, mejorCombo: 0, jefes: 0 }).estado.cobrados.length !== 0) fail('cambio de fecha reinicia');
// contrarreloj no progresa
if (progresar(estadoVacio(F), F, { ...r, modo: 'contrarreloj' }).completados.length) fail('contrarreloj no progresa');
// corrupto
for (const x of [null, 5, 'x', { fecha: F, progreso: { nada: 3, [CONTRATOS[0].id]: -1 }, cobrados: 'no' }]) { const l = limpiaContratos(x, F); if (Object.keys(l.progreso).length || l.cobrados.length) fail('perfil corrupto se limpia'); }
console.log('OK: contratos diarios');
