// N1d: bandas de obstáculos: barranco con 3 puentes en la etapa 4 sin camino.
import { ETAPA_PRUEBA } from './etapaPrueba.mjs';
import { generarObstaculos } from '../src/race/obstacles.js';
import { STAGES } from '../src/data/stages.js'; import { Track } from '../src/race/track.js'; import { crearRelieve } from '../src/race/relieve.js'; import { crearCampoMeta } from '../src/race/campoMeta.js';
import { construirBandas, coordBanda, hueco, puentesDeBandas, huecosCercanos } from '../src/race/bandas.js'; import { construirRios, enPuente, terrenoEn, PUENTE_ALTO } from '../src/race/terrain.js';
const fail = m => { console.error('FALLO bandas:', m); process.exit(1); };
const st = ETAPA_PRUEBA, tr = new Track(st), bandas = construirBandas(st, tr);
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
// N2: reglas de diseño (spec sin-camino.md §1) en TODAS las etapas sin camino: bandas, huecos, muro fuera de los huecos y campo conectado
{
  const etapas = STAGES.filter(s => s.sinCamino); let n = 0;
  for (const s of etapas) {
    const tr2 = new Track(s), bs = construirBandas(s, tr2), cruzan = bs.filter(x => ['rio', 'barranco', 'sierra', 'manzanas'].includes(x.tipo)), W = s.anchoMapa / 2, f = m => fail('etapa ' + s.id + ': ' + m);
    const nat = cruzan.filter(x => x.tipo !== 'manzanas').length; if (cruzan.length < 2 || nat > 5 || cruzan.length > 6) f('bandas que cruzan: ' + cruzan.length); // N2: en la ciudad, filas de manzanas además de 0-4 bandas naturales
    const ts = bs.filter(x => x.tipo !== 'bosque').map(x => x.t).sort((a, c) => a - c);
    ts.forEach((t, i) => { if (t < 0.1 || t > (s.embudo?.desde ?? 1) - 0.04) f('banda fuera de rango t=' + t); if (i && t - ts[i - 1] < 0.12 - 1e-9) f('bandas demasiado juntas ' + ts[i - 1] + '/' + t); });
    for (const x of cruzan) {
      const np = x.huecos.filter(h => h.tipo === 'puente').length, nv = x.huecos.filter(h => h.tipo === 'vado').length, nd = x.huecos.filter(h => h.tipo === 'paso').length;
      if (x.tipo === 'barranco' && (np < 2 || np > 4)) f('barranco con ' + np + ' puentes'); if (x.tipo === 'sierra' && (nd < 2 || nd > 3)) f('sierra con ' + nd + ' pasos'); if (x.tipo === 'rio' && (np < 1 || (nv < 1 && !x.helado))) f('río sin puente o sin vado'); if (x.tipo === 'manzanas' && (x.huecos.length < 2 || x.huecos.length > 4)) f('manzanas con ' + x.huecos.length + ' calles');
      const us = x.huecos.map(h => h.u).sort((a, c) => a - c); us.forEach((u, i) => { if (i && u - us[i - 1] < 60) f('huecos a < 60 u'); }); for (const h of x.huecos) if (Math.abs(h.u) + h.ancho / 2 > W - 40 + 1e-9) f('hueco a < 40 u del borde (u=' + h.u + ')');
      for (const h of x.huecos) if (h.ancho < (h.tipo === 'paso' ? 22 : 10)) f('hueco demasiado estrecho u=' + h.u);
      if (x.tipo === 'manzanas' && Math.abs(x.dz) > 1e-9) f('fila de manzanas con giro (los edificios van alineados a los ejes)');
    }
    if (!cruzan.some(x => !hueco(x, 0, 4))) f('todas las bandas tienen hueco en x = 0 (todo recto siempre es lo mejor)');
    tr2.rios = construirRios(s, tr2); const R2 = crearRelieve(s, tr2); tr2.relieve = R2; const C2 = crearCampoMeta(s, tr2, R2);
    if (!(C2.salida < 1e4)) f('salida sin camino a la meta');
    for (const x of cruzan) {
      const at = (u, v) => [x.cx + x.dx * u + x.nx * v, x.cz + x.dz * u + x.nz * v];
      for (const h of x.huecos) { const [px, pz] = at(h.u, 0); if (!(C2.restante(px, pz) < 1e4)) f(x.tipo + ': campo infinito en el hueco u=' + h.u); }
      for (let u = -W + 30; u < W - 30; u += 25) { if (hueco(x, u, 10)) continue; const [px, pz] = at(u, 0); const tipo = terrenoEn(s, tr2.rios, px, pz, 999).tipo;
        if (x.tipo === 'rio' ? (x.helado ? tipo !== 'hielo' && tipo !== 'agua' : tipo !== 'agua') : !R2.muro(px, pz)) f(x.tipo + ' t=' + x.t + ' se cruza fuera de los huecos en u=' + u + ' (' + tipo + ')'); }
    }
    for (let i = 0; i < 100; i++) { const px = (Math.random() - 0.5) * s.anchoMapa, pz = Math.random() * s.largo; if (terrenoEn(s, tr2.rios, px, pz, 999).tipo === 'camino') f('terrenoEn da camino'); }
    n++;
  }
  console.log('OK: reglas de diseño sin camino en ' + n + ' etapas (' + etapas.map(s => s.id).join(',') + ')');
}

{ // N3d: río helado y orillas de barro
  const st = STAGES.find(s => s.id === 6), tr = new Track(st); tr.rios = construirRios(st, tr); const r = construirBandas(st, tr).find(b => b.tipo === 'rio');
  const at = (u, v) => [r.cx + r.dx * u + r.nx * v, r.cz + r.dz * u + r.nz * v];
  const [hx, hz] = at(20, 0); if (terrenoEn(st, tr.rios, hx, hz, 999).tipo !== 'hielo') fail('río helado no es hielo');
  const [gx, gz] = at(100, 0); if (terrenoEn(st, tr.rios, gx, gz, 999).tipo !== 'agua') fail('grieta no es agua');
  const s5 = STAGES.find(s => s.id === 5), t5 = new Track(s5); t5.rios = construirRios(s5, t5); const r5 = construirBandas(s5, t5).find(b => b.tipo === 'rio');
  const o = (u, v) => [r5.cx + r5.dx * u + r5.nx * v, r5.cz + r5.dz * u + r5.nz * v]; const [bx, bz] = o(-100, r5.ancho / 2 + 3);
  if (terrenoEn(s5, t5.rios, bx, bz, 999).tipo !== 'barro') fail('orilla del pantano sin barro');
  console.log('N3d: hielo, grieta y orilla de barro OK');
}
{ // N4d: cada carro aparcado de Nueva York es obstáculo y la calle sigue con ≥ 12 u libres
  const { carrosCalles, tramosCalles } = await import('../src/race/bandas.js'); const s7 = STAGES.find(s => s.id === 7), t7 = new Track(s7); t7.bandas = construirBandas(s7, t7);
  const carros = carrosCalles(s7, t7), obs = generarObstaculos(s7, t7); if (!carros.length) fail('sin carros en Nueva York');
  for (const c of carros) if (!obs.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 1.5)) fail('carro sin obstáculo');
  for (const t of tramosCalles(s7, t7)) if (t.carro && t.W - 3 * 2 - 1.8 < 12 - 0.01 && t.W < 20) fail('calle sin hueco');
  console.log('N4d: ' + carros.length + ' carros sólidos');
}
{ // N4c: huecosCercanos ordenados por recorrido extra, el mejor con 0
  const s4 = STAGES.find(s => s.id === 4), t4 = new Track(s4); t4.bandas = construirBandas(s4, t4); t4.relieve = crearRelieve(s4, t4); t4.campo = crearCampoMeta(s4, t4, t4.relieve);
  const b0 = t4.bandas[0], hc = huecosCercanos(t4, 0, 630 - 13 - 60); if (!hc) fail('huecosCercanos devuelve null a 60 u de la banda');
  if (hc.huecos[0].extra !== 0 || hc.huecos.some((h, i) => i && h.extra < hc.huecos[i - 1].extra)) fail('huecos sin ordenar');
  if (huecosCercanos(t4, 0, -100)) fail('aviso demasiado lejos');
  console.log('N4c: huecos cercanos OK (' + hc.huecos.map(h => h.tipo + '+' + h.extra).join(' ') + ')');
}
{ // N4b: un abrevadero por banda con ≥ 2 huecos, fuera de muros/agua; +25 una sola vez por corredor
  const { crearAbrevaderos, ABREVADERO } = await import('../src/race/abrevaderos.js'), { Race } = await import('../src/race/race.js'), { Racer } = await import('../src/race/racer.js'), { RACERS } = await import('../src/data/racers.js');
  const s4 = { ...STAGES.find(s => s.id === 4), relieveFisico: true }, t4 = new Track(s4), rs = RACERS.slice(0, 2).map(d => new Racer(d)), race = new Race(t4, rs);
  const ab = t4.abrevaderos || crearAbrevaderos(t4), conHuecos = t4.bandas.filter(b => b.tipo !== 'bosque' && b.huecos.length >= 2).length;
  if (ab.length < 1 || ab.length > conHuecos) fail('abrevaderos: ' + ab.length + ' para ' + conHuecos + ' bandas');
  for (const w of ab) { if (t4.relieve.muro(w.x, w.z)) fail('abrevadero en muro'); if (terrenoEn(s4, t4.rios, w.x, w.z, 999).tipo === 'agua') fail('abrevadero en agua'); }
  const r = rs[0], w = ab[0]; race.state = 'carrera'; r.x = w.x; r.z = w.z; r.stamina = 0.3; r.speed = 5; race.update(1 / 60, [{ acel: 0, giro: 0 }, { acel: 0, giro: 0 }]);
  if (Math.abs(r.stamina - 0.55) > 0.05) fail('abrevadero no da +25 (' + r.stamina.toFixed(2) + ')');
  const s1 = r.stamina; r.x = w.x; r.z = w.z; race.update(1 / 60, [{ acel: 0, giro: 0 }, { acel: 0, giro: 0 }]); if (r.stamina > s1 + 0.01 || r.abrevadero !== 1) fail('abrevadero se repite');
  console.log('N4b: ' + ab.length + ' abrevaderos, +25 una vez');
}
{ // MC4: el contorno del bosque varía ≥ 25 % entre 16 direcciones y se mantiene dentro de ±35 %
  const { radioBosque } = await import('../src/race/bandas.js'); const s4 = STAGES.find(s => s.id === 4), t4 = new Track(s4), bq = construirBandas(s4, t4).find(b => b.tipo === 'bosque');
  const rs = Array.from({ length: 16 }, (_, i) => radioBosque(bq, i / 16 * Math.PI * 2)), mn = Math.min(...rs), mx = Math.max(...rs);
  if ((mx - mn) / bq.r < 0.25) fail('contorno del bosque casi circular: ' + ((mx - mn) / bq.r).toFixed(2)); if (mn < bq.r * 0.64 || mx > bq.r * 1.36) fail('contorno fuera de ±35 %');
  const obs = generarObstaculos(s4, t4); const arb = obs.filter(o => o.tipo === 'arbol' && Math.hypot(o.x - bq.cx, o.z - bq.cz) <= bq.r * 1.36);
  for (let i = 0; i < arb.length; i++) for (let j = i + 1; j < arb.length; j++) if (Math.hypot(arb[i].x - arb[j].x, arb[i].z - arb[j].z) < 4) fail('árboles a < 4 u');
  console.log('N4/MC4: bosque irregular (variación ' + ((mx - mn) / bq.r * 100).toFixed(0) + ' %, ' + arb.length + ' árboles)');
}
// N4a: salto del barranco (E4: barranco t 0.42, salto en u = 75)
{ const { Race } = await import('../src/race/race.js'), { Racer } = await import('../src/race/racer.js'), { RACERS } = await import('../src/data/racers.js');
  const s4 = { ...STAGES.find(s => s.id === 4) }, t4 = new Track(s4), rs = RACERS.slice(0, 2).map(d => new Racer(d)), race = new Race(t4, rs); race.state = 'carrera';
  const bb = t4.bandas.find(q => q.tipo === 'barranco'), sa = bb.saltos[0], esp = bb.ancho / 2;
  if (!sa || bb.huecos.some(h => Math.abs(h.u - sa.u) < 40)) fail('salto lejos de los puentes (> 40 u)');
  const corre = (frac) => { const r = rs[0]; r.x = bb.cx + bb.dx * sa.u - bb.nx * (esp + 40); r.z = bb.cz + bb.dz * sa.u - bb.nz * (esp + 40); r.heading = Math.atan2(bb.nx, bb.nz); r.dirMov = r.heading; r.speed = frac * r.maxSpeed(false); r.y = 0; r.vy = 0; r._vuelo = null; r.parado = 0; r.stamina = 1; r.cayoBarranco = 0;
    for (let i = 0; i < 600; i++) { if (!r._vuelo) r.speed = frac * r.maxSpeed(false); race.update(1 / 60, [{ acel: 0, giro: 0 }, { acel: 0, giro: 0 }]); if (coordBanda(bb, r.x, r.z).v > esp + 4 || r.cayoBarranco) break; }
    return { v: coordBanda(bb, r.x, r.z).v, cayo: r.cayoBarranco, st: r.stamina, parado: r.parado, r }; };
  const rapido = corre(1); if (rapido.cayo || rapido.v < esp + 2) fail('a velocidad máxima el salto cruza: v=' + rapido.v.toFixed(1) + ' cayó=' + rapido.cayo);
  const lento = corre(0.55); if (!lento.cayo || lento.v > -esp || lento.st > 0.9 || lento.parado <= 0) fail('a media velocidad cae y vuelve a la orilla de partida: ' + JSON.stringify({ v: lento.v, c: lento.cayo, st: lento.st }));
  const limite = corre(0.82); if (limite.cayo || limite.v < esp + 2) fail('a ≥ 80 % de la velocidad máxima el salto cruza: v=' + limite.v.toFixed(1));
  console.log('OK: salto del barranco'); }
// BB5: metros ahorrados y rampa cercana
{ const { metrosAhorrados, rampaCerca } = await import('../src/race/bandas.js'); const { Track: T } = await import('../src/race/track.js');
  for (const id of [2, 4, 6]) { const st = STAGES.find(s => s.id === id), tr = new T(st); tr.bandas = construirBandas(st, tr); const bb = tr.bandas.find(q => q.tipo === 'barranco'), sa = bb.saltos[0], esp = bb.ancho / 2;
    if (!(metrosAhorrados(bb, sa.u) > 30)) fail('metrosAhorrados > 30 en E' + id + ': ' + metrosAhorrados(bb, sa.u));
    const r = { x: bb.cx + bb.dx * sa.u - bb.nx * (esp + 40), z: bb.cz + bb.dz * sa.u - bb.nz * (esp + 40), heading: Math.atan2(bb.nx, bb.nz) };
    if (!rampaCerca(tr, r)) fail('rampaCerca a 40 u de la rampa en E' + id); r.heading += Math.PI; if (rampaCerca(tr, r)) fail('rampaCerca mirando al otro lado en E' + id); r.heading -= Math.PI; r.x -= bb.nx * 200; r.z -= bb.nz * 200; if (rampaCerca(tr, r)) fail('rampaCerca lejos en E' + id); }
  const { siguienteConsejo } = await import('../src/tutorial.js'); if (siguienteConsejo({ rampaCerca: true }, []) !== 'rampa' || siguienteConsejo({ rampaCerca: true }, ['rampa']) === 'rampa') fail('consejo de rampa una sola vez');
  console.log('OK: BB5 metros ahorrados, rampa cercana y consejo'); }
// CC2: mejor cruce legible
{ const { mejorCruce, textoCruce } = await import('../src/race/bandas.js'); const st = STAGES.find(s => s.id === 4), tr = new Track(st); tr.bandas = construirBandas(st, tr); tr.rios = construirRios(st, tr); tr.relieve = crearRelieve(st, tr); tr.campo = crearCampoMeta(st, tr, tr.relieve);
  const bb = tr.bandas.find(q => q.tipo === 'barranco'), esp = bb.ancho / 2, hh = bb.huecos.find(h => h.tipo === 'puente' && Math.abs(h.u + 10) < 5) || bb.huecos[1];
  const x = bb.cx + bb.dx * (hh.u + 60) - bb.nx * (esp + 50), z = bb.cz + bb.dz * (hh.u + 60) - bb.nz * (esp + 50), rumbo = Math.atan2(bb.nx, bb.nz);
  const c = mejorCruce(tr, x, z, rumbo); if (!c) fail('mejorCruce devuelve null junto a una banda');
  if (!['izq', 'der'].includes(c.lado) || c.d < 8) fail('cruce lateral: ' + JSON.stringify({ ...c, banda: 0 }));
  const c2 = mejorCruce(tr, x, z, rumbo + Math.PI * 0.0001 + 0); const opuesto = mejorCruce(tr, x, z, rumbo + Math.PI); if (opuesto && opuesto.d === c.d && opuesto.lado === c.lado) fail('el lado depende del rumbo');
  if (!/^(Puente|Vado|Paso|Calle) [←→↑]/.test(textoCruce(c))) fail('texto del cruce: ' + textoCruce(c));
  console.log('OK: CC2 mejor cruce:', textoCruce(c)); }
