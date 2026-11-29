// Terreno por zonas (A2): camino (opcional, rápido), agua (ríos) y campo a través. Puro, sin Three.
const CAMPO = { playa: { vel: 0.85, resist: 1.1 }, desierto: { vel: 0.8, resist: 1.3 }, montana: { vel: 0.75, resist: 1.4 }, llanura: { vel: 0.9, resist: 1.0 }, ciudad: { vel: 0.8, resist: 1.0 } };
const CAMINO = { tipo: 'camino', vel: 1, resist: 1 };
const AGUA = { tipo: 'agua', vel: 0.55, resist: 1.6 };
// Ríos: stage.rios = [{ t, largo, ancho }] -> segmento perpendicular al camino en la fracción t, ±largo.
export function construirRios(stage, track) {
  return (stage.rios || []).map(rio => {
    const i = Math.round(rio.t * (track.pts.length - 1)), p = track.pts[i], q = track.pts[Math.min(track.pts.length - 1, i + 1)], o = track.pts[Math.max(0, i - 1)];
    const tx = q.x - o.x, tz = q.z - o.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
    return { ax: p.x - nx * rio.largo, az: p.z - nz * rio.largo, bx: p.x + nx * rio.largo, bz: p.z + nz * rio.largo, ancho: rio.ancho };
  });
}
function distSeg(x, z, s) {
  const dx = s.bx - s.ax, dz = s.bz - s.az, u = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - (s.ax + u * dx), z - (s.az + u * dz));
}
export function terrenoEn(stage, rios, x, z, dist) {
  if (dist <= stage.ancho / 2) return CAMINO;
  for (const s of rios) if (distSeg(x, z, s) <= s.ancho / 2) return AGUA;
  return { tipo: 'campo', ...(stage.terreno.campo || CAMPO[stage.decor] || CAMPO.llanura) };
}
