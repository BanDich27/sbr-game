// MC10: charcas del pantano (puro). 6-10 charcas de contorno irregular entre las bandas (la distancia a las bandas deja libres sus huecos, asentamientos y hitos, que cuelgan de ellas), lejos de colinas y de otras charcas.
import { radioBosque } from './bandas.js';
export const FACTOR_CHARCA = 1.35; // el contorno llega a r·(1 ± 0.35)
const hash = n => { let h = Math.imul(n | 0, 374761393) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const radioCharca = (c, ang) => radioBosque(c, ang); // mismos armónicos que los bosques (cz determina la fase)
export const dentroCharca = (c, x, z, margen = 0) => Math.hypot(x - c.cx, z - c.cz) <= radioCharca(c, Math.atan2(z - c.cz, x - c.cx)) + margen;
export function charcas(stage, track) {
  if (!stage.sinCamino || stage.decor !== 'pantano' || !track.pts) return [];
  const bandas = track.bandas || [], W = (stage.anchoMapa || 440) / 2 - 50, L = stage.largo, out = [], p0 = track.pts[0];
  for (let k = 0; k < 400 && out.length < 8; k++) {
    const r = 12 + hash(stage.id * 977 + k * 3) * 10, x = (hash(stage.id * 131 + k * 5 + 1) * 2 - 1) * W, z = L * 0.12 + hash(stage.id * 313 + k * 7 + 2) * L * 0.73, R = r * FACTOR_CHARCA;
    if (Math.hypot(x - p0.x, z - p0.z) < 90) continue;
    if (bandas.some(b => b.tipo === 'bosque' ? Math.hypot(x - b.cx, z - b.cz) < b.r * 1.35 + R + 12 : Math.abs((x - b.cx) * b.nx + (z - b.cz) * b.nz) < (b.fondo || b.ancho || 20) / 2 + R + 95)) continue; // entre bandas, lejos de huecos y de lo que cuelga de ellos
    if ((stage.relieve?.colinas || []).some(c => Math.hypot(x - -c.lado * c.off, z - c.t * L) < c.r + R + 12)) continue; // no sobre una colina (el eje es recto: centro = (−lado·off, t·largo))
    if (out.some(c => Math.hypot(x - c.cx, z - c.cz) < (c.r + r) * FACTOR_CHARCA + 8)) continue;
    out.push({ cx: x, cz: z, r });
  }
  return out;
}
