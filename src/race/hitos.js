// MC8: hitos de orientación (puro, sin Three). Uno por tercio de etapa, del bioma, alto (visible a 300 u) y alineado con una ruta:
// se coloca al otro lado (+v, hacia la meta) de una banda del tercio, junto a la línea de uno de sus huecos, así que al mirar a la
// meta el hito marca por dónde se cruza. Sin banda en el tercio, va cerca del borde. Lo consumen el render (hitosBloque.js) y los
// obstáculos (pieza sólida). Spec docs/specs/mapas-coherentes.md §Orientación.
import { terrenoEn } from './terrain.js';
import { asentamientos } from './asentamientos.js';
export const TIPOS_HITO = {
  playa: ['faro', 'torreVigia', 'molino'], desierto: ['torreAgua', 'aguja', 'bombaViento'], montana: ['pinoGigante', 'torreVigia', 'campanario'],
  llanura: ['molino', 'torreAgua', 'arbolGigante'], pantano: ['arbolGigante', 'torreAgua', 'campanario'], invierno: ['faro', 'campanario', 'pinoGigante'],
  ciudad: ['torreAgua', 'campanario', 'gasometro'],
};
export const RADIO_HITO = 6; // huella de los hitos (escala 1.35 en el render)
// Lo que ocupa de verdad cada hito (el render lo dibuja a escala 1,35 y girado 180°): círculos [dx, dz, r].
const HUELLA = { gasometro: [[0, 0, 14.2]], faro: [[0, 0, 6.6]], campanario: [[0, 10, 5.4], [0, 4, 5.4], [0, -5.4, 3.6]], bombaViento: [[0, 0, 3.6], [-6.8, -2.7, 5]], torreAgua: [[0, 0, 5]], torreVigia: [[0, 0, 4.6]], pinoGigante: [[0, 0, 2.8]], arbolGigante: [[0, 0, 4.4]] };
export const solidosHito = h => (HUELLA[h.tipo] || [[0, 0, h.r]]).map(([x, z, r]) => ({ x: h.x + x, z: h.z + z, r }));
export function hitos(stage, track) {
  const R = track.relieve, out = []; if (!R || !stage.sinCamino) return out;
  const largo = stage.largo, tipos = TIPOS_HITO[stage.decor] || TIPOS_HITO.llanura, p0 = track.pts[0], pm = track.meta;
  track.asentamientos ||= asentamientos(stage, track);
  const bandas = (track.bandas || []).filter(b => b.tipo !== 'bosque' && b.huecos.length);
  // Rutas rectas que sigue la IA (campo de flujo): salida → huecos de la 1.ª banda → … → huecos de la última → meta. El hito no se pone encima.
  const orden = [...bandas].sort((a, b) => a.cz - b.cz), bocas = (b, sg) => b.huecos.map(h => { const e = (b.fondo || b.ancho || 20) / 2 + 6; return { x: b.cx + b.dx * h.u + sg * b.nx * e, z: b.cz + b.dz * h.u + sg * b.nz * e }; });
  const rutas = []; let prev = [p0];
  for (const b of orden) { for (const a of prev) for (const c of bocas(b, -1)) rutas.push([a, c]); prev = bocas(b, 1); }
  for (const a of prev) rutas.push([a, pm]);
  const dSeg = (x, z, [a, b]) => { const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2)); return Math.hypot(x - a.x - dx * u, z - a.z - dz * u); };
  const libre = (x, z) => {
    if (rutas.some(r => dSeg(x, z, r) < 40)) return false;
    if (Math.abs(x) > stage.anchoMapa / 2 - 12 || Math.hypot(x - p0.x, z - p0.z) < 80 || Math.hypot(x - pm.x, z - pm.z) < 90) return false;
    for (const [dx, dz] of [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]]) if (R.muro(x + dx, z + dz) || terrenoEn(stage, track.rios || [], x + dx, z + dz, 999).tipo === 'agua') return false;
    if ((track.asentamientos || []).some(a => Math.hypot(a.x - x, a.z - z) < 30)) return false;
    if (bandas.some(b => { const rx = x - b.cx, rz = z - b.cz, v = Math.abs(rx * b.nx + rz * b.nz); return v < (b.fondo || b.ancho || 20) / 2 + 14; })) return false;
    return !out.some(h => Math.hypot(h.x - x, h.z - z) < 150);
  };
  for (let k = 0; k < 3; k++) {
    const z0 = largo * k / 3, z1 = largo * (k + 1) / 3, tipo = tipos[k];
    const cand = [];
    for (const b of bandas.filter(b => b.cz >= z0 && b.cz < z1)) {
      const esp = (b.fondo || b.ancho || 20) / 2, hs = [...b.huecos].sort((a, c) => Math.abs(a.u) - Math.abs(c.u)); // primero el hueco más central (ruta principal)
      for (const h of hs) for (const dv of [75, 95, 55]) for (const du of [h.ancho / 2 + 34, -(h.ancho / 2 + 34), h.ancho / 2 + 50, -(h.ancho / 2 + 50), h.ancho / 2 + 70, -(h.ancho / 2 + 70)]) // a un lado de la línea del hueco: se ve al mirar a la meta sin cerrar la salida del paso
        cand.push({ x: b.cx + b.dx * (h.u + du) + b.nx * (esp + dv), z: b.cz + b.dz * (h.u + du) + b.nz * (esp + dv), banda: b, hueco: h });
    }
    const zc = (z0 + z1) / 2, s = k % 2 ? 1 : -1; // sin banda: cerca del borde, alternando lado
    for (const dz of [0, 40, -40, 80, -80]) for (const ex of [70, 100, 130]) cand.push({ x: s * (stage.anchoMapa / 2 - ex), z: zc + dz, banda: null, hueco: null });
    const c = cand.find(q => libre(q.x, q.z));
    if (c) out.push({ tipo, x: c.x, z: c.z, r: RADIO_HITO, banda: c.banda, hueco: c.hueco, tercio: k });
  }
  return out;
}
