import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
const fail = m => { console.error('FALLO stands:', m); process.exit(1); };
const track = new Track(STAGES[0]);
const mk = ids => { const rs = ids.map(i => new Racer(getRacer(i))); const race = new Race(track, rs); race.state = 'carrera'; return { rs, race }; };
// Cooldown y expiración (Scary Monsters)
let { rs, race } = mk(['diego']);
const S = race.stands;
if (!S.activar(rs[0])) fail('no activa');
if (S.activar(rs[0])) fail('ignora cooldown');
S.update(0.1); if (rs[0].fx.speedMult < 1.3) fail('sin speedMult');
for (let i = 0; i < 60 * 6; i++) S.update(1 / 60);
if (rs[0].fx.speedMult !== 1) fail('efecto no expira');
if (rs[0].st.cd > 8.1) fail('cooldown no baja');
// Tusk: Act por progreso y stun al rival
({ rs, race } = mk(['johnny', 'gyro']));
rs[0].t = 0.8; rs[1].t = 0.81;
race.stands.activar(rs[0]); if (rs[0].st.act !== 4) fail('Tusk Act 4');
for (let i = 0; i < 60; i++) race.stands.update(1 / 60);
if (!rs[1].fx.stun) fail('Tusk no aturde');
// D4C swap + invulnerabilidad
({ rs, race } = mk(['valentine', 'gyro']));
rs[0].t = 0.2; rs[1].t = 0.21; rs[1].x = 50;
race.stands.activar(rs[0]); race.stands.update(0.01);
if (rs[0].x !== 50 || !rs[0].fx.invuln || !rs[1].fx.stun) fail('D4C swap');
// Sin rival en alcance: no gasta cooldown
({ rs, race } = mk(['valentine', 'gyro'])); rs[1].t = 0.5;
if (race.stands.activar(rs[0]) || rs[0].st.cd !== 0) fail('D4C sin rival');
console.log('OK: standSystem');
