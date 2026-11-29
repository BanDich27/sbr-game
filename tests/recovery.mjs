import * as THREE from 'three';
import { STAGES } from '../src/data/stages.js';
import { getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Recovery, recolocar } from '../src/race/recovery.js';
const fail = m => { console.error('FALLO recovery:', m); process.exit(1); };
const track = new Track(STAGES[0]), r = new Racer(getRacer('johnny')), rec = new Recovery();
r.x = track.pts[40].x; r.z = track.pts[40].z; r.t = 40 / 400; r.hint = 40; r.heading = 0; r.speed = 10;
// sentido contrario
const t = track.pts[41], p = track.pts[40]; r.heading = Math.atan2(p.x - t.x, p.z - t.z);
let m = null; for (let i = 0; i < 120; i++) m = rec.update(1 / 60, r, track);
if (!m || !m.includes('Sentido')) fail('sentido contrario: ' + m);
recolocar(r, track); if (r.speed !== 0) fail('no para');
rec.reset(); const cos = Math.sin(r.heading) * (t.x - p.x) + Math.cos(r.heading) * (t.z - p.z);
if (cos <= 0) fail('no mira a la pista');
if (rec.update(0.1, r, track) !== null) fail('mensaje espurio');
// atascado (acelerador pulsado sin avanzar)
rec.reset(); r.speed = 0; r.x += 60; for (let i = 0; i < 240; i++) m = rec.update(1 / 60, r, track, 1);
if (!m || !m.includes('Atascado')) fail('atascado: ' + m);
// recolocar: sobre la pista, alineado con la tangente y parado, incluso desde fuera de pista
recolocar(r, track);
const pe = track.pts[r.hint]; if (Math.hypot(r.x - pe.x, r.z - pe.z) > 0.01) fail('no recoloca en el centro de la pista');
const tg = new THREE.Vector3().subVectors(track.pts[r.hint + 1], track.pts[r.hint]).normalize(); if (Math.sin(r.heading) * tg.x + Math.cos(r.heading) * tg.z < 0.99) fail('no mira a la tangente');
console.log('OK: recuperación');
