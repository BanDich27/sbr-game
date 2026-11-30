import { generarObstaculos } from './obstacles.js';
import { terrenoEn, construirRios } from './terrain.js';
// U2: retos de habilidad en Exploración (lógica pura). Tipos: anillos (cruzar en el aire, en orden), slalom (banderines alternos), pozos (tocar los abrevaderos).
export const TIPOS = {
  anillos: { nombre: 'Anillos', limite: 25, t0: 0.12 },
  slalom: { nombre: 'Slalom', limite: 30, t0: 0.35 },
  pozos: { nombre: 'Pozos', limite: 40, t0: 0 },
};
export const PREMIO_MEDALLA = { bronce: 50, plata: 100, oro: 200 };
const RANGO = { bronce: 1, plata: 2, oro: 3 };
// → [{ tipo, etapa, puntos: [{x,z,r}], limite, estado: 'espera', i: 0, t: 0, medalla: null }]
export function crearRetos(stage, track) {
  track.rios ||= construirRios(stage, track);
  const obs = generarObstaculos(stage, track), P = t => { const p = track.pointAt(t), q = track.pointAt(Math.min(1, t + 0.002)); const l = Math.hypot(q.x - p.x, q.z - p.z) || 1; return { x: p.x, z: p.z, nx: -(q.z - p.z) / l, nz: (q.x - p.x) / l }; };
  // QA-63/64: un punto es válido si no cae en agua ni dentro/junto a un obstáculo
  const valido = p => terrenoEn(stage, track.rios, p.x, p.z, 999).tipo !== 'agua' && !obs.some(o => Math.hypot(o.x - p.x, o.z - p.z) < (o.r || 1) + p.r + 1);
  // prueba desplazamientos de la zona (cada 0.05 de t) hasta encontrar una cuyos puntos sean todos válidos
  const colocar = (mk) => { for (let k = 0; k < 14; k++) { const pts = mk(k * 0.05); if (pts.every(valido)) return pts; } return null; };
  const out = [];
  const an = colocar(d => Array.from({ length: 5 }, (_, k) => { const p = P(Math.min(0.97, TIPOS.anillos.t0 + d + k * 0.012)); return { x: p.x, z: p.z, r: 5 }; }));
  const sl = colocar(d => Array.from({ length: 8 }, (_, k) => { const p = P(Math.min(0.97, TIPOS.slalom.t0 + d + k * 0.01)), lado = k % 2 ? -1 : 1; return { x: p.x + p.nx * 5 * lado, z: p.z + p.nz * 5 * lado, r: 3.5 }; }));
  if (an) out.push({ tipo: 'anillos', puntos: an }); if (sl) out.push({ tipo: 'slalom', puntos: sl });
  const pz = (track.pozos || []).map(w => ({ x: w.x, z: w.z, r: w.r })); if (pz.length >= 2) out.push({ tipo: 'pozos', puntos: pz }); // QA-62: un solo pozo daría oro gratis
  return out.map(r => ({ ...r, etapa: stage.id, limite: TIPOS[r.tipo].limite, estado: 'espera', i: 0, t: 0, medalla: null }));
}
export const medallaPorTiempo = (t, limite) => (t <= limite * 0.5 ? 'oro' : t <= limite * 0.75 ? 'plata' : t <= limite ? 'bronce' : null);
// Avanza un reto con el estado del jugador { x, z, y }. Muta `reto`. Estados: espera | activo | hecho | fallado.
export function actualizarReto(reto, j, dt) {
  if (reto.estado === 'hecho' || reto.estado === 'fallado') return reto;
  const toca = p => Math.hypot(j.x - p.x, j.z - p.z) < p.r && (reto.tipo !== 'anillos' || (j.y || 0) > 0.3);
  if (reto.estado === 'espera') { if (toca(reto.puntos[0])) { reto.estado = 'activo'; reto.i = 1; reto.t = 0; if (reto.puntos.length === 1) { reto.estado = 'hecho'; reto.medalla = medallaPorTiempo(0, reto.limite); } } return reto; }
  reto.t += dt;
  if (reto.t > reto.limite || reto.puntos.every(p => Math.hypot(j.x - p.x, j.z - p.z) > 80)) { reto.estado = 'fallado'; return reto; } // tiempo o abandono (> 80 u)
  if (toca(reto.puntos[reto.i])) reto.i++;
  if (reto.i >= reto.puntos.length) { reto.estado = 'hecho'; reto.medalla = medallaPorTiempo(reto.t, reto.limite); }
  return reto;
}
// Premio la primera vez que se consigue cada medalla. perfil.retos = { 'etapa|tipo': 'oro' }. → { perfil, premio }
export function cobrarReto(perfil, reto) {
  if (reto.estado !== 'hecho' || !reto.medalla) return { perfil, premio: 0 };
  const k = reto.etapa + '|' + reto.tipo, prev = perfil.retos?.[k], a = RANGO[prev] || 0, b = RANGO[reto.medalla];
  if (b <= a) return { perfil, premio: 0 };
  const premio = Object.entries(RANGO).filter(([, v]) => v > a && v <= b).reduce((s, [m]) => s + PREMIO_MEDALLA[m], 0);
  return { perfil: { ...perfil, dolares: perfil.dolares + premio, retos: { ...(perfil.retos || {}), [k]: reto.medalla } }, premio };
}
