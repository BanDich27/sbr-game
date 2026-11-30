import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { enCono } from '../src/stands/standSystem.js';
const fail = m => { console.error('FALLO stands:', m); process.exit(1); };
const track = new Track(STAGES[0]);
const mk = ids => { const rs = ids.map(i => new Racer(getRacer(i))); const race = new Race(track, rs); race.state = 'carrera'; return { rs, race }; };
// Cooldown y expiración (Scary Monsters)
let { rs, race } = mk(['diego']);
const S = race.stands;
if (!S.activar(rs[0])) fail('no activa');
if (S.activar(rs[0])) fail('ignora cooldown');
if (!(rs[0].st.cd > 0)) fail('cooldown no se gasta sin rival (melee falla)');
// Forma raptor (F, slot 2): speedMult temporal
if (!S.activar(rs[0], 2)) fail('Forma raptor no activa');
S.update(0.1); if (rs[0].fx.speedMult < 1.25) fail('sin speedMult');
for (let i = 0; i < 60 * 6; i++) S.update(1 / 60);
if (rs[0].fx.speedMult !== 1) fail('efecto no expira');
if (rs[0].st.cd > 6.1) fail('cooldown no baja');
// Tusk: Act por progreso y stun al rival
({ rs, race } = mk(['johnny', 'gyro']));
rs[0].t = 0.8; rs[1].t = 0.81; rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 30;
race.stands.activar(rs[0]); if (rs[0].st.act !== 4) fail('Tusk Act 4');
for (let i = 0; i < 60; i++) race.stands.update(1 / 60);
if (!rs[1].fx.stun) fail('Tusk no aturde');
// D4C swap + invulnerabilidad
({ rs, race } = mk(['valentine', 'gyro']));
rs[0].t = 0.2; rs[1].t = 0.21; rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 20;
race.stands.activar(rs[0]); race.stands.update(0.01);
if (rs[0].z !== 20 || !rs[0].fx.invuln || !rs[1].fx.stun) fail('D4C swap');
// Sin rival en el cono: gasta cooldown igual (C3) pero no intercambia
({ rs, race } = mk(['valentine', 'gyro'])); rs[1].t = 0.5; rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 100; rs[1].z = 0;
if (!race.stands.activar(rs[0]) || !(rs[0].st.cd > 0) || rs[0].x !== 0) fail('D4C sin rival');
// Cono: el rival fuera del ángulo no cuenta
if (!enCono({ x: 0, z: 0, heading: 0 }, { x: 0, z: 10 }, 0.7, 40) || enCono({ x: 0, z: 0, heading: 0 }, { x: 10, z: 10 }, 0.7, 40)) fail('enCono');
// Invulnerabilidad bloquea stun (20th Century Boy / D4C)
({ rs, race } = mk(['magent', 'gyro']));
race.stands.add(rs[0], { tipo: 'invuln', restante: 1 }); race.stands.update(0.01);
if (race.stands.add(rs[0], { tipo: 'stun', restante: 1 }) !== false || rs[0].fx.stun) fail('invuln no bloquea stun');
// Invulnerabilidad añadida en el mismo frame (sin update previo) también bloquea stun
({ rs, race } = mk(['magent', 'gyro']));
race.stands.add(rs[0], { tipo: 'invuln', restante: 1 });
if (race.stands.add(rs[0], { tipo: 'stun', restante: 1 }) !== false) fail('invuln de mismo frame no bloquea stun');
// Cooldown llega a 0 y el Stand vuelve a estar listo
({ rs, race } = mk(['diego']));
race.stands.activar(rs[0]);
for (let i = 0; i < 60 * 15; i++) race.stands.update(1 / 60);
if (!race.stands.ready(rs[0]) || rs[0].st.cd !== 0) fail('cooldown no llega a 0');
// Proyectil sin rival delante (acto 2): no dispara ni gasta cooldown
({ rs, race } = mk(['johnny', 'gyro'])); rs[0].t = 0.3; rs[1].t = 0.1;
if (!race.stands.activar(rs[0]) || !(rs[0].st.cd > 0)) fail('disparar sin objetivo debe gastar el cooldown');
// IA: Tusk quiere disparar solo con rival a menos de 40 u
({ rs, race } = mk(['johnny', 'gyro'])); rs[0].t = 0.5; rs[1].t = 0.5 + 10 / track.length;
if (!race.stands.aiWants(rs[0])) fail('IA no dispara con rival a 10 u');
rs[1].t = 0.5 + 60 / track.length;
if (race.stands.aiWants(rs[0])) fail('IA dispara con rival a 60 u');
// Pesos de Hey Ya!: peso 1 en la última opción siempre la elige
if (race.stands.pick([1.15, 1.3, 1.6], [0, 0, 1]) !== 1.6) fail('pick con pesos');
console.log('OK: standSystem');

// C1: proyectil real: acierta en línea, falla fuera de línea (y gasta cooldown); Act 4 persigue.
{
  let { rs, race } = mk(['johnny', 'gyro']);
  rs[0].t = 0.1; rs[1].t = 0.11; rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 40;
  race.stands.activar(rs[0]); for (let i = 0; i < 60; i++) race.stands.update(1 / 60);
  if (!rs[1].fx.stun) fail('proyectil recto no acierta');
  ({ rs, race } = mk(['johnny', 'gyro']));
  rs[0].t = 0.1; rs[1].t = 0.11; rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 40 * Math.sin(0.52); rs[1].z = 40 * Math.cos(0.52);
  if (!race.stands.activar(rs[0]) || !(rs[0].st.cd > 0)) fail('fallar debe gastar cooldown');
  for (let i = 0; i < 120; i++) race.stands.update(1 / 60);
  if (rs[1].fx.stun) fail('proyectil falla a 30° y aturde');
  ({ rs, race } = mk(['johnny', 'gyro']));
  rs[0].t = 0.8; rs[1].t = 0.85; rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 60; rs[1].z = 60;
  race.stands.activar(rs[0]); for (let i = 0; i < 180; i++) race.stands.update(1 / 60);
  if (!rs[1].fx.stun) fail('Act 4 no persigue');
  console.log('OK: proyectiles reales');
}

// C4: coste de resistencia, Scary Monsters gira peor, 20th Century Boy bloquea y recupera resistencia.
{
  let { rs, race } = mk(['diego', 'gyro']);
  race.stands.activar(rs[0], 2); race.stands.update(0.01);
  if (!(rs[0].stamina < 1) || !(rs[0].fx.turnMult > 1)) fail('Scary Monsters: coste/giro');
  ({ rs, race } = mk(['magent', 'johnny']));
  rs[0].x = rs[0].z = 0; rs[1].x = 0; rs[1].z = -30; rs[1].aim = 0; rs[0].stamina = 0.5;
  race.stands.activar(rs[0]); race.stands.update(0.01);
  const s0 = rs[0].stamina; race.stands.activar(rs[1]); rs[1].aim = 0;
  for (let i = 0; i < 40; i++) race.stands.update(1 / 60);
  if (rs[0].fx.stun || !(rs[0].stamina > s0)) fail('20th Century Boy no bloquea');
  console.log('OK: costes y bloqueo');
}
// H1: movimientos extra (Q/F) con cooldown propio
{
  const { STANDS, TECNICAS } = await import('../src/data/stands.js');
  const tipos = ['projectile', 'speedMult', 'staminaRestore', 'invuln', 'pull', 'melee', 'limpiar', 'trampa', 'revelar', 'senuelo', 'fantasma'];
  for (const [id, ab] of [...Object.entries(STANDS), ...Object.entries(TECNICAS)]) {
    if (id === 'mandom' || id === 'catch_the_rainbow') continue;
    if (ab.extra?.length !== 2 || !tipos.includes(ab.definitivo?.efecto?.tipo) || ab.extra.some(m => !tipos.includes(m.efecto.tipo) || !(m.cooldown > 0))) fail('moveset incompleto ' + id);
  }
  let { rs, race } = mk(['johnny', 'gyro']); const S = race.stands;
  rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 20;
  if (!S.activar(rs[0], 1)) fail('Q no activa'); if (!(rs[0].st.cds[1] > 0) || rs[0].st.cd !== 0) fail('cooldown Q'); if (S.proyectiles.length !== 3) fail('ráfaga de 3');
  if (S.activar(rs[0], 1)) fail('Q ignora cooldown'); if (!S.activar(rs[0], 2)) fail('F no activa');
  ({ rs, race } = mk(['diego', 'gyro', 'johnny'])); rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 5; rs[2].x = 0; rs[2].z = 20; rs[1].t = rs[2].t = 0.1;
  race.stands.activar(rs[0], 1); race.stands.update(0.01);
  if (!rs[1].fx.stun) fail('melee no aturde cerca'); if (rs[2].fx.stun) fail('melee aturde lejos');
}
console.log('OK: movimientos Q/F');
// QA (H1): técnica pasiva (Norisuke) sin E pero con Q; movimientosDe sin Stand/técnica
{
  const { movimientosDe } = await import('../src/stands/standSystem.js');
  if (movimientosDe(null).some(m => m !== null)) fail('movimientosDe(null) no es vacío');
  let { rs, race } = mk(['norisuke']); const S = race.stands, v = rs[0];
  if (S.ready(v, 0) || S.activar(v, 0)) fail('técnica pasiva activa con E');
  if (!S.activar(v, 1)) fail('Norisuke no activa Q'); if (!(v.st.cds[1] > 0) || v.st.cd !== 0) fail('cooldown Q pasiva');
  if (S.activar(v, 1)) fail('Q pasiva ignora cooldown');
}
console.log('OK: QA técnica pasiva Q');
// H2/H3: Spin
{
  const { ganarSpin } = await import('../src/stands/standSystem.js');
  let { rs, race } = mk(['johnny', 'gyro']); const S = race.stands, r = rs[0];
  ganarSpin(r, 2); if (r.spin !== 1) fail('spin tope 1'); ganarSpin(r, -5); if (r.spin !== 0) fail('spin suelo 0');
  r.maestria = 2; ganarSpin(r, 0.1); if (Math.abs(r.spin - 0.13) > 1e-9) fail('maestría ×1.3');
  r.spin = 0; rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 20;
  S.activar(r); for (let i = 0; i < 60; i++) S.update(1 / 60); if (!(r.spin > 0)) fail('impacto no sube Spin');
  r.spin = 0.99; if (S.ready(r, 3)) fail('G listo con 0.99'); r.spin = 1; if (!S.ready(r, 3)) fail('G no listo con 1');
  S.proyectiles.length = 0; if (!S.activar(r, 3)) fail('G no activa'); if (r.spin !== 0) fail('G no gasta Spin');
  ({ rs, race } = mk(['johnny', 'gyro'])); rs[0].spin = 1; rs[0].x = rs[0].z = 0; rs[0].aim = 0; race.stands.activar(rs[0]);
  if (Math.abs(race.stands.proyectiles[0].stun - 1.0 * 1.3 * 1) > 1) { /* porAct: Act 1 = 1.0 */ }
  if (Math.abs(race.stands.proyectiles[0].stun - 1.3) > 1e-9) fail('stun ×1.3 con Spin 1');
}
console.log('OK: Spin y definitivo');
// QA H2/H3: todo proyectil/movimiento con stun lo tiene definido (sin NaN con pot) y un aturdimiento resta Spin
{
  const { STANDS: SD } = await import('../src/data/stands.js');
  for (const [id, def] of Object.entries(SD)) for (const mv of [def, ...(def.extra || []), def.definitivo]) {
    const e = mv?.efecto; if (!e || e.tipo !== 'projectile') continue;
    if (e.porAct ? e.porAct.some(x => x === undefined) : e.stun === undefined) fail('stun indefinido en ' + id);
  }
  const { rs, race } = mk(['johnny', 'gyro']); const r = rs[0]; r.spin = 0.5;
  race.stands.add(r, { tipo: 'stun', restante: 0.5 }); if (Math.abs(r.spin - 0.4) > 1e-9) fail('stun no resta Spin');
}
console.log('OK: stun definido y Spin al aturdir');
{ // Tusk acto 4 siendo líder: no dispara ni gasta cooldown
  const { rs, race } = mk(['johnny', 'gyro']); rs[0].t = 0.9; rs[1].t = 0.5; const st0 = rs[0].stamina;
  if (race.stands.activar(rs[0])) fail('Tusk líder activa'); if (race.stands.proyectiles.length || rs[0].st.cd > 0 || rs[0].stamina !== st0) fail('Tusk líder gasta');
}
console.log('OK: Tusk acto 4 del líder no gasta');
{ // P2: un proyectil al vacío genera exactamente un evento 'fallo'
  const { rs, race } = mk(['johnny', 'gyro']); rs[0].t = 0.1; rs[1].t = 0.5; rs[0].x = rs[0].z = 0; rs[0].aim = Math.PI; rs[1].x = 500; rs[1].z = 500;
  race.stands.activar(rs[0]); let n = 0; for (let i = 0; i < 60 * 12; i++) { race.stands.update(1 / 60); } n = race.stands.events.filter(e => e.tipo === 'fallo').length;
  if (n !== 1) fail('evento fallo: ' + n);
}
console.log('OK: evento fallo de proyectil');
{ // P3: combos
  const { rs, race } = mk(['johnny', 'gyro']); const S = race.stands, r = rs[0]; race.time = 10;
  S.acierto(r, 0); if (r.combo.n !== 1) fail('combo n1');
  race.time = 11; S.acierto(r, 1); if (r.combo.n !== 2) fail('combo n2 (' + r.combo.n + ')');
  race.time = 11.5; S.acierto(r, 1); if (r.combo.n !== 1) fail('mismo slot reinicia');
  race.time = 14; S.acierto(r, 2); if (r.combo.n !== 1) fail('tarde reinicia');
  race.time = 14.5; S.acierto(r, 0); race.time = 15; S.acierto(r, 1); if (S.comboN(r) !== 3) fail('combo x3');
  race.stands.add(r, { tipo: 'stun', restante: 0.2 }); if (r.combo.n !== 0) fail('stun reinicia combo');
}
console.log('OK: combos P3');

// J4: reglas duras de los roles (docs/specs/roles-stands.md)
{
  const { STANDS, TECNICAS, ROLES, movimientosDe } = await import('../src/data/stands.js').then(async m => ({ ...m, movimientosDe: (await import('../src/stands/standSystem.js')).movimientosDe }));
  const f = m => { console.error('FALLO roles:', m); process.exit(1); };
  for (const [id, ab] of [...Object.entries(STANDS), ...Object.entries(TECNICAS)]) {
    if (!ROLES[ab.rol]) f('sin rol ' + id);
    if (ab.tipo === 'peligro') continue;
    const tp = movimientosDe(ab).filter(Boolean).map(m => (m.efecto.tipo === 'pull' && m.efecto.golpe ? 'melee' : m.efecto.tipo)); // un lazo con golpe al llegar cuenta como melee
    const n = t => tp.filter(x => x === t).length;
    if ((ab.rol === 'apoyo' || ab.rol === 'defensivo') && (n('projectile') || n('melee'))) f(id + ': apoyo/defensivo con ataque');
    if (ab.rol === 'melee' && (n('melee') < 2 || n('projectile'))) f(id + ': melee necesita ≥2 melee y ningún proyectil');
    if (ab.rol === 'distancia' && n('projectile') < 2) f(id + ': distancia necesita ≥2 proyectiles');
    if (ab.rol === 'control' && n('swap') + n('pull') + n('senuelo') + n('fantasma') < 2) f(id + ': control necesita ≥2 de swap/pull/senuelo/fantasma');
  }
  console.log('OK: reglas de roles');
}
// J1: melee con empuje y roba; J2: reflejo, limpiar, trampa, suerte; J6: lazo con golpe, señuelo, fantasma
{
  const f = m => { console.error('FALLO efectos de rol:', m); process.exit(1); };
  let { rs, race } = mk(['diego', 'gyro']); rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 5;
  race.stands.activar(rs[0]); race.stands.update(0.01);
  if (!rs[1].fx.stun || !(rs[1].z > 8.5)) f('Zarpazo: stun y empuje');
  ({ rs, race } = mk(['diego', 'gyro'])); rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 4; rs[0].stamina = 0.5; rs[1].stamina = 1;
  race.stands.activar(rs[0], 1); if (!(rs[0].stamina > 0.5 - 0.08 + 0.1) || rs[1].stamina > 0.9) f('Mordisco roba resistencia ' + rs[0].stamina + ' ' + rs[1].stamina);
  ({ rs, race } = mk(['magent', 'diego'])); rs[0].x = rs[0].z = 0; rs[1].x = 0; rs[1].z = -4; rs[1].aim = 0;
  race.stands.activar(rs[0]); race.stands.update(0.01); race.stands.activar(rs[1]); race.stands.update(0.01);
  if (!rs[1].fx.stun || rs[0].fx.stun) f('Armadura refleja el melee');
  ({ rs, race } = mk(['hot_pants', 'gyro'])); race.stands.add(rs[0], { tipo: 'stun', restante: 2 }); race.stands.update(0.01); rs[0].fx.stun = false;
  race.stands.add(rs[0], { tipo: 'turn', restante: 2, v: 0.5 }); race.stands.update(0.01);
  race.stands.activar(rs[0], 1); race.stands.update(0.01); if (rs[0].fx.stun || rs[0].fx.turnMult < 1 || !rs[0].fx.invuln) f('Sellar heridas limpia');
  ({ rs, race } = mk(['hot_pants', 'gyro'])); rs[0].x = rs[0].z = 0; rs[0].heading = 0; rs[1].x = 0; rs[1].z = -4;
  race.stands.activar(rs[0], 2); race.stands.update(0.01); race.stands.update(0.01); if (race.stands.trampas.length !== 0 || !(rs[1].fx.turnMult < 1)) f('Nube de carne atrapa al que cruza');
  ({ rs, race } = mk(['pocoloco', 'gyro'])); rs[0].spin = 1; race.stands.activar(rs[0], 3); race.stands.update(0.01);
  if (race.stands.add(rs[0], { tipo: 'stun', restante: 1 }) !== false) f('Golpe de suerte anula el siguiente stun'); if (race.stands.add(rs[0], { tipo: 'stun', restante: 1 }) === false) f('suerte se consume una vez');
  ({ rs, race } = mk(['mountain_tim', 'gyro'])); rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 20; rs[1].speed = 0;
  race.stands.activar(rs[0], 1); let golpe = false; for (let i = 0; i < 90; i++) { race.stands.update(1 / 60); if (race.stands.events.some(e => e.tipo === 'impacto' && e.melee)) golpe = true; } if (!golpe) f('Lazo golpea al llegar');
  ({ rs, race } = mk(['valentine', 'gyro'])); race.stands.activar(rs[0], 2); race.stands.update(0.01);
  if (!rs[0].fx.fantasma || race.stands.activar(rs[0], 0)) f('fantasma: activo y sin ataques');
  ({ rs, race } = mk(['valentine', 'gyro'])); race.stands.activar(rs[0], 1); if (race.stands.senuelos.length !== 1) f('señuelo');
  console.log('OK: efectos de rol');
}
// QA-115: Forma raptor da +30 % de alcance al melee; QA-110: el proyectil reflejado vuelve al dueño original y el Contragolpe lo aturde
{
  const f = m => { console.error('FALLO stands QA-115/110:', m); process.exit(1); };
  let { rs, race } = mk(['diego', 'gyro']); rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 8.5;
  race.stands.activar(rs[0]); race.stands.update(0.01); if (rs[1].fx.stun) f('Zarpazo no debería llegar a 8.5 u');
  ({ rs, race } = mk(['diego', 'gyro'])); rs[0].x = rs[0].z = 0; rs[0].aim = 0; rs[1].x = 0; rs[1].z = 8.5;
  race.stands.activar(rs[0], 2); race.stands.update(0.01); race.stands.activar(rs[0]); race.stands.update(0.01); if (!rs[1].fx.stun) f('con Forma raptor sí llega (7 × 1.3 = 9.1)');
  ({ rs, race } = mk(['magent', 'gyro'])); rs[0].x = rs[0].z = 0; rs[1].x = 0; rs[1].z = -30; rs[1].aim = 0;
  race.stands.activar(rs[0], 2); race.stands.update(0.01); race.stands.activar(rs[1]);
  for (let i = 0; i < 90; i++) race.stands.update(1 / 60);
  if (!rs[1].fx.stun && !rs[1].st.efectos.some(e => e.tipo === 'stun')) f('Contragolpe: el dueño del proyectil queda aturdido');
  console.log('OK: QA-115/110');
}
