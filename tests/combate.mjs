import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { golpear, iniciarDash, robarParte, actualizarCombate } from '../src/race/combate.js';
const fail = m => { console.error('FALLO combate:', m); process.exit(1); };
const track = new Track(STAGES[0]);
const mk = ids => { const rs = ids.map(i => new Racer(getRacer(i))); const race = new Race(track, rs); race.state = 'carrera'; rs.forEach(r => { r.x = r.z = 0; r.heading = 0; r.aim = 0; }); return { rs, race }; };
// golpe a 3 u aturde y frena; a 10 u falla
let { rs, race } = mk(['johnny', 'gyro']); rs[1].z = 3; rs[1].speed = 20;
if (golpear(race, rs[0]) !== 'golpe') fail('golpe cercano');
race.stands.update(0.01); if (!rs[1].fx.stun || rs[1].speed > 16) fail('no aturde/frena');
if (golpear(race, rs[0])) fail('cooldown de golpe');
({ rs, race } = mk(['johnny', 'gyro'])); rs[1].z = 10; if (golpear(race, rs[0]) !== 'fallo') fail('golpe lejano');
// bloqueo: rebota
({ rs, race } = mk(['johnny', 'gyro'])); rs[1].z = 3; rs[1].cb.bloqueo = true; rs[1].cb.bloqueoT = 0.5;
if (golpear(race, rs[0]) !== 'bloqueado') fail('bloqueado'); race.stands.update(0.01); if (!rs[0].fx.stun || rs[1].fx.stun) fail('rebote');
// dash lateral ~4.5 u a la derecha (vector derecho (-cos h, sin h) con h = 0 → -x)
({ rs, race } = mk(['johnny', 'gyro'])); rs[1].z = 500; rs[0].speed = 0;
if (!iniciarDash(rs[0], 1)) fail('dash'); if (iniciarDash(rs[0], 1)) fail('cd de dash');
const x0 = rs[0].x; for (let i = 0; i < 30; i++) rs[0].update(1 / 60, { acel: 0, giro: 0, sprint: false }, track);
if (Math.abs(Math.abs(rs[0].x - x0) - 4.5) > 0.6) fail('dash desplaza ' + (rs[0].x - x0));
// proyectil atraviesa a un corredor en dash
({ rs, race } = mk(['johnny', 'gyro'])); rs[1].z = 20; rs[1].cb.dashT = 1; race.stands.activar(rs[0]);
for (let i = 0; i < 60; i++) race.stands.update(1 / 60); if (rs[1].fx.stun) fail('dash no esquiva');
// robo de partes
({ rs, race } = mk(['johnny', 'gyro'])); const p = race.partes[0]; p.dueño = rs[1]; rs[1].partes = 1;
if (!robarParte(race, rs[0], rs[1]) || p.dueño !== rs[0] || rs[0].partes !== 1 || rs[1].partes !== 0) fail('robo');
p.dueño = rs[1]; rs[1].partes = 1; if (robarParte(race, rs[0], rs[1])) fail('roboCd'); actualizarCombate(race, 6); if (!robarParte(race, rs[0], rs[1])) fail('roboCd expira');
console.log('OK: combate ligero y robo de partes');
// U5: parry
{
  const { esParry, PARRY } = await import('../src/race/combate.js');
  ({ rs, race } = mk(['johnny', 'gyro'])); rs[1].z = 3; rs[1].cb.bloqueo = true; rs[1].cb.bloqueoT = 0.1;
  if (golpear(race, rs[0]) !== 'parry') fail('parry dentro de la ventana'); race.stands.update(0.01);
  if (!rs[0].fx.stun || rs[1].fx.stun) fail('parry aturde al atacante'); if (!(rs[1].spin >= PARRY.spin - 1e-9)) fail('parry da Spin');
  ({ rs, race } = mk(['johnny', 'gyro'])); rs[1].z = 3; rs[1].cb.bloqueo = true; rs[1].cb.bloqueoT = 0.5;
  if (golpear(race, rs[0]) !== 'bloqueado') fail('fuera de ventana = bloqueo normal');
  // proyectil
  ({ rs, race } = mk(['johnny', 'gyro'])); rs[1].z = 20; rs[1].cb.bloqueo = true; rs[1].cb.bloqueoT = 0.05; rs[0].heading = 0; rs[0].aim = 0; race.stands.activar(rs[0]);
  for (let i = 0; i < 120; i++) race.stands.update(1 / 60);
  if (rs[1].fx.stun) fail('el parry anula el proyectil'); if (!race.stands.events.some(e => e.tipo === 'parry') && !(rs[1].spin > 0)) fail('parry de proyectil sin evento');
  // IA difícil
  const ia = { cb: { bloqueo: true, bloqueoT: 5 }, ai: { D: { nombre: 'Difícil' } } };
  if (!esParry(ia, () => 0.1) || esParry(ia, () => 0.5)) fail('IA difícil 25 %');
  if (esParry({ cb: { bloqueo: true, bloqueoT: 5 }, ai: { D: { nombre: 'Normal' } } }, () => 0)) fail('IA normal sin parry');
  console.log('OK: parry');
}
// U7: poder Santo
{
  const { santoListo, activarSanto, SANTO } = await import('../src/race/combate.js');
  ({ rs, race } = mk(['johnny', 'gyro'])); race.partes = ['ojos', 'brazo'].map(p => ({ dueño: rs[0], poder: p }));
  if (santoListo(race, rs[0]) || activarSanto(race, rs[0])) fail('santo con 2 partes');
  race.partes.push({ dueño: rs[0], poder: 'corazon' });
  if (!santoListo(race, rs[0]) || !activarSanto(race, rs[0])) fail('santo con 3 partes distintas');
  if (activarSanto(race, rs[0])) fail('un solo uso'); if (race.partes.filter(p => p.dueño === rs[0]).length !== 3) fail('las partes se conservan');
  rs[1].z = 3; if (golpear(race, rs[1]) === 'golpe') fail('invulnerable a golpes'); race.stands.update(0.01); if (rs[0].fx.stun) fail('sin stun en santo');
  ({ rs, race } = mk(['johnny', 'gyro'])); race.partes = ['ojos', 'ojos', 'brazo'].map(p => ({ dueño: rs[0], poder: p })); if (santoListo(race, rs[0])) fail('3 partes iguales no valen');
  console.log('OK: poder Santo');
}
