// QA: la IA termina las etapas 5 (barro/vados) y 6 (hielo) sin atascarse, por camino y por atajo.
import { STAGES } from '../src/data/stages.js';
import { RACERS } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { initAi, aiInput } from '../src/race/ai.js';
const fail = m => { console.error('FALLO IA superficies: ' + m); process.exit(1); };
for (const idx of [4, 5]) {
  const st = STAGES[idx], tr = new Track(st);
  for (const ruta of ['camino', 'atajo']) {
    const pj = new Racer(RACERS[0]), r = new Racer(RACERS[1]);
    initAi(r, { dificultad: 'normal', etapa: st.id - 1 });
    const rc = new Race(tr, [pj, r]); rc.state = 'carrera';
    r.ai.ruta = ruta; Object.assign(r, { x: tr.pts[0].x + 3, z: 0, heading: 0, speed: 0, finished: false, hint: 0, stamina: 1 });
    let t = 0; rc.time = 0;
    for (; t < 400 && !r.finished; t += 1 / 60) {
      rc.update(1 / 60, [{ acel: 0, giro: 0, sprint: false }, aiInput(r, rc, pj)]);
      pj.finished = false; rc.state = 'carrera';
      if (!Number.isFinite(r.x) || !Number.isFinite(r.z)) fail(`etapa ${st.id} ${ruta}: posición no finita`);
    }
    if (!r.finished || t > 300) fail(`etapa ${st.id} ${ruta}: ${r.finished ? t.toFixed(0) + ' s (lento)' : 'no termina en 400 s, se atasca'}`);
    console.log(`IA etapa ${st.id} ${ruta} ${t.toFixed(0)} s`);
  }
}
console.log('OK: IA termina etapas 5 y 6 (camino y atajo) sin atascarse');
