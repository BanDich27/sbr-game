import { PISTAS_CAMINO } from './pistaCamino.mjs'; /* N2: etapas con camino de antes de N2 */
const { crearRelieve, CELDA } = await import('../src/race/relieve.js');
const { STAGES } = await import('../src/data/stages.js'); const { Track } = await import('../src/race/track.js');
const fail = m => { console.error('FALLO relieve:', m); process.exit(1); };
const st = { ...STAGES.find(s => s.id === 4), sinCamino: false, obstaculos: undefined }; // N1b: trazado antiguo sintético (la etapa 4 real ya no tiene camino; ver sinCamino.mjs)
 if (!st || st.id !== 4) fail('etapa 4 con abierto');
const tr = new Track(st); const t0 = Date.now(); const R = crearRelieve(st, tr); const ms = Date.now() - t0;
if (ms > 8000) fail('crear el relieve tarda ' + ms + ' ms');
const p0 = tr.pts[0], pm = tr.meta;
if (Math.abs(R.altura(p0.x, p0.z)) > 1e-6 || Math.abs(R.altura(pm.x, pm.z)) > 1e-6) fail('salida y meta a altura 0');
// el camino queda aplanado y transitable
let maxCam = 0; for (let t = 0.05; t < 0.95; t += 0.01) { const p = tr.pointAt(t); maxCam = Math.max(maxCam, Math.abs(R.altura(p.x, p.z))); if (R.muro(p.x, p.z)) fail('muro sobre el camino en t=' + t.toFixed(2)); }
if (maxCam > 3) fail('el camino no está aplanado: ' + maxCam);
// colinas: la primera colina (t 0.07, lado 1, off 90) es más alta que el llano
const q = tr.pointAt(0.07), q2 = tr.pointAt(0.072), l = Math.hypot(q2.x - q.x, q2.z - q.z), cx = q.x - (q2.z - q.z) / l * 90, cz = q.z + (q2.x - q.x) / l * 90;
if (!(R.altura(cx, cz) > 8)) fail('colina 1: ' + R.altura(cx, cz));
// embudo: en t=0.95 a 60 u del camino hay pared (muro), en el camino no
const e = tr.pointAt(0.95), e2 = tr.pointAt(0.952), le = Math.hypot(e2.x - e.x, e2.z - e.z), ex = e.x - (e2.z - e.z) / le * 60, ez = e.z + (e2.x - e.x) / le * 60;
if (!R.muro(ex, ez)) fail('embudo: pared a 60 u'); if (R.muro(e.x, e.z)) fail('embudo: camino libre');
// pendiente: signo coherente (subir hacia una colina da pendiente positiva)
const a = R.altura(cx, cz); let ok = false; for (let ang = 0; ang < 6.28; ang += 0.5) if (R.pendiente(cx - Math.sin(ang) * 30, cz - Math.cos(ang) * 30, ang) > 0.02) ok = true; if (!ok) fail('pendiente positiva hacia la cima');
// fuera de la rejilla: altura 0, sin muro
if (R.altura(1e6, 1e6) !== 0 || R.muro(1e6, 1e6)) fail('fuera de rejilla');
// el resto de etapas no cambian
// M3: cada etapa abierta: salida/meta a 0, camino aplanado y sin muros, paredes del embudo
for (const s of STAGES.filter(s => s.abierto && !s.sinCamino)) { // N1b: las etapas sin camino no tienen pasillo aplanado
  const T = new Track(s), Rs = crearRelieve(s, T), e = s.id + ': ';
  if (Math.abs(Rs.altura(T.pts[0].x, T.pts[0].z)) > 1e-6 || Math.abs(Rs.altura(T.meta.x, T.meta.z)) > 1e-6) fail(e + 'salida y meta a altura 0');
  for (let t = 0.03; t < 0.97; t += 0.01) { const p = T.pointAt(t); if (Math.abs(Rs.altura(p.x, p.z)) > 3) fail(e + 'camino sin aplanar en t=' + t.toFixed(2)); if (Rs.muro(p.x, p.z)) fail(e + 'muro sobre el camino en t=' + t.toFixed(2)); }
  if (s.relieve?.manzanas && !(Rs.manzanas.length > 40)) fail(e + 'ciudad sin manzanas');
  if (s.embudo && !s.relieve?.manzanas) { const a = T.pointAt(0.97), b = T.pointAt(0.972), l = Math.hypot(b.x - a.x, b.z - a.z), d = s.embudo.ancho / 2 + 25; if (!Rs.muro(a.x - (b.z - a.z) / l * d, a.z + (b.x - a.x) / l * d)) fail(e + 'embudo sin pared'); }
}
console.log('OK: relieve (' + ms + ' ms, celda ' + CELDA + ' u)');
// QA-126: el acantilado (t 0.45-0.6, lado -1, off 60) tiene escalón de pared (muro) cruzándolo en perpendicular
{ // N1a: la etapa 4 ya no tiene acantilado propio: se prueba el relieve con un trazado antiguo sintético (puntos de la etapa 4, acantilado t 0.45-0.6)
  const sc = { ...STAGES.find(x => x.id === 4), sinCamino: false, embudo: undefined, obstaculos: undefined, relieve: { acantilados: [{ t0: 0.45, t1: 0.6, lado: -1, off: 60, alto: 9 }] } }, ac = sc.relieve.acantilados[0], tr = new Track(sc), R = crearRelieve(sc, tr), tm = 0.52;
  const a = tr.pointAt(tm), a2 = tr.pointAt(tm + 0.002), la = Math.hypot(a2.x - a.x, a2.z - a.z), nxx = -(a2.z - a.z) / la, nzz = (a2.x - a.x) / la; let muros = 0, hmax = 0;
  for (let o = 20; o <= 120; o += 2) { const x = a.x - nxx * o, z = a.z - nzz * o; if (R.muro(x, z)) muros++; hmax = Math.max(hmax, R.altura(x, z)); }
  if (muros < 2 || hmax < 6) fail('acantilado: ' + muros + ' celdas muro, altura máx ' + hmax.toFixed(1));
}
console.log('OK: acantilado con pared');
// QA-127: lecho del río por debajo de −1 y barro en el barranco de la etapa 4
{
  const { STAGES } = await import('../src/data/stages.js'), { Track } = await import('../src/race/track.js'), { crearRelieve } = await import('../src/race/relieve.js');
  const { construirSuperficies, construirRios, terrenoEn } = await import('../src/race/terrain.js');
  const st = PISTAS_CAMINO[4], tr = new Track(st), R = crearRelieve(st, tr), rio = (tr.rios ||= construirRios(st, tr))[0];
  const mx = (rio.ax + rio.bx) / 2 + (rio.bx - rio.ax) * 0.3, mz = (rio.az + rio.bz) / 2 + (rio.bz - rio.az) * 0.3;
  if (!(R.altura(mx, mz) < -1)) { console.error('FALLO relieve: lecho del río', R.altura(mx, mz)); process.exit(1); }
  const sup = construirSuperficies(st, tr);
  if (!sup.some(f => f.tipo === 'barro')) { console.error('FALLO relieve: sin barro en el barranco'); process.exit(1); }
  console.log('OK: lecho de río y barro de barranco');
}
// QA-134: el tablero del puente es transitable (camino) y está a 0.6 sobre el río
{
  const { STAGES } = await import('../src/data/stages.js'), { Track } = await import('../src/race/track.js'), { crearRelieve } = await import('../src/race/relieve.js');
  const { construirRios, terrenoEn } = await import('../src/race/terrain.js'), { crearCampoMeta } = await import('../src/race/campoMeta.js');
  for (const id of [5]) {
    const st = { ...PISTAS_CAMINO.find(s => s.id === id), relieveFisico: true }, tr = new Track(st), R = crearRelieve(st, tr), rios = tr.rios ||= construirRios(st, tr), b = rios.puentes[0];
    if (!b) { console.error('FALLO relieve: etapa ' + id + ' sin puente'); process.exit(1); }
    const t = terrenoEn(st, rios, b.x, b.z, 999);
    if (t.tipo !== 'camino' || Math.abs(R.altura(b.x, b.z) - 0.6) > 0.05) { console.error('FALLO relieve: puente etapa ' + id, t.tipo, R.altura(b.x, b.z)); process.exit(1); }
    const lado = terrenoEn(st, rios, b.x - b.tz * (b.ancho / 2 + 2), b.z + b.tx * (b.ancho / 2 + 2), 999);
    if (lado.tipo !== 'agua') { console.error('FALLO relieve: junto al puente debe ser agua, es', lado.tipo); process.exit(1); }
  }
  console.log('OK: puentes transitables a 0.6');
}
