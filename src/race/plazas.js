// MC11: plazas de Nueva York (puro). Explanadas libres entre las filas de manzanas: suelo de adoquín, 4 árboles en alcorque (sólidos) y 4 farolas.
import { asentamientos } from './asentamientos.js';
const hash = n => { let h = Math.imul(n | 0, 374761393) ^ 0x27d4eb2f; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const R_PLAZA = 20;
export function plazas(stage, track) {
  if (!stage.sinCamino || stage.decor !== 'ciudad' || !track.pts) return [];
  const bandas = track.bandas || [], W = (stage.anchoMapa || 400) / 2 - 40, L = stage.largo, out = [], p0 = track.pts[0];
  const casas = track.relieve ? (track.asentamientos ||= asentamientos(stage, track)) : [];
  for (let k = 0; k < 300 && out.length < 5; k++) {
    const x = (hash(k * 5 + 1) * 2 - 1) * W, z = L * 0.1 + hash(k * 7 + 2) * L * 0.76, R = R_PLAZA + 6;
    if (Math.hypot(x - p0.x, z - p0.z) < 90 || z > L * (stage.embudo?.desde ?? 0.9) - 80) continue;
    if (bandas.some(b => Math.abs((x - b.cx) * b.nx + (z - b.cz) * b.nz) < (b.fondo || b.ancho || 20) / 2 + R + 40)) continue; // lejos de calles, canal y hitos que cuelgan de ellos
    if (out.some(q => Math.hypot(x - q.x, z - q.z) < 90) || casas.some(a => Math.hypot(x - a.x, z - a.z) < R + 24)) continue; // ni encima de unas casas
    const a0 = hash(k * 11 + 3) * 6.28, arboles = [0, 1, 2, 3].map(i => ({ x: x + Math.cos(a0 + i * 1.571) * 9, z: z + Math.sin(a0 + i * 1.571) * 9 })), farolas = [0, 1, 2, 3].map(i => ({ x: x + Math.cos(a0 + 0.785 + i * 1.571) * 16, z: z + Math.sin(a0 + 0.785 + i * 1.571) * 16 }));
    out.push({ x, z, r: R_PLAZA, arboles, farolas });
  }
  return out;
}
