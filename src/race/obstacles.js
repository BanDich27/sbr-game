// Obstáculos deterministas (B2). Puro, sin Three. Devuelve [{ tipo, x, z, r, bajo }] y una rejilla de consulta.
import { asentamientos } from './asentamientos.js';
import { plazas } from './plazas.js';
import { hitos, solidosHito } from './hitos.js';
import { repartoAbierto } from './reparto.js';
import { piezasDe, enRuta, ANCHO_RUTA, MEDIO_ARCO, solidosTunel } from './piezas.js';
import { carrosCalles, construirBandas, coordBanda, radioBosque } from './bandas.js';
import { terrenoEn } from './terrain.js';
import { generarMundo } from './mundo.js';
import { generarRampas } from './rampas.js';
import { crearRelieve } from './relieve.js';
import { crearCampoMeta } from './campoMeta.js';
const TIPOS = {
  playa: [['roca', 1.2, true], ['tronco', 1.0, true], ['roca_grande', 2.3, false]],
  desierto: [['cactus', 0.9, false], ['roca', 1.2, true], ['roca_grande', 2.4, false]],
  montana: [['roca_grande', 2.5, false], ['arbol', 1.1, false], ['tronco', 1.0, true]],
  llanura: [['valla', 1.1, true], ['arbol', 1.1, false]],
  pantano: [['tronco', 1.0, true], ['arbol', 1.1, false], ['roca', 1.2, true]],
  invierno: [['roca', 1.2, true], ['tronco', 1.0, true], ['valla', 1.1, true], ['arbol', 1.1, false]],
  ciudad: [['carro', 1.6, false], ['valla', 1.1, true]],
};
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function generarObstaculos(stage, track, seed = stage.id) {
  if (stage.arena) { const v = []; v.decor = stage.decor; return v; } // W7: la arena está despejada
  if (stage.sinCamino && stage.abierto && stage.relieveFisico && !track.relieve) { track.relieve = crearRelieve(stage, track); track.campo = crearCampoMeta(stage, track, track.relieve); } // N1b: todo se reparte por el relieve
  const rnd = mulberry32(seed * 7919), tipos = TIPOS[stage.decor] || TIPOS.llanura, bajos = tipos.filter(t => t[2]), out = [];
  const N = track.pts.length - 1, paso = Math.max(1, Math.round(20 / (track.length / N)));
  const ok = (x, z) => Math.hypot(x - track.pts[0].x, z - track.pts[0].z) >= 40 && Math.hypot(x - track.meta.x, z - track.meta.z) >= track.radioMeta + 10;
  let accCamino = 0;
  if (!stage.sinCamino) for (let i = 4; i < N - 2; i += paso) { // N1b: sin camino no hay obstáculos «a los lados del eje»: todo por repartoAbierto
    const p = track.pts[i], q = track.pts[i + 1], tx = q.x - p.x, tz = q.z - p.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
    for (let k = 0; k < 2; k++) { // campo a través: a los lados del camino
      const lado = rnd() < 0.5 ? -1 : 1, off = lado * (track.ancho / 2 + 4 + rnd() * 110), [tipo, r, bajo] = tipos[Math.floor(rnd() * tipos.length)];
      const x = p.x + nx * off, z = p.z + nz * off;
      if (ok(x, z)) out.push({ tipo, x, z, r: r * (0.85 + rnd() * 0.3), bajo });
    }
    accCamino += track.length / N * paso;
    if (accCamino >= 250) { // sobre el camino: pocos y siempre saltables
      accCamino = 0;
      const [tipo, r] = bajos[Math.floor(rnd() * bajos.length)], off = (rnd() - 0.5) * track.ancho * 0.6;
      const x = p.x + nx * off, z = p.z + nz * off;
      if (ok(x, z)) out.push({ tipo, x, z, r: Math.min(r, 1.3), bajo: true });
    }
  }
  if (stage.abierto && track.relieve) { // M1f: obstáculos por todo el campo abierto y arboledas (corros de árboles no saltables)
    const fijos = tipos.filter(t => !t[2]);
    if (stage.sinCamino) for (const c of carrosCalles(stage, track)) for (const d of [-1, 1]) out.push({ tipo: 'roca_grande', x: c.x + c.ax * d * 1, z: c.z + c.az * d * 1, r: 1.4, bajo: false, oculto: true }); // N4d: carros aparcados sólidos (2 círculos a lo largo)
    for (const q of repartoAbierto(stage, track, track.relieve, stage.sinCamino ? 160 : 40, seed + 1)) { const [tipo, r, bajo] = tipos[Math.floor(rnd() * tipos.length)]; out.push({ tipo, x: q.x, z: q.z, r: r * (0.85 + rnd() * 0.3), bajo }); }
    const arbol = tipos.find(t => t[0] === 'arbol'); // QA-136: sin tipo árbol (ciudad) no hay arboledas
    if (arbol) for (const q of repartoAbierto(stage, track, track.relieve, stage.sinCamino ? 0 : 12, seed + 2)) for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2 + rnd(), x = q.x + Math.cos(a) * 4, z = q.z + Math.sin(a) * 4; if (track.relieve.muro(x, z) || terrenoEn(stage, track.rios || [], x, z, 999).tipo === 'agua') continue; out.push({ tipo: arbol[0], x, z, r: arbol[1], bajo: false }); } // QA-133: sin muro ni agua
  }
  if (stage.sinCamino) for (const b of (track.bandas ||= construirBandas(stage, track))) if (b.tipo === 'bosque') { // N1f: bosque = árboles no saltables en rejilla de 9 u con jitter ±2.5 (pasillos ≥ 4 u), máx. 220
    let n = 0; const claros = [0, 1].map(() => { const a = rnd() * 6.28, d = b.r * (0.25 + rnd() * 0.35); return { x: b.cx + Math.cos(a) * d, z: b.cz + Math.sin(a) * d, r: 10 + rnd() * 6 }; }); // MC4: 2 claros
    for (let gz = b.cz - b.r * 1.4; gz <= b.cz + b.r * 1.4 && n < 220; gz += 9) for (let gx = b.cx - b.r * 1.4; gx <= b.cx + b.r * 1.4 && n < 220; gx += 9) {
      const x = gx + (rnd() - 0.5) * 5, z = gz + (rnd() - 0.5) * 5, R = radioBosque(b, Math.atan2(z - b.cz, x - b.cx)), d = Math.hypot(x - b.cx, z - b.cz); if (d > R) continue; // contorno irregular
      if (rnd() > 1 - 0.65 * (d / R) ** 2) continue; // densidad: baja hacia el borde
      if (claros.some(c => Math.hypot(x - c.x, z - c.z) < c.r)) continue;
      if (track.relieve?.muro(x, z) || terrenoEn(stage, track.rios || [], x, z, 999).tipo === 'agua') continue; out.push({ tipo: 'arbol', x, z, r: 1.1, bajo: false }); n++;
    }
  }
  if (track.relieve?.muro) for (let i = out.length - 1; i >= 0; i--) if (track.relieve.muro(out[i].x, out[i].z)) out.splice(i, 1); // QA-133: ninguno dentro de muros
  if (stage.sinCamino && track.relieve) { // MC3/MC9: roca, roca_grande y tronco solo junto a su contexto (sierra/barranco/borde; bosque/río): si no, se recolocan allí o se quitan; las vallas solo junto a asentamientos
    const B = (track.bandas ||= construirBandas(stage, track)), rel = B.filter(b => b.tipo === 'sierra' || b.tipo === 'barranco'), agua = B.filter(b => b.tipo === 'rio' || b.tipo === 'bosque'), W = (stage.anchoMapa || 440) / 2 - 20;
    track.asentamientos ||= asentamientos(stage, track);
    const cercaRel = (x, z) => rel.some(b => { const c = coordBanda(b, x, z); return Math.abs(c.v) <= (b.fondo || b.ancho || 20) / 2 + 70; }) || Math.abs(x) >= W - 20; // MC9: el borde del mapa también es relieve
    const cercaAgua = (x, z) => agua.some(b => b.tipo === 'bosque' ? Math.hypot(x - b.cx, z - b.cz) <= b.r * 1.35 + 40 : Math.abs(coordBanda(b, x, z).v) <= b.ancho / 2 + 40);
    const ctx = { roca: cercaRel, roca_grande: cercaRel, tronco: cercaAgua };
    const cand = (tipo) => { if (tipo === 'tronco') { const b = agua.length ? agua[Math.floor(rnd() * agua.length)] : null; if (!b) return null; if (b.tipo === 'bosque') { const a = rnd() * 6.28, d = b.r * 1.1 + 6 + rnd() * 25; return { x: b.cx + Math.cos(a) * d, z: b.cz + Math.sin(a) * d, b }; } const u = (rnd() * 2 - 1) * W, v = (rnd() < 0.5 ? -1 : 1) * (b.ancho / 2 + 6 + rnd() * 28); return { x: b.cx + b.dx * u + b.nx * v, z: b.cz + b.dz * u + b.nz * v, b, u }; }
      if (!rel.length) return null; const b = rel[Math.floor(rnd() * rel.length)], u = (rnd() * 2 - 1) * W, v = (rnd() < 0.5 ? -1 : 1) * ((b.fondo || b.ancho || 20) / 2 + 8 + rnd() * 55); return { x: b.cx + b.dx * u + b.nx * v, z: b.cz + b.dz * u + b.nz * v, b, u }; };
    for (let i = out.length - 1; i >= 0; i--) {
      const o = out[i]; if (o.oculto) continue; if (o.tipo === 'valla') { if (!track.asentamientos.some(a => Math.hypot(o.x - a.x, o.z - a.z) <= 45)) out.splice(i, 1); continue; }
      if (!ctx[o.tipo] || ctx[o.tipo](o.x, o.z)) continue;
      let ok = false; for (let k = 0; k < 14 && !ok; k++) { const c = cand(o.tipo); if (!c) break; const { x, z, b, u } = c;
        if (Math.abs(x) < W + 10 && !track.relieve.muro(x, z) && terrenoEn(stage, track.rios || [], x, z, 999).tipo !== 'agua' && !(u !== undefined && b.huecos.some(h => Math.abs(h.u - u) < h.ancho / 2 + 10)) && Math.hypot(x - track.pts[0].x, z - track.pts[0].z) > 60 && !out.some(q => q !== o && Math.hypot(q.x - x, q.z - z) < (q.bajo || o.bajo ? (q.r + o.r) * 0.8 + 0.5 : q.r + o.r + 5))) { o.x = x; o.z = z; ok = true; } }
      if (!ok) out.splice(i, 1);
    }
  }
  if (stage.sinCamino && track.rios?.charcas?.length) for (const c of track.rios.charcas) { // MC10: cipreses dentro de la charca (enAgua) y ninguna otra cosa dentro
    for (let i = out.length - 1; i >= 0; i--) if (!out[i].oculto && Math.hypot(out[i].x - c.cx, out[i].z - c.cz) < c.r * 1.35 + out[i].r + 5) out.splice(i, 1);
    const n = 3 + Math.floor(rnd() * 3); for (let j = 0; j < n; j++) { const a = j / n * 6.28 + rnd() * 0.8, d = c.r * (0.25 + rnd() * 0.35); out.push({ tipo: 'arbol', x: c.cx + Math.cos(a) * d, z: c.cz + Math.sin(a) * d, r: 1.1, bajo: false, enAgua: true }); }
  }
  if (stage.sinCamino && stage.decor === 'ciudad' && track.relieve) { // MC11: plazas: nada aleatorio dentro y 4 árboles en alcorque sólidos
    const ps = track.plazas ||= plazas(stage, track);
    for (const p of ps) { for (let i = out.length - 1; i >= 0; i--) if (!out[i].oculto && Math.hypot(out[i].x - p.x, out[i].z - p.z) < p.r + out[i].r + 3) out.splice(i, 1); for (const t of p.arboles) out.push({ tipo: 'arbol', x: t.x, z: t.z, r: 1.3, bajo: false, fijo: true }); }
  }
  if (stage.sinCamino) for (let i = out.length - 1; i > 0; i--) for (let j = 0; j < i; j++) if (!out[i].oculto && !out[j].oculto && Math.hypot(out[i].x - out[j].x, out[i].z - out[j].z) < (out[i].r + out[j].r) * 0.8) { out.splice(i, 1); break; } // MC1/regla 2: sin objetos solapados
  if (stage.sinCamino && track.relieve) { // MC5: los asentamientos son sólidos (quitan lo aleatorio que haya dentro de su radio)
    track.asentamientos ||= asentamientos(stage, track);
    for (const a of track.asentamientos) { for (let i = out.length - 1; i >= 0; i--) if (Math.hypot(out[i].x - a.x, out[i].z - a.z) < 22) out.splice(i, 1); for (const q of a.piezas) out.push({ tipo: 'roca_grande', x: q.x, z: q.z, r: q.r, bajo: false, oculto: true, pieza: q.tipo }); }
    track.hitos ||= hitos(stage, track); // MC8: hitos de orientación sólidos
    for (const h of track.hitos) { for (let i = out.length - 1; i >= 0; i--) if (!out[i].oculto && Math.hypot(out[i].x - h.x, out[i].z - h.z) < h.r + out[i].r + 4) out.splice(i, 1); for (const q of solidosHito(h)) out.push({ tipo: 'roca_grande', x: q.x, z: q.z, r: q.r, bajo: false, oculto: true, pieza: h.tipo }); }
  }
  if (stage.sinCamino && track.relieve) { piezasDe(stage, track); for (let i = out.length - 1; i >= 0; i--) if (!out[i].oculto && !out[i].fijo && enRuta(track, out[i].x, out[i].z, ANCHO_RUTA - 0.6 + out[i].r)) out.splice(i, 1); } // el pasillo de las rutas queda limpio (los bosques se cruzan por senderos)
  if (stage.sinCamino && track.relieve) for (const a of track.piezas.arcos) for (const e of [-1, 1]) { const x = a.x + Math.cos(a.h) * MEDIO_ARCO * e, z = a.z - Math.sin(a.h) * MEDIO_ARCO * e; for (let i = out.length - 1; i >= 0; i--) if (!out[i].oculto && Math.hypot(out[i].x - x, out[i].z - z) < out[i].r + 4) out.splice(i, 1); out.push({ tipo: 'roca_grande', x, z, r: 1.8, bajo: false, oculto: true, pieza: 'arco' }); } // patas de los arcos: sólidas
  if (stage.sinCamino && track.relieve) for (const q of [...solidosTunel(track.piezas), ...track.piezas.lanzadores.map(l => ({ ...l, r: 0, m: 7 }))]) { for (let i = out.length - 1; i >= 0; i--) if (!out[i].oculto && Math.hypot(out[i].x - q.x, out[i].z - q.z) < out[i].r + (q.m || 4)) out.splice(i, 1); if (q.r) out.push({ tipo: 'roca_grande', x: q.x, z: q.z, r: q.r, bajo: false, oculto: true, pieza: 'tunel' }); }
  if (stage.sinCamino && track.relieve) { // rampas: lo suelto que pille cerca se quita (también del dibujo, que no quede una roca fantasma) y la rampa que caiga junto a una casa no se pone
    const R = track.rampas = [...(stage.rampas === false ? [] : generarRampas(stage, track).filter(q => !out.some(o => o.oculto && Math.hypot(o.x - q.x, o.z - q.z) < 8 + o.r))), ...track.piezas.rampas];
    for (let i = out.length - 1; i >= 0; i--) if (!out[i].oculto && R.some(q => Math.hypot(out[i].x - q.x, out[i].z - q.z) < 9 + out[i].r)) out.splice(i, 1);
  }
  if (stage.sinCamino && track.relieve) { // MUNDO: escenas, detalles y público a los lados de las rutas (sólidos). Se calcula una vez por pista.
    track.mundo ||= generarMundo(stage, track, out.filter(o => o.oculto || o.fijo)); const D = track.mundo.escenas; for (let i = out.length - 1; i >= 0; i--) if (!out[i].oculto && !out[i].fijo && D.some(q => Math.hypot(q.x - out[i].x, q.z - out[i].z) < 6 + out[i].r)) out.splice(i, 1);
    for (const q of track.mundo.solidos) out.push({ tipo: 'roca_grande', x: q.x, z: q.z, r: q.r, bajo: false, oculto: true, pieza: 'mundo' });
  }
  out.decor = stage.decor; // solo visual: tono de las rocas por etapa (obstaclesFx)
  return out;
}
const CELDA = 20;
export class Rejilla {
  constructor(obs) { this.m = new Map(); for (const o of obs) { const g = o.r > 8 ? o.r : 0; /* lo grande (mesas, montañas) se apunta en todas las celdas que toca */ for (let i = Math.floor((o.x - g) / CELDA); i <= Math.floor((o.x + g) / CELDA); i++) for (let j = Math.floor((o.z - g) / CELDA); j <= Math.floor((o.z + g) / CELDA); j++) { const k = i + ',' + j; (this.m.get(k) || this.m.set(k, []).get(k)).push(o); } } }
  k(x, z) { return Math.floor(x / CELDA) + ',' + Math.floor(z / CELDA); }
  cerca(x, z, radio) {
    const out = [], c = Math.ceil((radio + 3) / CELDA), cx = Math.floor(x / CELDA), cz = Math.floor(z / CELDA);
    for (let i = -c; i <= c; i++) for (let j = -c; j <= c; j++) for (const o of this.m.get((cx + i) + ',' + (cz + j)) || []) if (Math.hypot(o.x - x, o.z - z) <= radio + o.r && !(o.r > 8 && out.includes(o))) out.push(o);
    return out;
  }
}
