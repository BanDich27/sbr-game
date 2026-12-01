import { PERFIL_VACIO, recompensaEtapa, rangoDe, aplicarRecompensa, leerPerfil, costeMejora, comprarMejora, modsDePerfil, desbloqueado, comprarPersonaje, nivelMaestria } from '../src/perfil.js';
const fail = m => { console.error('FALLO perfil:', m); process.exit(1); };
const R = (a, b) => JSON.stringify(a) === JSON.stringify(b);
if (recompensaEtapa({ puesto: 1 }).dolares !== 500 || recompensaEtapa({ puesto: 2 }).dolares !== 350 || recompensaEtapa({ puesto: 3 }).dolares !== 250 || recompensaEtapa({ puesto: 4 }).dolares !== 200 || recompensaEtapa({ puesto: 11 }).dolares !== 95) fail('recompensa por puesto');
const r = recompensaEtapa({ puesto: 1, partes: 2, medalla: 'oro', jefes: 1 }); if (r.dolares !== 1100 || r.xp !== 270) fail('recompensa extra ' + JSON.stringify(r));
if (rangoDe(0).nombre !== 'Novato' || rangoDe(299).nombre !== 'Novato' || rangoDe(300).nombre !== 'Jinete' || rangoDe(5000).nombre !== 'Leyenda' || rangoDe(5000).siguiente !== null) fail('rangos');
const ant = JSON.stringify(PERFIL_VACIO), a = aplicarRecompensa(PERFIL_VACIO, { dolares: 500, xp: 350 }, 12);
if (JSON.stringify(PERFIL_VACIO) !== ant || a.perfil.dolares !== 500 || !a.subeRango || a.perfil.spinXp !== 12) fail('aplicarRecompensa');
if (!R(leerPerfil(), PERFIL_VACIO)) fail('leerPerfil sin storage');
if (![300, 850, 1550, 2400, 3350].every((c, i) => costeMejora(i) === c)) fail('costes');
if (comprarMejora(PERFIL_VACIO, 'velocidad').ok) fail('compra sin dinero');
const rico = { ...PERFIL_VACIO, dolares: 1000 }, c = comprarMejora(rico, 'velocidad'); if (!c.ok || c.perfil.dolares !== 700 || c.perfil.mejoras.velocidad !== 1 || rico.dolares !== 1000) fail('compra');
if (comprarMejora({ ...rico, mejoras: { ...rico.mejoras, velocidad: 5 } }, 'velocidad').ok) fail('máximo');
if (Math.abs(modsDePerfil(c.perfil).vel - 1.02) > 1e-9) fail('mods');
if (desbloqueado(PERFIL_VACIO, 'diego') || !desbloqueado({ ...PERFIL_VACIO, xp: 300 }, 'diego') || !desbloqueado(PERFIL_VACIO, 'gyro')) fail('bloqueo');
if (!comprarPersonaje({ ...PERFIL_VACIO, dolares: 1500 }, 'diego').ok || comprarPersonaje(PERFIL_VACIO, 'diego').ok) fail('comprar personaje');
if (nivelMaestria(29) !== 0 || nivelMaestria(30) !== 1 || nivelMaestria(100) !== 2 || nivelMaestria(250) !== 3) fail('maestría');
{
  const mapa = { sbrPerfil: JSON.stringify({ dolares: null, xp: 'x', mejoras: { velocidad: -1, salto: 9 }, desbloqueados: [1, 'diego'] }) };
  globalThis.localStorage = { getItem: k => mapa[k] ?? null, setItem: (k, v) => { mapa[k] = v; } };
  const q = leerPerfil(); if (q.dolares !== 0 || q.xp !== 0 || q.mejoras.velocidad !== 0 || q.mejoras.salto !== 5 || !R(q.desbloqueados, ['diego'])) fail('perfil corrupto ' + JSON.stringify(q));
  delete globalThis.localStorage;
}
{ // QA-95: el rango sube solo por el XP de contrato (la recompensa de carrera no cruza 300)
  const base = { ...PERFIL_VACIO, xp: 280 }, rec = { dolares: 50, xp: 10 }, premio = { dolares: 0, xp: 20 };
  const a = aplicarRecompensa(base, rec); const perfil = { ...a.perfil, xp: a.perfil.xp + premio.xp };
  const xpIni = Math.max(0, perfil.xp - rec.xp - premio.xp);
  if (a.subeRango || rangoDe(perfil.xp).nivel <= rangoDe(xpIni).nivel || rangoDe(xpIni).nombre !== 'Novato' || rangoDe(perfil.xp).nombre !== 'Jinete') fail('rango solo por contrato');
}
console.log('OK: perfil');
{ // P5: equipamiento
  const { comprarEquipo, equipar, quitar } = await import('../src/perfil.js');
  if (comprarEquipo(PERFIL_VACIO, 'espuelas').ok) fail('comprar equipo sin dinero');
  let p = { ...PERFIL_VACIO, dolares: 5000 };
  for (const id of ['espuelas', 'amuleto', 'silla']) { const r = comprarEquipo(p, id); if (!r.ok) fail('comprar ' + id); p = r.perfil; }
  if (p.dolares !== 5000 - 600 - 1200 - 900) fail('descuento equipo');
  p = equipar(p, 'espuelas').perfil; p = equipar(p, 'amuleto').perfil; if (equipar(p, 'silla').ok) fail('tercer equipo');
  const m = modsDePerfil(p); if (Math.abs(m.acel - 1.1) > 1e-9 || Math.abs(m.spin - 1.2) > 1e-9 || m.costeSalto !== 1) fail('mods de equipo');
  if (quitar(p, 'espuelas').perfil.equipo.puestos.length !== 1) fail('quitar');
  globalThis.localStorage = { getItem: () => JSON.stringify({ dolares: 10 }), setItem() {} };
  if (leerPerfil().equipo.puestos.length !== 0) fail('migración equipo'); delete globalThis.localStorage;
  // QA-154: leerPerfil conserva la maestría válida y descarta valores corruptos
  globalThis.localStorage = { getItem: () => JSON.stringify({ maestria: { tusk: 30, malo: -2, txt: 'x' } }), setItem() {} };
  { const m = leerPerfil().maestria; if (m.tusk !== 30 || 'malo' in m || 'txt' in m) fail('maestria al leer ' + JSON.stringify(m)); } delete globalThis.localStorage;
}
console.log('OK: equipamiento P5');
// T5: cuadra
{
  const { comprarCaballo, elegirCaballo, modsDePerfil, PERFIL_VACIO: V } = await import('../src/perfil.js');
  const f = m => { console.error('FALLO cuadra:', m); process.exit(1); };
  if (comprarCaballo(V, 'mustang').ok) f('compra sin dinero');
  const rico = { ...V, dolares: 5000, xp: 1000 }, c1 = comprarCaballo(rico, 'mustang');
  if (!c1.ok || c1.perfil.dolares !== 4200 || comprarCaballo(c1.perfil, 'mustang').ok) f('compra y no dos veces');
  if (elegirCaballo(rico, 'mustang').ok) f('elegir no comprado');
  const e = elegirCaballo(c1.perfil, 'mustang'); if (!e.ok || !(modsDePerfil(e.perfil).acel > 1.1)) f('elegir aplica mods');
  if (comprarCaballo({ ...rico, xp: 0 }, 'arabe').ok) f('el árabe exige rango 2');
  const tope = modsDePerfil({ ...V, mejoras: { velocidad: 5, resistencia: 5, salto: 5, manejo: 5 }, cuadra: { comprados: ['propio', 'mustang'], puesto: 'mustang' }, equipo: { comprados: [], puestos: [] } });
  if (tope.vel > 1.35 || tope.acel > 1.35 || tope.manejo > 1.35 || tope.salto > (7 + 0.5 * 5) * 1.35) f('tope ×1.35');
  console.log('OK: cuadra de caballos');
}
{
  const { modsDePerfil, PERFIL_VACIO: V, comprarCaballo } = await import('../src/perfil.js');
  const f = m => { console.error('FALLO cuadra2:', m); process.exit(1); };
  const t = modsDePerfil({ ...V, mejoras: { velocidad: 0, resistencia: 5, salto: 0, manejo: 0 }, cuadra: { comprados: ['propio', 'percheron'], puesto: 'percheron' }, equipo: { comprados: [], puestos: [] } });
  if (1 / t.resist > 1.35 + 1e-9) f('aguante ≤ ×1.35');
  if (comprarCaballo({ ...V, dolares: 9999 }, 'constructor').ok) f('clave heredada');
  console.log('OK: tope de aguante y claves heredadas');
}
// U1: vestuario
{
  const { comprarTraje, ponerTraje, leerPerfil, PERFIL_VACIO: V } = await import('../src/perfil.js'); const { varianteDe } = await import('../src/data/vestuario.js');
  const f = m => { console.error('FALLO vestuario:', m); process.exit(1); };
  if (comprarTraje(V, 'gyro', 'alternativo').ok) f('sin dinero');
  const rico = { ...V, dolares: 9000, xp: 0 }; if (comprarTraje(rico, 'gyro', 'dorado').ok) f('dorado exige rango 4');
  const a = comprarTraje(rico, 'gyro', 'alternativo'); if (!a.ok || a.perfil.dolares !== 8400 || comprarTraje(a.perfil, 'gyro', 'alternativo').ok) f('compra y no dos veces');
  if (comprarTraje(rico, 'constructor', 'alternativo').ok || comprarTraje(rico, 'gyro', 'constructor').ok || comprarTraje(rico, 'gyro', 'clasico').ok) f('inexistentes');
  if (ponerTraje(rico, 'gyro', 'alternativo').ok) f('poner no comprado'); const p = ponerTraje(a.perfil, 'gyro', 'alternativo'); if (!p.ok || p.perfil.vestuario.puesto.gyro !== 'alternativo') f('poner');
  if (typeof varianteDe('gyro', 'alternativo').camisa !== 'number' || varianteDe('gyro', 'clasico') !== undefined || varianteDe('constructor', 'dorado') !== undefined) f('varianteDe');
  const g = { getItem: () => JSON.stringify({ vestuario: { comprados: ['gyro:alternativo', 'constructor:dorado', 'x', 5], puesto: { gyro: 'dorado', constructor: 'alternativo' } } }) };
  globalThis.localStorage = g; const l = leerPerfil(); delete globalThis.localStorage;
  if (l.vestuario.comprados.length !== 1 || Object.keys(l.vestuario.puesto).length) f('perfil corrupto se limpia');
  console.log('OK: vestuario');
}
// QA: vestuario, perfil heredado y dorado con rango
{
  const { comprarTraje, leerPerfil, PERFIL_VACIO: V } = await import('../src/perfil.js');
  const f = m => { console.error('FALLO vestuario QA:', m); process.exit(1); };
  const conDatos = s => { globalThis.localStorage = { getItem: () => s }; const l = leerPerfil(); delete globalThis.localStorage; return l; };
  const viejo = conDatos(JSON.stringify({ dolares: 100, xp: 0 })); // partida previa a U1: sin clave vestuario
  if (!viejo.vestuario || viejo.vestuario.comprados.length || Object.keys(viejo.vestuario.puesto).length) f('perfil sin vestuario');
  const d = conDatos(JSON.stringify({ vestuario: { comprados: [], puesto: { gyro: 'dorado' } } })); // puesto sin compra: se descarta
  if (d.vestuario.puesto.gyro) f('puesto sin compra no debe persistir');
  const alto = { ...V, dolares: 9000, xp: 3000 }; const r = comprarTraje(alto, 'gyro', 'dorado');
  if (!r.ok || r.perfil.dolares !== 6500 || !r.perfil.vestuario.comprados.includes('gyro:dorado')) f('dorado con rango Campeón');
  if (V.vestuario.comprados.length) f('PERFIL_VACIO mutado');
  console.log('OK: vestuario QA (perfil heredado, dorado con rango)');
}
{ const { leerPerfil } = await import('../src/perfil.js'); globalThis.localStorage = { getItem: () => JSON.stringify({ retos: { '1|anillos': 'oro', 'x|y': 'oro', '2|slalom': 'platino' } }) }; const l = leerPerfil(); delete globalThis.localStorage; if (Object.keys(l.retos).join() !== '1|anillos') { console.error('FALLO retos perfil'); process.exit(1); } }
// V7: títulos
{
  const { desbloqueados, elegirTitulo, tituloDe, TITULOS } = await import('../src/data/titulos.js'); const { PERFIL_VACIO: V } = await import('../src/perfil.js');
  const f = m => { console.error('FALLO títulos:', m); process.exit(1); }, M = '2026-12';
  if (desbloqueados(V, M).join() !== 'novato') f('solo «novato» al empezar');
  if (elegirTitulo(V, 'leyenda', M).ok || elegirTitulo(V, 'constructor', M).ok) f('no se elige uno bloqueado/inexistente');
  const p = { ...V, xp: 5000, logros: { jefe: '2026-12-01' } }; if (!desbloqueados(p, M).includes('leyenda') || !desbloqueados(p, M).includes('cazajefes')) f('rango y logro desbloquean');
  const e = elegirTitulo(p, 'cazajefes', M); if (!e.ok || tituloDe(e.perfil, M) !== 'Cazador de Stands') f('elegir y mostrar'); if (tituloDe({ ...V, titulo: 'leyenda' }, M) !== null) f('título bloqueado no se muestra');
  const ids = TITULOS.map(t => t.id); if (new Set(ids).size !== ids.length) f('ids únicos');
  console.log('OK: títulos');
}
{ const P = await import('../src/perfil.js'); const f = m => { console.error('FALLO perfil álbum:', m); process.exit(1); };
  let p = { ...P.PERFIL_VACIO, album: {} }; let r = P.registrarParte(p, 1, 'ojos'); if (!r.nueva || P.bonusAlbum(r.perfil) !== 0) f('primera parte');
  p = r.perfil; r = P.registrarParte(p, 1, 'ojos'); if (r.nueva || r.perfil !== p) f('no duplica');
  for (const w of ['brazo', 'corazon']) p = P.registrarParte(p, 1, w).perfil; if (Math.abs(P.bonusAlbum(p) - 0.01) > 1e-9) f('bonus 1 etapa');
  let tot = 0; for (let e = 2; e <= 7; e++) for (const w of P.PODERES_ALBUM) { const q = P.registrarParte(p, e, w); p = q.perfil; tot += q.premio; }
  if (tot !== P.PREMIO_ALBUM || !P.albumCompleto(p) || Math.abs(P.bonusAlbum(p) - 0.07) > 1e-9) f('premio una vez y tope ' + tot);
  if (P.registrarParte(p, 3, 'ojos').premio !== 0) f('premio repetido'); if (P.registrarParte(p, 9, 'ojos').nueva || P.registrarParte(p, 1, 'raro').nueva) f('inválidas');
  if (JSON.stringify(P.limpiaAlbum('x')) !== '{}' || P.limpiaAlbum({ '1-ojos': true, '9-ojos': true, '1-ojos2': 1 })['9-ojos']) f('limpia');
  console.log('OK: álbum del Cadáver'); }
{ // Y8: maestría de Stand
  const { nivelStand, sumarMaestria, PERFIL_VACIO } = await import('../src/perfil.js');
  const p = sumarMaestria(sumarMaestria(PERFIL_VACIO, 'tusk', 20), 'tusk', 10), q = sumarMaestria(p, undefined, 5);
  if (p.maestria.tusk !== 30 || nivelStand(24) !== 0 || nivelStand(25) !== 1 || nivelStand(75) !== 2 || nivelStand(999) !== 3 || q !== p || PERFIL_VACIO.maestria) { console.error('FALLO perfil: maestría de Stand'); process.exit(1); }
}
// CC4: siguiente desbloqueo
{ const { siguienteDesbloqueo, PERFIL_VACIO } = await import('../src/perfil.js'); const f = m => { console.error('FALLO perfil CC4:', m); process.exit(1); };
  const p0 = { ...PERFIL_VACIO, xp: 100, dolares: 900, desbloqueados: [] }, s0 = siguienteDesbloqueo(p0, { diego: 'Diego Brando', valentine: 'Funny Valentine' });
  if (!s0 || s0.id !== 'diego' || s0.falta.xp !== 200 || s0.falta.dolares !== 600) f('diego: ' + JSON.stringify(s0)); if (!/Diego Brando/.test(s0.texto) || !/Te faltan/.test(s0.texto)) f('texto ' + s0.texto);
  const p1 = { ...p0, xp: 5000, dolares: 99999 }; if (siguienteDesbloqueo(p1) !== null) f('todo desbloqueado → null');
  const p2 = { ...p0, xp: 400 }; if (siguienteDesbloqueo(p2).id !== 'valentine') f('tras Diego (rango 1) apunta a Valentine'); console.log('OK: siguiente desbloqueo'); }
