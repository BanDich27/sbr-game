// N4b: abrevaderos en el rodeo (premio de ruta). Puro: uno por banda con ≥ 2 huecos, junto al hueco más alejado del centro (|u| mayor),
// en el lado de llegada. Pasar a < 4 u da +25 % de resistencia, una vez por corredor.
export const ABREVADERO = { r: 4, bonus: 0.25 };
export function crearAbrevaderos(track) {
  const out = [], R = track.relieve;
  for (const b of track.bandas || []) {
    if (b.tipo === 'bosque' || b.huecos.length < 2) continue;
    const h = b.huecos.reduce((m, q) => (Math.abs(q.u) > Math.abs(m.u) ? q : m)), esp = (b.fondo || b.ancho || 20) / 2;
    for (const du of [h.ancho / 2 + 6, -(h.ancho / 2 + 6)]) { // junto al hueco, a un lado (no en su paso)
      const x = b.cx + b.dx * (h.u + du) - b.nx * (esp + 8), z = b.cz + b.dz * (h.u + du) - b.nz * (esp + 8);
      if (R?.muro(x, z) || (R && R.altura(x, z) < -0.5)) continue;
      out.push({ x, z, banda: b, hueco: h, usados: new Set() }); break;
    }
  }
  return out;
}
