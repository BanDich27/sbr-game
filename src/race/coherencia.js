// MC1: validador de coherencia de mapa (puro). Reglas 1-5 de docs/specs/mapas-coherentes.md sobre obstáculos, ríos y puentes.
// → { r1..r5: número de violaciones, detalle: { reglaN: [texto] } }. Los umbrales de tests/coherencia.mjs solo pueden bajar.
import { coordBanda, hueco } from './bandas.js';
import { terrenoEn, enPuente } from './terrain.js';
import { BIOMAS_DECOR } from '../data/biomasDecor.js';
const espBanda = b => (b.fondo || b.ancho || 20) / 2;
export function validarCoherencia(stage, track, obstaculos) {
  const R = track.relieve, bandas = (track.bandas || []).filter(b => b.tipo !== 'bosque'), det = { r1: [], r2: [], r3: [], r4: [], r5: [], r6: [], r7: [] }, p0 = track.pts[0];
  const sobreHueco = (x, z) => bandas.some(b => { const c = coordBanda(b, x, z); return Math.abs(c.v) <= espBanda(b) + 8 && hueco(b, c.u, 8); });
  const objs = obstaculos.filter(o => !o.oculto);
  for (const o of objs) { // 1 apoyo: ni en muro, ni en agua, ni sobre un hueco
    if (R.muro(o.x, o.z)) det.r1.push(o.tipo + ' en muro @' + o.x.toFixed(0) + ',' + o.z.toFixed(0));
    else if (!o.enAgua && terrenoEn(stage, track.rios || [], o.x, o.z, 999).tipo === 'agua') det.r1.push(o.tipo + ' en agua @' + o.x.toFixed(0) + ',' + o.z.toFixed(0));
    else if (sobreHueco(o.x, o.z)) det.r1.push(o.tipo + ' sobre un hueco @' + o.x.toFixed(0) + ',' + o.z.toFixed(0));
  }
  for (let i = 0; i < objs.length; i++) { // 2 sin solapes y nada a < 40 u de la salida
    const a = objs[i]; if (Math.hypot(a.x - p0.x, a.z - p0.z) < 40) det.r2.push(a.tipo + ' junto a la salida');
    for (let j = i + 1; j < objs.length; j++) { const b = objs[j]; if (Math.hypot(a.x - b.x, a.z - b.z) < (a.r + b.r) * 0.8) det.r2.push(a.tipo + '/' + b.tipo + ' solapados @' + a.x.toFixed(0) + ',' + a.z.toFixed(0)); }
  }
  for (const b of bandas) if (b.tipo === 'rio') { // 3 agua continua: el suelo ≥ 0.4 u bajo el agua cada 4 u del eje (salvo vados y puentes); ancho mínimo 12
    if (b.ancho < 12) det.r3.push('río estrecho (' + b.ancho + ')');
    const W = (stage.anchoMapa || 440) / 2; let malas = 0;
    for (let u = -W + 8; u <= W - 8; u += 4) { if (hueco(b, u, 3)) continue; /* tablero+rampa (2.5) y extremos del mapa no cuentan */ for (const f of [-0.4, 0, 0.4]) { const x = b.cx + b.dx * u + b.nx * f * b.ancho, z = b.cz + b.dz * u + b.nz * f * b.ancho; if (R.altura(x, z) > (b.helado ? 0.1 : 0.03 - 0.4)) { malas++; break; } } } /* sobre el hielo se pisa casi a ras */ // MC13: también a ±0.4·ancho
    if (malas) det.r3.push('río @' + b.cz.toFixed(0) + ': ' + malas + ' muestras sin lecho');
  }
  for (const p of track.rios?.puentes || []) { // 4 puentes con sentido: centro sobre agua/barranco y cabezas en suelo transitable
    const sobre = bandas.some(b => (b.tipo === 'rio' || b.tipo === 'barranco') && Math.abs(coordBanda(b, p.x, p.z).v) <= (b.ancho || 20) / 2 + 0.5);
    if (!sobre) det.r4.push('puente @' + p.x.toFixed(0) + ',' + p.z.toFixed(0) + ' sin río ni barranco debajo');
    for (const s of [-1, 1]) { const x = p.x + p.tx * s * (p.largo / 2 + 1), z = p.z + p.tz * s * (p.largo / 2 + 1); if (R.muro(x, z) && !enPuente(track.rios.puentes, x, z, 2.5)) det.r4.push('cabeza de puente en muro @' + x.toFixed(0) + ',' + z.toFixed(0)); }
  }
  for (const w of track.pozos || []) { // 5 contexto: pozos a ≤ 60 u de un río o de un asentamiento
    if (!bandas.some(b => b.tipo === 'rio' && Math.abs(coordBanda(b, w.x, w.z).v) <= b.ancho / 2 + 60) && !(track.asentamientos || []).some(q => Math.hypot(q.x - w.x, q.z - w.z) <= 60)) det.r5.push('pozo lejos de un río @' + w.x.toFixed(0) + ',' + w.z.toFixed(0));
  }
  for (const o of objs) if (!(BIOMAS_DECOR[stage.decor] || []).includes(o.tipo)) det.r6.push(o.tipo + ' fuera de su bioma (' + stage.decor + ')'); // 6 bioma
  for (const o of objs) {
    if (o.tipo === 'carro' && stage.decor !== 'ciudad') det.r5.push('carro fuera de ciudad');
    const rel = bandas.some(b => (b.tipo === 'sierra' || b.tipo === 'barranco') && Math.abs(coordBanda(b, o.x, o.z).v) <= espBanda(b) + 80) || Math.abs(o.x) >= (stage.anchoMapa || 440) / 2 - 40;
    if ((o.tipo === 'roca' || o.tipo === 'roca_grande') && !rel) det.r5.push(o.tipo + ' suelta lejos de relieve @' + o.x.toFixed(0) + ',' + o.z.toFixed(0)); // MC9
    if (o.tipo === 'tronco' && !(track.bandas || []).some(b => b.tipo === 'bosque' ? Math.hypot(o.x - b.cx, o.z - b.cz) <= b.r * 1.35 + 40 : b.tipo === 'rio' && Math.abs(coordBanda(b, o.x, o.z).v) <= b.ancho / 2 + 40)) det.r5.push('tronco lejos de bosque o río @' + o.x.toFixed(0) + ',' + o.z.toFixed(0));
    if (o.tipo === 'valla' && !(track.asentamientos || []).some(a => Math.hypot(a.x - o.x, a.z - o.z) <= 45)) det.r5.push('valla suelta @' + o.x.toFixed(0) + ',' + o.z.toFixed(0));
  }
  for (const b of bandas) { // 7 asentamientos: cada banda con huecos tiene uno a 25-70 u de un hueco, en suelo llano
    if (!b.huecos.length) continue;
    if (!(track.asentamientos || []).some(a => a.banda === b && a.distHueco >= 25 && a.distHueco <= 70)) det.r7.push(b.tipo + '@' + b.cz.toFixed(0) + ' sin asentamiento');
  }
  const n = {}; for (const k in det) n[k] = det[k].length; return { ...n, detalle: det };
}
