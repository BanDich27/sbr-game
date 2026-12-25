// Rasgos: cada corredor tiene el suyo, se explica, y hace lo que dice (solo al jugador que lo lleva).
import { RACERS } from '../src/data/racers.js'; import { RASGOS } from '../src/data/rasgos.js'; import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js'; import { pasoDerrape, darTurbo, pasoRebufo, sumarHerradura, perderHerraduras, vmaxDe } from '../src/race/flujo.js';
const fail = m => { console.error('FALLO rasgos: ' + m); process.exit(1); };
for (const r of RACERS) { const q = RASGOS[r.id]; if (!q || q[0].length > 18 || q[1].length > 60) fail('texto de ' + r.id); }
const de = (id, con = true) => { const r = new Racer(RACERS.find(q => q.id === id)); if (con) r.rasgo = id; r.fx = null; return r; };
const mide = (id, f) => [f(de(id)), f(de(id, false))];
const mejor = (id, [a, b], txt) => { if (!(a > b * 1.04)) fail(`${id}: ${txt} (${a} frente a ${b})`); console.log(`OK ${id}: ${txt}`); };
mejor('gyro', mide('gyro', r => { r.speed = 24; for (let i = 0; i < 60; i++) pasoDerrape(r, { derrape: true, giro: 1 }, 1 / 60, 2); return r.der.t; }), 'carga antes el derrape');
mejor('johnny', mide('johnny', r => { r.st = { cd: 10, cds: [0, 10, 10] }; r.speed = 24; r.der = { dir: 1, t: 2, nivel: 2 }; pasoDerrape(r, { derrape: false, giro: 1 }, 1 / 60, 2); return 20 - r.st.cd; }), 'el derrape recarga');
mejor('mountain_tim', mide('mountain_tim', r => { darTurbo(r, 1, 'valla'); return r.turbo.v; }), 'valla con turbo mayor');
mejor('norisuke', mide('norisuke', r => { r.speed = 20; r.draft = true; let n = 0; for (let i = 0; i < 600; i++) { r.turbo = null; pasoRebufo(r, 1 / 60); if (r.turbo) n++; } return n; }), 'rebufo rápido');
mejor('pocoloco', mide('pocoloco', r => { for (let i = 0; i < 300; i++) { r.flujo.length = 0; sumarHerradura(r); } return r.herrTotal; }), 'herraduras de más');
{ const [a, b] = mide('magent', r => { r.herr = 5; perderHerraduras(r, 3); return r.herr; }); if (a !== 5 || b !== 2) fail('magent pierde herraduras'); console.log('OK magent: conserva herraduras'); }
const t = new Track(STAGES[4]); const corre = (id, con, prep, medir, seg = 1) => { const r = de(id, con); new Race(t, [r]); prep(r); for (let i = 0; i < seg * 60; i++) r.update(1 / 60, { acel: 1, giro: 0, sprint: false }, t); return medir(r); };
mejor('hot_pants', [true, false].map(c => corre('hot_pants', c, r => { r.stamina = 0.3; r.speed = 15; }, r => r.stamina - 0.3, 3)), 'recupera antes');
mejor('valentine', [true, false].map(c => corre('valentine', c, r => { r.speed = 20; r.vy = 9; r.y = 0.01; }, r => r.y + 0.01, 0.75)), 'planea');
mejor('sandman', [true, false].map(c => { const r = de('sandman', c); r.terreno = { tipo: 'agua', vel: 0.6, resist: 1 }; return r.maxSpeed(false); }), 'el agua no frena');
mejor('diego', [true, false].map(c => { const r = de('diego', c), o = de('gyro', false), R = new Race(t, [r, o]); R.state = 'carrera'; o.x = r.x = 0; r.z = 60; o.z = 80; r.speed = o.speed = 20; R.update(1 / 60, [{ acel: 1, giro: 0 }, { acel: 1, giro: 0 }]); return r.maxSpeed(false); }), 'corre más con presa');
void vmaxDe; console.log('rasgos: todo bien');
