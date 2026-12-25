// BORDES: chocar con algo frena y te desliza, pero ni lo atraviesas ni te caes. Puro, sin Three.
//   · barandillas de los puentes: sólidas por dentro y por fuera, con la boca en embudo (si entras algo torcido te endereza)
//   · muros del relieve (sierras, tajos, edificios, paredes de la meta): se resbala a lo largo en vez de quedarse pegado
const ANCHO_CABALLO = 0.9, BOCA = 3.2;
const norma = a => Math.atan2(Math.sin(a), Math.cos(a));

// Contacto: el primer toque frena según lo de frente que vayas (rozar casi nada, de cara la mitad); seguir rozando frena poco a poco.
// (tx, tz) = hacia dónde se sigue; el caballo se endereza solo hacia ahí para no quedarse empujando la pared.
export function rozar(r, seno, tx, tz, dt) {
  const s = Math.min(1, Math.max(0, seno));
  if (!(r.tBorde > 0)) { const golpe = (0.04 + 0.46 * s) * (r.rasgo === 'magent' ? 0.4 : 1); r.speed *= 1 - golpe; if (s > 0.2) (r.flujo ||= []).push({ que: 'roza', fuerte: s > 0.55, k: s }); }
  else r.speed *= Math.max(0, 1 - (0.25 + 1.1 * s) * dt);
  r.tBorde = 0.3; const rumbo = Math.atan2(tx, tz), d = norma(rumbo - r.heading), g = (1.6 + 3.4 * s) * dt;
  if (Math.abs(d) < 2.4) { r.heading += Math.max(-g, Math.min(g, d)); r.dirMov += Math.max(-3 * g, Math.min(3 * g, norma(rumbo - r.dirMov))); }
  if (r.der && s > 0.35) r.der = null; // un golpe serio corta el derrape
}
// Hacia dónde está lo libre desde (x, z): suma de direcciones no tapadas. null = encerrado.
export function salidaMuro(R, x, z) { let nx = 0, nz = 0; for (const d of [2.5, 5, 8]) { for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, sx = Math.sin(a), sz = Math.cos(a); if (R.solido(x + sx * d, z + sz * d)) { nx -= sx; nz -= sz; } else { nx += sx; nz += sz; } } const l = Math.hypot(nx, nz); if (l > 0.8) return [nx / l, nz / l]; } return null; }

export function pasoBordes(r, track, ox, oz, dt) {
  if (r.tBorde > 0) r.tBorde -= dt;
  const R = track.relieve; if (!R || r._vuelo) return;
  // 1) Barandillas
  for (const b of track.rios?.puentes || []) {
    const dx = r.x - b.x, dz = r.z - b.z; if (Math.abs(dx) + Math.abs(dz) > b.largo + b.ancho) continue; const a = dx * b.tx + dz * b.tz; if (Math.abs(a) > b.largo / 2 + BOCA) continue;
    const s = -dx * b.tz + dz * b.tx, s0 = -(ox - b.x) * b.tz + (oz - b.z) * b.tx, a0 = (ox - b.x) * b.tx + (oz - b.z) * b.tz, w = b.ancho / 2, sg = Math.sign(s0) || 1, enBoca = Math.abs(a0) > b.largo / 2; let lim = null;
    if (enBoca) { // entrando: si la mitad del caballo cabe, se le mete dentro; si no, resbala por fuera
      const extra = Math.min(BOCA, Math.abs(a) - b.largo / 2); if (Math.abs(s) > w - ANCHO_CABALLO + Math.max(0, extra) && Math.abs(s) < w + ANCHO_CABALLO) lim = Math.abs(s) < w + 0.5 ? w - ANCHO_CABALLO + Math.max(0, extra) : w + ANCHO_CABALLO; }
    else if (Math.abs(s0) <= w) { if (Math.abs(s) > w - ANCHO_CABALLO) lim = w - ANCHO_CABALLO; }
    else if (Math.abs(s) < w + ANCHO_CABALLO || Math.sign(s) !== sg) lim = w + ANCHO_CABALLO;
    if (lim === null) continue; const s1 = (enBoca ? Math.sign(s) || 1 : sg) * lim, c = s1 - s; r.x += -b.tz * c; r.z += b.tx * c;
    const mv = Math.hypot(r.x - ox, r.z - oz) || 1, dir = Math.sign((r.x - ox) * b.tx + (r.z - oz) * b.tz) || Math.sign(Math.sin(r.heading) * b.tx + Math.cos(r.heading) * b.tz) || 1, sen = Math.abs(-Math.sin(r.dirMov) * b.tz + Math.cos(r.dirMov) * b.tx); void mv;
    rozar(r, sen, b.tx * dir, b.tz * dir, dt); break;
  }
  // 2) Muros
  if (!R.solido(r.x, r.z)) return; const n = salidaMuro(R, r.x, r.z);
  if (R.solido(ox, oz)) { if (n) { r.x += n[0] * 8 * dt; r.z += n[1] * 8 * dt; } return; } // ya estaba dentro (empujón): sale despacio
  const dx = r.x - ox, dz = r.z - oz, l = Math.hypot(dx, dz) || 1e-6; if (!n) { r.x = ox; r.z = oz; r.speed *= 0.5; return; }
  const dn = Math.min(0, dx * n[0] + dz * n[1]); let x = ox + dx - n[0] * dn + n[0] * 0.03, z = oz + dz - n[1] * dn + n[1] * 0.03;
  if (R.solido(x, z)) { if (!R.solido(r.x, oz)) { x = r.x; z = oz; } else if (!R.solido(ox, r.z)) { x = ox; z = r.z; } else { x = ox + n[0] * 0.05; z = oz + n[1] * 0.05; if (R.solido(x, z)) { x = ox; z = oz; } } }
  let tx = -n[1], tz = n[0]; if (tx * dx + tz * dz < 0 || (Math.abs(tx * dx + tz * dz) < 0.05 * l && track.meta && tx * (track.meta.x - r.x) + tz * (track.meta.z - r.z) < 0)) { tx = -tx; tz = -tz; } // de cara a la pared: hacia el lado de la meta
  r.x = x; r.z = z; rozar(r, -dn / l, tx + n[0] * 0.25, tz + n[1] * 0.25, dt);
}

// Rampas: se suben por delante; por los costados y por detrás son un mueble (no se atraviesan).
function caja(r, cx, cz, h, hw, hl, ox, oz, dt) {
  const s = Math.sin(h), c = Math.cos(h), lz = (r.x - cx) * s + (r.z - cz) * c, lx = (r.x - cx) * c - (r.z - cz) * s; if (Math.abs(lx) >= hw || Math.abs(lz) >= hl) return false;
  const z0 = (ox - cx) * s + (oz - cz) * c, x0 = (ox - cx) * c - (oz - cz) * s; if (Math.abs(x0) < hw && Math.abs(z0) < hl || z0 <= -hl && Math.abs(x0) < hw) return false; // ya estaba encima o entra por delante
  const lado = Math.abs(x0) >= hw, sg = Math.sign(lado ? x0 : z0) || 1, nx = lado ? sg * (hw + 0.02) : lx, nz = lado ? lz : sg * (hl + 0.02); r.x = cx + nz * s + nx * c; r.z = cz + nz * c - nx * s;
  const mx = Math.sin(r.dirMov), mz = Math.cos(r.dirMov), al = mx * s + mz * c, tr = mx * c - mz * s; if (lado) { const d = Math.sign(al) || 1; rozar(r, Math.abs(tr), s * d, c * d, dt); } else { const d = Math.sign(tr) || 1; rozar(r, Math.abs(al), c * d, -s * d, dt); } return true;
}
export function pasoRampas(r, race, ox, oz, dt) {
  if (r.y > 0.3 || r._vuelo || r.rampa) return;
  for (const q of race.rampas || []) if (Math.abs(q.x - r.x) + Math.abs(q.z - r.z) < 14 && caja(r, q.x, q.z, q.heading, 2.9, 3.6, ox, oz, dt)) return;
  for (const b of race.track.bandas || []) if (b.saltos?.length && b.tipo === 'barranco') for (const s of b.saltos) for (const l of [-1, 1]) { const v = l * (b.ancho / 2 + 8), cx = b.cx + b.dx * s.u + b.nx * v, cz = b.cz + b.dz * s.u + b.nz * v; if (Math.abs(cx - r.x) + Math.abs(cz - r.z) < 26 && caja(r, cx, cz, Math.atan2(-l * b.nx, -l * b.nz), 5.9, 7, ox, oz, dt)) return; }
}
