const { crearRelieve } = await import('../src/race/relieve.js'); const { Racer } = await import('../src/race/racer.js');
const { STAGES } = await import('../src/data/stages.js'); const { Track } = await import('../src/race/track.js'); const { getRacer } = await import('../src/data/racers.js');
const fail = m => { console.error('FALLO relieveFisica:', m); process.exit(1); };
const st = { ...STAGES.find(s => s.id === 4), sinCamino: false, obstaculos: undefined }, tr = new Track(st); tr.relieve = crearRelieve(st, tr);
const go = (r, s, n = 120) => { for (let i = 0; i < n; i++) r.update(1 / 60, { acel: 1, giro: 0, sprint: false }, tr); };
// cuesta arriba frena el máximo, cuesta abajo lo sube
const r = new Racer(getRacer('gyro')); r.pend = 0; const plano = r.maxSpeed(false); r.pend = 0.5; const sube = r.maxSpeed(false); r.pend = -0.5; const baja = r.maxSpeed(false);
if (!(sube < plano && baja > plano) || sube < plano * 0.55 - 1e-6 || baja > plano * 1.12 + 1e-6) fail('cuestas: ' + [sube, plano, baja]);
// pared del embudo: empujando contra ella no se entra
const e = tr.pointAt(0.95), e2 = tr.pointAt(0.952), l = Math.hypot(e2.x - e.x, e2.z - e.z), nx = -(e2.z - e.z) / l, nz = (e2.x - e.x) / l;
const w = new Racer(getRacer('gyro')); w.x = e.x + nx * 20; w.z = e.z + nz * 20; w.heading = w.dirMov = Math.atan2(nx, nz); w.speed = 15; go(w, null, 240);
if (tr.relieve.muro(w.x, w.z)) fail('el corredor atravesó la pared'); { const lat = (w.x - e.x) * nx + (w.z - e.z) * nz; if (lat > 60) fail('pasó de la pared a ' + lat); } // ahora resbala a lo largo: solo cuenta lo que se mete de lado
// sin relieve todo igual: suelo 0
const tr2 = new Track(st), q = new Racer(getRacer('gyro')); q.update(1 / 60, { acel: 1, giro: 0, sprint: false }, tr2); if (q.suelo !== 0 || q.pend !== 0) fail('sin relieve: suelo/pend');
// subir una colina eleva `suelo`
const c = tr.pointAt(0.07), c2 = tr.pointAt(0.072), lc = Math.hypot(c2.x - c.x, c2.z - c.z), cx = c.x - (c2.z - c.z) / lc * 90, cz = c.z + (c2.x - c.x) / lc * 90;
const h = new Racer(getRacer('gyro')); h.x = cx; h.z = cz; for (let i = 0; i < 60; i++) h.update(1 / 60, { acel: 0, giro: 0, sprint: false }, tr); if (!(h.suelo > 4)) fail('suelo sobre la colina: ' + h.suelo);
console.log('OK: física sobre relieve');
