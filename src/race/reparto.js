// M1f: reparto determinista de puntos por todo el campo abierto (decorado y obstáculos). Puro, sin Three.
import { terrenoEn } from './terrain.js';
import { construirBandas, coordBanda, hueco } from './bandas.js';
import { piezasDe, enRuta } from './piezas.js';
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Devuelve hasta `n` puntos {x, z}: dentro de track.limites (recortados 40 u), a > ancho/2 + 8 del camino, fuera de muros y agua,
// a > 40 u de la salida y > radioMeta + 20 de la meta. Máx. 20 intentos por punto.
export function repartoAbierto(stage, track, R, n, seed = stage.id) {
  const rnd = mulberry32(seed * 104729 + 17), L = track.limites, out = [], p0 = track.pts[0];
  const bandas = track.sinCamino ? (track.bandas ||= construirBandas(stage, track)).filter(b => b.tipo !== 'bosque') : [];
  if (track.sinCamino && R?.altura) piezasDe(stage, track); // las rutas mandan: nada de decorado ni obstáculos en su pasillo
  const anteHueco = (x, z) => bandas.some(b => { const { u, v } = coordBanda(b, x, z); return Math.abs(v) < (b.ancho || b.fondo || 20) / 2 + 40 && hueco(b, u, 20); }); // N2: nada delante de un puente/paso/vado
  for (let k = 0; k < n; k++) {
    for (let a = 0; a < 20; a++) {
      const x = L.xMin + 40 + rnd() * (L.xMax - L.xMin - 80), z = L.zMin + 40 + rnd() * (L.zMax - L.zMin - 80);
      const d = track.restante(x, z, 0, true).dist;
      if (!track.sinCamino && d < track.ancho / 2 + 8) continue; // N1b: sin camino no se excluye el eje
      if (R && R.muro && R.muro(x, z)) continue;
      if (bandas.length && anteHueco(x, z)) continue;
      if (track.sinCamino && enRuta(track, x, z, 8)) continue;
      if (terrenoEn(stage, track.rios || [], x, z, d).tipo === 'agua') continue;
      if (Math.hypot(x - p0.x, z - p0.z) < 40 || (track.sinCamino && Math.abs(x - p0.x) < 50 && z < p0.z + 60) || /* N3f: parrilla libre */ Math.hypot(x - track.meta.x, z - track.meta.z) < track.radioMeta + 20) continue;
      out.push({ x, z }); break;
    }
  }
  return out;
}
