// N1d: bandas de obstáculos de las etapas sin camino (puro, sin Three). Spec docs/specs/sin-camino.md §1-§2.
// Banda = recta que pasa por (0, t·largo) con ángulo `giro` respecto al eje X. u = a lo largo de la banda, v = distancia con signo (normal).
export function construirBandas(stage, track) {
  const L = stage.largo || track.length, out = [];
  for (const o of stage.obstaculos || []) {
    const g = o.giro || 0, dx = Math.cos(g), dz = Math.sin(g), nx = -dz, nz = dx, cz = (o.t ?? 0) * L;
    if (o.tipo === 'bosque') { out.push({ tipo: 'bosque', t: o.t, cx: o.x || 0, cz, r: o.r, dx: 1, dz: 0, nx: 0, nz: 1, huecos: [] }); continue; }
    const huecos = [...(o.puentes || []).map(h => ({ tipo: 'puente', u: h.x, ancho: h.ancho })), ...(o.vados || []).map(h => ({ tipo: 'vado', u: h.x, ancho: h.ancho })), ...(o.pasos || []).map(h => ({ tipo: 'paso', u: h.x, ancho: h.ancho, alto: h.alto || 0 })), ...(o.calles || []).map(h => ({ tipo: 'calle', u: h.x, ancho: h.ancho }))]; // N2: manzanas = fila de edificios de lado a lado con calles
    out.push({ tipo: o.tipo, t: o.t, cx: 0, cz, dx, dz, nx, nz, ancho: o.ancho, hondo: o.hondo, fondo: o.fondo, alto: o.alto, huecos, helado: !!o.helado, barro: !!o.barro, grietas: (o.grietas || []).map(h => ({ u: h.x, ancho: h.ancho })) }); // N3d: río helado (hielo + grietas de agua) / orillas de barro
  }
  return out;
}
export const coordBanda = (b, x, z) => { const rx = x - b.cx, rz = z - b.cz; return { u: rx * b.dx + rz * b.dz, v: rx * b.nx + rz * b.nz }; };
// Hueco de la banda (puente/vado/paso) que contiene la posición u (con margen), o null.
export const hueco = (b, u, margen = 0) => b.huecos.find(h => Math.abs(u - h.u) <= h.ancho / 2 + margen) || null;
// Puentes de barranco y río en el mismo formato que construirPuentes: rectángulo {x, z, tx, tz, largo, ancho}; eje largo = normal de la banda.
export function puentesDeBandas(bandas) {
  const out = [];
  for (const b of bandas) if (b.tipo === 'barranco' || b.tipo === 'rio') for (const h of b.huecos) if (h.tipo === 'puente') out.push({ x: b.cx + b.dx * h.u, z: b.cz + b.dz * h.u, tx: b.nx, tz: b.nz, largo: (b.ancho || 20) + 10, ancho: h.ancho, hondo: b.tipo === 'barranco' ? b.hondo : 1.5 }); // N1o: hondo = hasta dónde bajan los pilares
  return out;
}
