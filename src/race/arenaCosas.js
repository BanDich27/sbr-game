// Coso de la Arena (puro): columnas que paran los disparos y herraduras de oro que dan Spin y algo de vida. Obligan a moverse en vez de dar vueltas.
export const COLUMNAS = [{ x: 0, z: 0, r: 3.4, centro: true }, ...[[-17, 18], [17, 18], [-17, -18], [17, -18]].map(([x, z]) => ({ x, z, r: 1.7 })), ...[[0, 28], [0, -28]].map(([x, z]) => ({ x, z, r: 1.4 }))];
export const PREMIO = { cada: 6.5, max: 2, r: 2.6, spin: 0.34, vida: 8, dura: 16 };
export class CosasArena {
  constructor(rnd = Math.random) { this.rnd = rnd; this.lista = []; this.t = 3.5; this.cogidas = []; }
  sitio(rs) { for (let i = 0; i < 30; i++) { const a = this.rnd() * 6.283, d = 8 + this.rnd() * 25, x = Math.sin(a) * d, z = Math.cos(a) * d; if (COLUMNAS.every(c => Math.hypot(c.x - x, c.z - z) > c.r + 4) && rs.every(r => Math.hypot(r.x - x, r.z - z) > 9)) return { x, z }; } return null; }
  // → lista de { r, x, z } con quien ha cogido una herradura este fotograma
  update(dt, race, arena) {
    this.cogidas = []; const rs = race.racers.slice(0, 2);
    if ((this.t -= dt) <= 0) { this.t = PREMIO.cada; if (this.lista.length < PREMIO.max) { const s = this.sitio(rs); if (s) this.lista.push({ ...s, t: PREMIO.dura }); } }
    this.lista = this.lista.filter(q => { if ((q.t -= dt) <= 0) return false; for (const r of rs) if (!r.fx?.stun && Math.hypot(r.x - q.x, r.z - q.z) < PREMIO.r) { r.spin = Math.min(1, (r.spin || 0) + PREMIO.spin); if (arena?.vida.has(r)) arena.vida.set(r, Math.min(arena.cfg.vida, arena.vida.get(r) + PREMIO.vida)); this.cogidas.push({ r, x: q.x, z: q.z }); return false; } return true; });
    const S = race.stands; if (S?.proyectiles?.length) S.proyectiles = S.proyectiles.filter(p => { const c = COLUMNAS.find(c => Math.hypot(p.x - c.x, p.z - c.z) < c.r + 0.3); if (!c) return true; S.events.push({ tipo: 'rebote', racer: p.owner, x: p.x, z: p.z }); return false; });
    return this.cogidas;
  }
  reiniciar() { this.lista = []; this.t = 3; }
  // Adónde va el rival: a por la herradura si le pilla cerca; si no, a por su oponente (rodeando las columnas).
  destino(r, o) { let m = null, d = Math.hypot(o.x - r.x, o.z - r.z) * 0.8; if ((r.spin || 0) < 0.99) for (const q of this.lista) { const e = Math.hypot(q.x - r.x, q.z - r.z); if (e < d) { d = e; m = q; } } const p = m || o; return this.rodea(r, p.x, p.z); }
  rodea(r, tx, tz) { const dx = tx - r.x, dz = tz - r.z, l = Math.hypot(dx, dz) || 1; for (const c of COLUMNAS) { const t = ((c.x - r.x) * dx + (c.z - r.z) * dz) / l; if (t < 0 || t > Math.min(l, 16)) continue; const px = r.x + dx / l * t - c.x, pz = r.z + dz / l * t - c.z, s = Math.hypot(px, pz), m = c.r + 2.4; if (s < m) { const nx = s > 0.1 ? px / s : -dz / l, nz = s > 0.1 ? pz / s : dx / l; return [c.x + nx * (m + 1.5), c.z + nz * (m + 1.5)]; } } return [tx, tz]; }
}
