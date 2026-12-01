// V1: grabación circular de los últimos segundos de carrera para la repetición. Lógica pura, arrays fijos (sin crear objetos por frame).
const CAMPOS = 5; // x, z, heading, speed, y
export function crearGrabador(n, hz = 20, seg = 8) {
  const cap = Math.ceil(hz * seg) + 2;
  return { n, hz, cap, buf: Array.from({ length: n }, () => new Float32Array(cap * CAMPOS)), tiempos: new Float32Array(cap), len: 0, cabeza: 0, ultimo: -1e9 };
}
// Guarda una muestra si ha pasado ≥ 1/hz desde la anterior. corredores[i] = { x, z, heading, speed, y }.
export function grabar(g, t, corredores) {
  if (t - g.ultimo < 1 / g.hz - 1e-9) return false;
  const k = g.cabeza; g.tiempos[k] = t; g.ultimo = t;
  for (let i = 0; i < g.n; i++) { const r = corredores[i], o = k * CAMPOS, b = g.buf[i]; b[o] = r.x; b[o + 1] = r.z; b[o + 2] = r.heading; b[o + 3] = r.speed || 0; b[o + 4] = r.y || 0; }
  g.cabeza = (k + 1) % g.cap; g.len = Math.min(g.cap, g.len + 1); return true;
}
const idx = (g, j) => (g.cabeza - g.len + j + g.cap * 2) % g.cap; // j-ésima muestra más antigua → más reciente
export const rango = g => (g.len ? [g.tiempos[idx(g, 0)], g.tiempos[idx(g, g.len - 1)]] : [0, 0]);
const dAng = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// Interpola al tiempo t (se acota al rango grabado). → { x, z, heading, speed, y } (objeto reutilizable opcional)
export function muestra(g, i, t, out = {}) {
  const [t0, t1] = rango(g); if (!g.len) return Object.assign(out, { x: 0, z: 0, heading: 0, speed: 0, y: 0 });
  t = Math.min(t1, Math.max(t0, t));
  let lo = 0, hi = g.len - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (g.tiempos[idx(g, m)] <= t) lo = m; else hi = m; }
  const a = idx(g, lo) * CAMPOS, b = idx(g, Math.min(g.len - 1, lo + 1)) * CAMPOS, ta = g.tiempos[idx(g, lo)], tb = g.tiempos[idx(g, Math.min(g.len - 1, lo + 1))], f = tb > ta ? (t - ta) / (tb - ta) : 0, B = g.buf[i];
  out.x = B[a] + (B[b] - B[a]) * f; out.z = B[a + 1] + (B[b + 1] - B[a + 1]) * f; out.heading = B[a + 2] + dAng(B[a + 2], B[b + 2]) * f; out.speed = B[a + 3] + (B[b + 3] - B[a + 3]) * f; out.y = B[a + 4] + (B[b + 4] - B[a + 4]) * f;
  return out;
}

// DD2: posición interpolada del fantasma: p = [[x, z, rumbo]...] a `hz` muestras por segundo; t en s. Recorta al final. Puro.
export function muestraFantasma(p, t, hz = 5) {
  if (!p?.length) return null; const f = Math.max(0, t * hz), i = Math.floor(f), a = p[Math.min(i, p.length - 1)], b = p[Math.min(i + 1, p.length - 1)], k = f - i;
  return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, rumbo: a[2] };
}
