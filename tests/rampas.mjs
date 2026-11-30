const { generarRampas, enRampa, despega, giroAire, aterrizaje, V_MIN } = await import('../src/race/rampas.js');
const { STAGES } = await import('../src/data/stages.js'); const { Track } = await import('../src/race/track.js');
const { terrenoEn } = await import('../src/race/terrain.js'); const { SPRINT_T } = await import('../src/race/sprints.js');
const fail = m => { console.error('FALLO rampas:', m); process.exit(1); };
for (const st of STAGES) {
  const tr = new Track(st), rs = generarRampas(st, tr);
  if (rs.length < 2 || rs.length > 3) fail('etapa ' + st.id + ': ' + rs.length + ' rampas');
  for (const r of rs) {
    if (terrenoEn(st, tr.rios, r.x, r.z, 999).tipo === 'agua') fail('en el agua, etapa ' + st.id);
    if (SPRINT_T.some(s => Math.abs(s - r.t) < 0.04)) fail('sobre un sprint');
    if ((tr.atajos || []).some(a => r.t > a.desde - 0.03 && r.t < a.hasta + 0.03)) fail('sobre un atajo');
    if (!(enRampa(r, r.x, r.z) > 0.4 && enRampa(r, r.x, r.z) < 0.6)) fail('centro de la rampa');
    if (JSON.stringify(generarRampas(st, new Track(st))[0]) !== JSON.stringify(rs[0])) fail('determinista');
  }
  if (rs.some((a, i) => rs.some((b, j) => i < j && Math.abs(a.t - b.t) < 0.1))) fail('rampas muy juntas');
}
const r0 = { x: 0, z: 0, heading: 0 };
if (enRampa(r0, 0, -3.4) < 0 || enRampa(r0, 0, 10) !== -1 || enRampa(r0, 4, 0) !== -1) fail('enRampa');
if (!despega([r0], { x: 0, z: 3, y: 0, speed: V_MIN + 1 }) || despega([r0], { x: 0, z: 3, y: 0, speed: V_MIN - 1 }) || despega([r0], { x: 0, z: -3, y: 0, speed: 20 })) fail('despegue');
let t = { acum: 0, hecho: false }; for (let i = 0; i < 100; i++) t = giroAire(t, 1, 0.01);
if (aterrizaje({ acum: 0, hecho: false }) !== null) fail('sin truco');
if (aterrizaje({ acum: 6.3, hecho: true }) !== 'bueno') fail('giro completo');
if (aterrizaje({ acum: 3.1, hecho: false }) !== 'torcido') fail('a medias');
console.log('OK: rampas');
