// N1d: bandas de obstáculos: barranco con 3 puentes en la etapa 4 sin camino.
import { generarObstaculos } from '../src/race/obstacles.js';
import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { crearRelieve } from '../src/race/relieve.js'; import { crearCampoMeta } from '../src/race/campoMeta.js';
import { construirBandas, coordBanda, hueco, puentesDeBandas } from '../src/race/bandas.js'; import { construirRios, enPuente, terrenoEn, PUENTE_ALTO } from '../src/race/terrain.js';
const fail = m => { console.error('FALLO bandas:', m); process.exit(1); };
const st = STAGES.find(s => s.id === 4), tr = new Track(st), bandas = construirBandas(st, tr);
if (bandas.length < 4 || bandas[0].tipo !== 'barranco' || bandas[0].huecos.length !== 3) fail('bandas de la etapa 4');
const b = bandas[0], c = coordBanda(b, 0, b.cz); if (Math.abs(c.v) > 1e-6 || Math.abs(c.u) > 1e-6) fail('coordBanda en el centro');
if (!hueco(b, -150) || hueco(b, -80) || !hueco(b, -80, 70)) fail('hueco');
const pu = puentesDeBandas(bandas); if (pu.length !== 5 || Math.abs(pu[0].largo - (b.ancho + 10)) > 1e-6) fail('puentes de bandas');
tr.rios = construirRios(st, tr); if (tr.rios.puentes.length !== 5) fail('construirRios no recoge los puentes');
const R = crearRelieve(st, tr);
const fondo = (u, off = 0) => { const x = b.cx + b.dx * u + b.nx * off, z = b.cz + b.dz * u + b.nz * off; return [x, z]; };
const [fx, fz] = fondo(-80); if (!(R.altura(fx, fz) < -8)) fail('el fondo del barranco no es hondo: ' + R.altura(fx, fz)); if (!R.muro(...fondo(-80, b.ancho / 2 - 1))) fail('la pared del tajo no es muro');
for (const h of b.huecos) { const [px, pz] = fondo(h.u); if (Math.abs(R.altura(px, pz) - PUENTE_ALTO) > 0.05 || R.muro(px, pz)) fail('el puente en u=' + h.u + ' no es transitable (h=' + R.altura(px, pz).toFixed(2) + ' muro=' + R.muro(px, pz) + ')'); if (terrenoEn(st, tr.rios, px, pz, 999).tipo === 'camino') fail('puente da camino'); if (!enPuente(tr.rios.puentes, px, pz)) fail('enPuente'); }
tr.relieve = R; const C = crearCampoMeta(st, tr, R); tr.campo = C;
for (const h of b.huecos) { const [px, pz] = fondo(h.u); if (!(C.restante(px, pz) < 1e4)) fail('campo infinito sobre el puente u=' + h.u); }
if (!(C.salida < 1e4)) fail('no hay camino de la salida a la meta (campo infinito)');
const sin = C.salida, directo = Math.hypot(0, st.largo); if (!(sin > directo - 1)) fail('el campo no rodea el barranco: ' + sin);
console.log('OK: bandas (barranco con 3 puentes, campo conectado por los puentes; distancia salida→meta ' + sin.toFixed(0) + ' u)');
// N1e: sierra con dos pasos (garganta llana y puerto en cuesta)
{
  const bs = construirBandas(st, tr), sr = bs.find(x => x.tipo === 'sierra'); if (!sr || sr.huecos.length !== 2) fail('sierra con 2 pasos');
  const at = (u, v) => [sr.cx + sr.dx * u + sr.nx * v, sr.cz + sr.dz * u + sr.nz * v];
  const [mx, mz] = at(0, 0); if (!(R.altura(mx, mz) > 25)) fail('la sierra no es alta: h=' + R.altura(mx, mz).toFixed(1)); { const [fx2, fz2] = at(0, -sr.fondo / 2 + 3); if (!R.muro(fx2, fz2)) fail('la ladera de la sierra no es muro'); }
  const [gx, gz] = at(-100, 0); if (Math.abs(R.altura(gx, gz)) > 1.5 || R.muro(gx, gz)) fail('la garganta no es llana y libre: h=' + R.altura(gx, gz).toFixed(1));
  const [px, pz] = at(120, 0); if (!(R.altura(px, pz) > 8) || R.muro(px, pz)) fail('el puerto no es una cuesta libre: h=' + R.altura(px, pz).toFixed(1) + ' muro=' + R.muro(px, pz));
  for (const u of [-100, 120]) { const [qx, qz] = at(u, 0); if (!(C.restante(qx, qz) < 1e4)) fail('campo infinito en el paso u=' + u); }
  let maxPend = 0; for (let v = -40; v < 40; v += 2) { const [a1, a2] = at(120, v), [b1, b2] = at(120, v + 2); maxPend = Math.max(maxPend, Math.abs(R.altura(b1, b2) - R.altura(a1, a2)) / 2); } if (maxPend > 1.2) fail('el puerto es demasiado empinado: ' + maxPend.toFixed(2));
  console.log('OK: sierra con garganta y puerto (pendiente máx. del puerto ' + maxPend.toFixed(2) + ')');
}
// N1f: río de banda con vados y puentes, y bosque
{
  const bs = construirBandas(st, tr), rio = bs.find(x => x.tipo === 'rio'), bosque = bs.find(x => x.tipo === 'bosque'); if (!rio || !bosque) fail('río y bosque en la etapa 4');
  if (tr.rios.puentes.length !== 5) fail('puentes totales (3 del barranco + 2 del río): ' + tr.rios.puentes.length);
  const at = (u, v) => [rio.cx + rio.dx * u + rio.nx * v, rio.cz + rio.dz * u + rio.nz * v];
  const [wx, wz] = at(-30, 0); if (terrenoEn(st, tr.rios, wx, wz, 999).tipo !== 'agua') fail('el río no es agua en u=-30');
  const [vx, vz] = at(160, 0); if (terrenoEn(st, tr.rios, vx, vz, 999).tipo !== 'vado') fail('el vado no es vado');
  const [bx, bz] = at(70, 0); if (!enPuente(tr.rios.puentes, bx, bz) || terrenoEn(st, tr.rios, bx, bz, 999).tipo !== 'puente') fail('puente del río');
  if (terrenoEn(st, tr.rios, bosque.cx, bosque.cz, 999).tipo !== 'bosque') fail('el bosque no da terreno de bosque');
  const obs = generarObstaculos(st, tr); const arb = obs.filter(o => o.tipo === 'arbol' && Math.hypot(o.x - bosque.cx, o.z - bosque.cz) <= bosque.r);
  if (arb.length < 60 || arb.length > 220) fail('árboles del bosque: ' + arb.length);
  const [lx, lz] = at(-30, 0); if (!(R.altura(lx, lz) < -1)) fail('el lecho del río no está hundido: ' + R.altura(lx, lz).toFixed(2));
  console.log('OK: río con puentes y vado, bosque con ' + arb.length + ' árboles');
}
