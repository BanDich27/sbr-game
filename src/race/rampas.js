// W5: rampas de salto con truco. Lógica pura (sin three). Rampa: { x, z, heading, t } sobre el centro del camino; medidas = RAMPA (largo 7, ancho 5, alto 1.6).
import { terrenoEn, construirSuperficies } from './terrain.js';
import { SPRINT_T } from './sprints.js';
export const R_LARGO = 7, R_ANCHO = 5, V_MIN = 50 / 3.6, IMPULSO = 1.7, GIRO_VEL = 7; // IMPULSO = multiplicador del salto (vy) al salir de la rampa
const CAND = [0.18, 0.28, 0.43, 0.52, 0.6, 0.73, 0.82, 0.9];
// 2-3 rampas deterministas: en tramos rectos, fuera del agua, de los atajos y de los sprints, y lejos de salida/meta.
export function generarRampas(stage, track) {
  track.rios ||= []; if (!track.atajos) { try { construirSuperficies(stage, track); } catch { track.atajos = []; } }
  const at = track.atajos || [], out = [], n = 2 + ((stage.id || 1) % 2), tan = { x: 0, z: 0 };
  const rect = t => { const a = track.pointAt(Math.max(0, t - 0.015)), b = track.pointAt(t), c = track.pointAt(Math.min(1, t + 0.015)); let d = Math.atan2(c.x - b.x, c.z - b.z) - Math.atan2(b.x - a.x, b.z - a.z); d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); return d; };
  const ordenados = CAND.map(t => ({ t, c: rect(t) })).sort((a, b) => a.c - b.c);
  for (const { t } of ordenados) {
    if (out.length >= n) break;
    if (SPRINT_T.some(s => Math.abs(s - t) < 0.04) || at.some(a => t > a.desde - 0.03 && t < a.hasta + 0.03) || out.some(o => Math.abs(o.t - t) < 0.12)) continue;
    const p = track.pointAt(t), q = track.pointAt(Math.min(1, t + 0.004)), h = Math.atan2(q.x - p.x, q.z - p.z), fx = Math.sin(h), fz = Math.cos(h);
    if (track.sinCamino) { // N1g: x determinista en ±150 sobre suelo llano, sin muros, agua ni bosque (varios intentos)
      const R = track.relieve; let ok = null;
      for (let k = 0; k < 12 && !ok; k++) {
        const x = Math.sin((t * 977 + k * 131.3) * 12.9898) * 150, z = p.z + (k % 3 - 1) * 12; let bueno = true;
        for (const [dx, dz] of [[0, 0], [R_LARGO / 2, 0], [-R_LARGO / 2, 0], [0, R_LARGO / 2], [0, -R_LARGO / 2], [R_ANCHO, 0], [-R_ANCHO, 0]]) { const px = x + dx, pz = z + dz, ty = terrenoEn(stage, track.rios, px, pz, 999).tipo; if (ty === 'agua' || ty === 'bosque' || ty === 'puente' || R?.muro(px, pz) || (R && Math.abs(R.altura(px, pz) - R.altura(x, z)) > 1.2)) bueno = false; }
        if (bueno) ok = { x, z };
      }
      if (ok) out.push({ x: ok.x, z: ok.z, heading: 0, t });
      continue;
    }
    const libre = [-1, 0, 1].every(k => [-1, 0, 1].every(w => terrenoEn(stage, track.rios, p.x + fx * k * R_LARGO / 2 + fz * w * R_ANCHO / 2, p.z + fz * k * R_LARGO / 2 - fx * w * R_ANCHO / 2, 999).tipo !== 'agua')); // QA-107: también a lo ancho
    if (libre) out.push({ x: p.x, z: p.z, heading: h, t });
  }
  return out.sort((a, b) => a.t - b.t);
}
// ¿Está (x,z) sobre la rampa? → s (0 entrada … 1 salida) o -1.
export function enRampa(r, x, z) {
  const dx = x - r.x, dz = z - r.z, fx = Math.sin(r.heading), fz = Math.cos(r.heading), lz = dx * fx + dz * fz, lx = dx * fz - dz * fx;
  return Math.abs(lx) <= R_ANCHO / 2 && Math.abs(lz) <= R_LARGO / 2 ? (lz + R_LARGO / 2) / R_LARGO : -1;
}
// Despegue: en suelo, a ≥ 50 km/h y al llegar al último tramo de la rampa. → true si debe saltar.
export function despega(rampas, r) {
  if (r.y > 0 || r.speed < V_MIN) return false;
  return rampas.some(q => enRampa(q, r.x, r.z) >= 0.7);
}
const TAU = Math.PI * 2;
// Truco en el aire: acumula giro con la dirección pulsada; al completar una vuelta se bloquea en 360° (mantener pulsado = giro perfecto).
export function giroAire(truco, giro, dt) {
  if (truco.hecho) return truco;
  const acum = truco.acum + Math.sign(giro || 0) * GIRO_VEL * dt;
  return Math.abs(acum) >= TAU ? { acum: Math.sign(acum) * TAU, hecho: true } : { acum, hecho: false };
}
// Al aterrizar: 'bueno' (vuelta completa o casi), 'torcido' (giro a medias) o null (no hubo truco).
export function aterrizaje(truco) {
  const a = Math.abs(truco.acum); if (a < 0.5) return null;
  return truco.hecho || TAU - a < 0.9 ? 'bueno' : 'torcido';
}
