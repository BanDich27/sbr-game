import { charcas, dentroCharca } from './charcas.js';
import { construirAtajos, manchasAtajo } from './atajos.js';
import { construirBandas, puentesDeBandas, dentroBosque } from './bandas.js';
import { asentamientos } from './asentamientos.js';
// Terreno por zonas (A2): camino (opcional, rápido), agua (ríos) y campo a través. Puro, sin Three.
const CAMPO = { playa: { vel: 0.85, resist: 1.1 }, desierto: { vel: 0.8, resist: 1.3 }, montana: { vel: 0.75, resist: 1.4 }, llanura: { vel: 0.9, resist: 1.0 }, ciudad: { vel: 0.8, resist: 1.0 }, pantano: { vel: 0.8, resist: 1.1 }, invierno: { vel: 0.8, resist: 1.2 } };
const CAMINO = { tipo: 'camino', vel: 1, resist: 1 };
const BARRO = { tipo: 'barro', vel: 0.8, resist: 1.3 }, HIELO = { tipo: 'hielo', vel: 1.05, resist: 0.9, agarre: 0.35 }, VADO = { tipo: 'vado', vel: 0.75, resist: 1.2 };
const HIELO_RIO = { ...HIELO, agarre: 0.7 }; // N3d: hielo del río, más agarre que el de superficie para que la IA lo cruce
const BARRO_ATAJO = { tipo: 'barro', vel: 0.92, resist: 1.15 }; // QA-83: barro ligero en los atajos
const AGUA_CHARCA = { tipo: 'agua', vel: 0.7, resist: 1.3 }, AGUA = { tipo: 'agua', vel: 0.55, resist: 1.6 }, BOSQUE = { tipo: 'bosque', vel: 0.85, resist: 1.1 };
// Ríos: stage.rios = [{ t, largo, ancho }] -> segmento perpendicular al camino en la fracción t, ±largo.
export function construirRios(stage, track) {
  const rios = construirRiosBase(stage, track); track.bandas ||= construirBandas(stage, track);
  for (const b of track.bandas) if (b.tipo === 'rio') { // N1f: río de banda = segmento de borde a borde del mapa (con vados por u)
    const W = (stage.anchoMapa || 440) / 2 + 20; rios.push({ ax: b.cx - b.dx * W, az: b.cz - b.dz * W, bx: b.cx + b.dx * W, bz: b.cz + b.dz * W, ancho: b.ancho, vado: false, banda: b, vados: b.huecos.filter(h => h.tipo === 'vado') });
  }
  rios.bosques = track.bandas.filter(b => b.tipo === 'bosque'); rios.charcas = charcas(stage, track); // MC10
  rios.puentes = [...construirPuentes(stage, track), ...puentesDeBandas(track.bandas)]; return rios; // N1d: también los puentes de las bandas; QA-134: los puentes viajan con la lista de ríos (terrenoEn, relieve y campoMeta ya la reciben)
}
// Puentes: stage.puentes = [{ t, lado, off, largo, ancho }] → rectángulo {x, z, tx, tz, largo, ancho} centrado a `off` u del camino sobre el río de ese t; eje largo = tangente del camino.
export const PUENTE_ALTO = 0.6;
export function construirPuentes(stage, track) {
  return (stage.puentes || []).map(b => {
    const i = Math.round(b.t * (track.pts.length - 1)), p = track.pts[i], q = track.pts[Math.min(track.pts.length - 1, i + 1)], o = track.pts[Math.max(0, i - 1)];
    const tx = q.x - o.x, tz = q.z - o.z, l = Math.hypot(tx, tz) || 1;
    return { x: p.x + (-tz / l) * b.lado * b.off, z: p.z + (tx / l) * b.lado * b.off, tx: tx / l, tz: tz / l, largo: b.largo, ancho: b.ancho };
  });
}
export function enPuente(puentes, x, z, margen = 0) {
  if (puentes) for (const b of puentes) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.tx + dz * b.tz) <= b.largo / 2 + margen && Math.abs(-dx * b.tz + dz * b.tx) <= b.ancho / 2 + margen) return b; }
  return null;
}
function construirRiosBase(stage, track) {
  return (stage.rios || []).map(rio => {
    const i = Math.round(rio.t * (track.pts.length - 1)), p = track.pts[i], q = track.pts[Math.min(track.pts.length - 1, i + 1)], o = track.pts[Math.max(0, i - 1)];
    const tx = q.x - o.x, tz = q.z - o.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
    return { ax: p.x - nx * rio.largo, az: p.z - nz * rio.largo, bx: p.x + nx * rio.largo, bz: p.z + nz * rio.largo, ancho: rio.ancho, vado: !!rio.vado };
  });
}
function distSeg(x, z, s) {
  const dx = s.bx - s.ax, dz = s.bz - s.az, u = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - (s.ax + u * dx), z - (s.az + u * dz));
}
// T2: manchas de barro/hielo. stage.superficies = [{ tipo, t, lado, off, r }] -> [{ tipo, x, z, r }] (deterministas).
export function construirSuperficies(stage, track) {
  const base = construirSuperficiesBase(stage, track); track.atajos ||= construirAtajos(track, 2, 0.06, at => atajoValido(stage, track, at)); // V5: el barro de los atajos entra como superficie
  return [...base, ...track.atajos.flatMap(manchasAtajo)];
}
// QA-84: una cuerda es válida si no cruza agua y se mantiene a ≤ 35 u del camino
export function atajoValido(stage, track, at) {
  track.rios ||= construirRios(stage, track);
  for (let i = 1; i < 10; i++) {
    const x = at.a.x + (at.b.x - at.a.x) * i / 10, z = at.a.z + (at.b.z - at.a.z) * i / 10; let d = Infinity;
    for (let k = 0; k < track.pts.length; k += 2) d = Math.min(d, Math.hypot(track.pts[k].x - x, track.pts[k].z - z));
    if (d > 35 || terrenoEn(stage, track.rios, x, z, 999).tipo === 'agua') return false;
  }
  return true;
}
function construirSuperficiesBase(stage, track) {
  // QA-127: el fondo de los barrancos del relieve es barro lento (círculos a lo largo del barranco)
  const barros = [];
  if (stage.abierto && stage.relieve?.barrancos) for (const b of stage.relieve.barrancos) {
    const p = track.pointAt(b.t), q = track.pointAt(Math.min(1, b.t + 0.002)), l = Math.hypot(q.x - p.x, q.z - p.z) || 1, tx = (q.x - p.x) / l, tz = (q.z - p.z) / l; // mismo marco que relieve.js (QA-135)
    const cx = p.x - tz * b.off * b.lado, cz = p.z + tx * b.off * b.lado, r = b.ancho / 2 * 0.7;
    for (let u = -b.largo / 2 + r; u <= b.largo / 2 - r + 0.01; u += r) barros.push({ tipo: 'barro', x: cx + tx * u, z: cz + tz * u, r });
  }
  return [...barros, ...(stage.superficies || []).map(sf => {
    const i = Math.round(sf.t * (track.pts.length - 2)), p = track.pts[i], q = track.pts[i + 1], l = Math.hypot(q.x - p.x, q.z - p.z) || 1;
    return { tipo: sf.tipo, x: p.x - (q.z - p.z) / l * sf.off * sf.lado, z: p.z + (q.x - p.x) / l * sf.off * sf.lado, r: sf.r };
  })];
}
export function terrenoEn(stage, rios, x, z, dist, superficies = []) {
  if (stage.sinCamino) dist = 999; // N1b: no hay camino: nunca CAMINO ni VADO por «estar en la pista»
  if (dist <= stage.ancho / 2) { for (const s of rios) if (s.vado && distSeg(x, z, s) <= s.ancho / 2) return VADO; return CAMINO; }
  if (enPuente(rios.puentes, x, z)) return stage.sinCamino ? { tipo: 'puente', vel: 1, resist: 1 } : CAMINO; // sobre el tablero (sin camino no es «camino»)
  for (const s of rios) if (distSeg(x, z, s) <= s.ancho / 2) { // N1f: un vado de la banda convierte ese tramo del río en VADO
    if (s.banda?.helado) { const u = (x - s.banda.cx) * s.banda.dx + (z - s.banda.cz) * s.banda.dz; return s.banda.grietas.some(g => Math.abs(u - g.u) <= g.ancho / 2) ? AGUA : HIELO_RIO; } // N3d: río helado = hielo salvo grietas
    if (s.banda && s.vados?.length) { const u = (x - s.banda.cx) * s.banda.dx + (z - s.banda.cz) * s.banda.dz; if (s.vados.some(v => Math.abs(u - v.u) <= v.ancho / 2)) return VADO; }
    return AGUA;
  }
  for (const s of rios) if (s.banda?.barro && distSeg(x, z, s) <= s.ancho / 2 + 6) return BARRO; // N3d: orillas de barro (franja de 6 u)
  if (rios.charcas?.length) for (const c of rios.charcas) { if (dentroCharca(c, x, z)) return AGUA_CHARCA; if (dentroCharca(c, x, z, 4)) return BARRO; } // MC10: agua estancada (lenta) con orilla de barro de 4 u
  if (rios.bosques) for (const b of rios.bosques) if (dentroBosque(b, x, z)) return BOSQUE; // N1f: bosque (lento, no impide el paso entre árboles)
  for (const f of superficies) if (Math.hypot(x - f.x, z - f.z) <= f.r) return f.tipo === 'hielo' ? HIELO : f.atajo ? BARRO_ATAJO : BARRO;
  const base = { tipo: 'campo', ...(stage.terreno.campo || CAMPO[stage.decor] || CAMPO.llanura) };
  return stage.sinCamino ? { ...base, vel: 1 } : base; // N1b: el campo abierto va a velocidad 1; lo lento es explícito (agua, barro, bosque, cuesta)
}
// Pozos/oasis (F1): 2 por etapa, a 45-70 u del camino, deterministas. Pasar a < 8 u/s dentro del radio recarga resistencia.
export function construirPozos(stage, track) {
  if (stage.sinCamino) { // MC3: los pozos junto a un río (a 14 u de la orilla), alternando lados y tramos; sin ríos, junto a un barranco
    const bs = (track.bandas ||= construirBandas(stage, track)), cand = bs.filter(b => b.tipo === 'rio'), R = track.relieve;
    if (!cand.length && R) { const as = (track.asentamientos ||= asentamientos(stage, track)); if (as.length >= 2) return [as[0], as[as.length - 1]].map(q => ({ x: q.x + 14, z: q.z + 8, r: 9 })); } // sin ríos: junto a un asentamiento
    if (cand.length) { const out = [];
      for (let k = 0; k < 2; k++) { const b = cand[k % cand.length], W = (stage.anchoMapa || 440) / 2 - 40;
        for (const [u, sg] of [[(k ? 1 : -1) * W * 0.55, 1], [(k ? 1 : -1) * W * 0.35, -1], [(k ? -1 : 1) * W * 0.5, 1], [0, -1]]) { const d = (b.ancho || 20) / 2 + 14, x = b.cx + b.dx * u + b.nx * d * sg, z = b.cz + b.dz * u + b.nz * d * sg;
          if (R && (R.muro(x, z) || R.altura(x, z) < -8 || b.huecos.some(h => Math.abs(h.u - u) < h.ancho / 2 + 12))) continue; out.push({ x, z, r: 9 }); break; } }
      if (out.length === 2) return out; }
  }
  return [[0.3, 1, 55], [0.68, -1, 65]].map(([t, lado, off]) => {
    const i = Math.round(t * (track.pts.length - 1)), p = track.pts[i], q = track.pts[i + 1], l = Math.hypot(q.x - p.x, q.z - p.z) || 1;
    return { x: p.x - (q.z - p.z) / l * off * lado, z: p.z + (q.x - p.x) / l * off * lado, r: 9 };
  });
}

// Partes del Cadáver Santo (F5): 3 por etapa, fuera de ruta (30-40 u del camino). Se recogen al pasar a < r.
// X8: en el mapa abierto las partes van en sitios de riesgo-premio: cima de colina o tras un puente, a 60-170 u del camino, nunca en muro ni agua, alcanzables (campo finito) y sin desvío excesivo.
function partesAbiertas(stage, track) {
  const R = track.relieve, C = track.campo, N = track.pts.length - 1; track.rios ||= construirRios(stage, track);
  return [0.2, 0.5, 0.8].map((t0, idx) => {
    let mejor = null;
    for (let dt = -0.08; dt <= 0.0801; dt += 0.02) for (const lado of [-1, 1]) for (let off = 60; off <= 170; off += 22) {
      const t = t0 + dt, i = Math.round(t * (N - 1)), p = track.pts[i], q = track.pts[i + 1], l = Math.hypot(q.x - p.x, q.z - p.z) || 1;
      const x = p.x - (q.z - p.z) / l * off * lado, z = p.z + (q.x - p.x) / l * off * lado;
      if (x < track.limites.xMin + 40 || x > track.limites.xMax - 40 || z < track.limites.zMin + 40 || z > track.limites.zMax - 40) continue;
      if (R.muro(x, z) || terrenoEn(stage, track.rios, x, z, 999).tipo === 'agua') continue;
      const rp = C.restante(p.x, p.z), rc = C.restante(x, z); if (!(rc < 1e4) || rc > rp + off * 3) continue; // alcanzable y desvío razonable
      const puente = (track.rios.puentes || []).some(b => Math.hypot(x - b.x, z - b.z) < 35);
      const score = R.altura(x, z) + (puente ? 25 : 0) - Math.max(0, rc - rp) * 0.05;
      if (!mejor || score > mejor.score) mejor = { x, z, score };
    }
    return mejor && { x: mejor.x, z: mejor.z, r: 5, dueño: null, poder: ['ojos', 'brazo', 'corazon'][idx] };
  });
}
export function construirPartes(stage, track) {
  if (stage.abierto && track.relieve && track.campo) { const a = partesAbiertas(stage, track); if (a.every(Boolean)) return a; }
  return [[0.2, -1, 30], [0.5, 1, 40], [0.8, -1, 35]].map(([t, lado, off], idx) => {
    const i = Math.round(t * (track.pts.length - 2)), p = track.pts[i], q = track.pts[i + 1], l = Math.hypot(q.x - p.x, q.z - p.z) || 1;
    track.rios ||= construirRios(stage, track);
    let o = off, x, z;
    for (let k = 0; k < 12; k++) { const d = (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 14; x = p.x - (q.z - p.z) / l * o * lado + (q.x - p.x) / l * d; z = p.z + (q.x - p.x) / l * o * lado + (q.z - p.z) / l * d; if (terrenoEn(stage, track.rios, x, z, 999) !== AGUA) break; } // evita el agua (los ríos cruzan el camino: se desliza a lo largo de él)
    return { x, z, r: 5, dueño: null, poder: ['ojos', 'brazo', 'corazon'][idx] };
  });
}
