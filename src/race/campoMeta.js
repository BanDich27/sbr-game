// M1c: campo de distancias a meta para el mapa abierto (Dijkstra sobre rejilla de CELDA_C u). Spec: docs/specs/mapa-abierto.md §3.
// crearCampoMeta(stage, track, relieve) → { restante(x, z), salida, W, H }.  restante = distancia efectiva (ponderada por el terreno) hasta la meta.
import { terrenoEn, construirRios } from './terrain.js';
export const CELDA_C = 8, LEJOS = 1e5;
class Monton { // montículo binario mínimo de [coste, índice]
  constructor() { this.a = []; }
  push(c, i) { const a = this.a; a.push([c, i]); let k = a.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (a[p][0] <= a[k][0]) break; [a[p], a[k]] = [a[k], a[p]]; k = p; } }
  pop() { const a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; let k = 0; for (;;) { let l = 2 * k + 1, r = l + 1, m = k; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === k) break; [a[m], a[k]] = [a[k], a[m]]; k = m; } } return top; }
  get n() { return this.a.length; }
}
export function crearCampoMeta(stage, track, relieve) {
  const L = track.limites, W = Math.ceil((L.xMax - L.xMin) / CELDA_C) + 1, H = Math.ceil((L.zMax - L.zMin) / CELDA_C) + 1;
  track.rios ||= construirRios(stage, track);
  const vel = new Float32Array(W * H), camino = new Uint8Array(W * H), pts = track.pts, mitad = track.ancho / 2 + 1;
  if (!track.sinCamino) for (let i = 0; i < pts.length; i++) { // cinta del camino (N1b: sin camino no se marca): celdas a menos de ancho/2 de algún punto
    const r = Math.ceil(mitad / CELDA_C) + 1, ci = Math.round((pts[i].x - L.xMin) / CELDA_C), cj = Math.round((pts[i].z - L.zMin) / CELDA_C);
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const ii = ci + di, jj = cj + dj; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; if (Math.hypot(L.xMin + ii * CELDA_C - pts[i].x, L.zMin + jj * CELDA_C - pts[i].z) <= mitad) camino[jj * W + ii] = 1; }
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = L.xMin + i * CELDA_C, z = L.zMin + j * CELDA_C, k = j * W + i;
    if (relieve?.muro(x, z)) { vel[k] = 0; continue; }
    const t = terrenoEn(stage, track.rios, x, z, camino[k] ? 0 : 999);
    vel[k] = t.tipo === 'camino' ? 1 : Math.max(0.05, t.vel);
  }
  const dist = new Float64Array(W * H).fill(Infinity), mt = new Monton(), m = track.meta, rm = (track.radioMeta || 30);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = L.xMin + i * CELDA_C, z = L.zMin + j * CELDA_C; if (Math.hypot(x - m.x, z - m.z) <= rm && vel[j * W + i] > 0) { dist[j * W + i] = Math.max(0, Math.hypot(x - m.x, z - m.z) - 0); mt.push(dist[j * W + i], j * W + i); } }
  const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  while (mt.n) {
    const [c, k] = mt.pop(); if (c > dist[k]) continue; const i = k % W, j = (k / W) | 0, hx = L.xMin + i * CELDA_C, hz = L.zMin + j * CELDA_C;
    for (const [di, dj, d] of D) {
      const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const k2 = jj * W + ii; if (vel[k2] <= 0) continue;
      let f = 1 / vel[k2];
      if (relieve) { const p = (relieve.altura(L.xMin + ii * CELDA_C, L.zMin + jj * CELDA_C) - relieve.altura(hx, hz)) / (d * CELDA_C); /* p>0: el vecino está más alto: cuesta arriba al ir hacia atrás = cuesta abajo al ir a meta */ const subida = -p; f /= subida > 0 ? Math.max(0.55, 1 - 0.9 * subida) : Math.min(1.12, 1 - 0.4 * subida); }
      const c2 = c + d * CELDA_C * f; if (c2 < dist[k2]) { dist[k2] = c2; mt.push(c2, k2); }
    }
  }
  // M3: bolsas sin salida (celdas transitables rodeadas de muro en la rejilla de 8 u, frecuentes en montaña): en vez de ∞
  // (t = 0 y la IA sin gradiente) reciben la distancia de la celda alcanzable más cercana + el trayecto ×2 cruzando lo que haga falta.
  { const tmp = Float64Array.from(dist), mh = new Monton(); let hay = false;
    for (let k = 0; k < W * H; k++) { if (Number.isFinite(dist[k])) mh.push(dist[k], k); else if (vel[k] > 0) hay = true; }
    if (hay) { while (mh.n) { const [c, k] = mh.pop(); if (c > tmp[k]) continue; const i = k % W, j = (k / W) | 0;
        for (const [di, dj, d] of D) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const k2 = jj * W + ii; if (Number.isFinite(dist[k2])) continue; const c2 = c + d * CELDA_C * 2; if (c2 < tmp[k2]) { tmp[k2] = c2; mh.push(c2, k2); } } }
      for (let k = 0; k < W * H; k++) if (vel[k] > 0 && !Number.isFinite(dist[k])) dist[k] = tmp[k]; } }
  const restante = (x, z) => {
    const fx = (x - L.xMin) / CELDA_C, fz = (z - L.zMin) / CELDA_C, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return LEJOS;
    const u = fx - i, v = fz - j, k = j * W + i, g = q => (Number.isFinite(q) ? q : LEJOS);
    // N1d: los nodos de muro (∞) no contaminan la interpolación (un puente más estrecho que la rejilla seguía dando «infinito»): se promedian solo los nodos válidos
    const n0 = dist[k], n1 = dist[k + 1], n2 = dist[k + W], n3 = dist[k + W + 1], w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v; let sw = 0, sd = 0;
    if (Number.isFinite(n0) && n0 < 5e4) { sw += w0; sd += w0 * n0; } if (Number.isFinite(n1) && n1 < 5e4) { sw += w1; sd += w1 * n1; } if (Number.isFinite(n2) && n2 < 5e4) { sw += w2; sd += w2 * n2; } if (Number.isFinite(n3) && n3 < 5e4) { sw += w3; sd += w3 * n3; }
    return sw > 1e-9 ? sd / sw + 30 * (1 - sw) : LEJOS; // la fracción de peso en nodos de muro añade un recargo (repele de las paredes sin volver «infinitos» los puentes estrechos)
  };
  const p0 = pts[0];
  return { restante, salida: restante(p0.x, p0.z), W, H, dist, vel };
}

// M1e: meta de lado a lado. Cruzar el plano de meta ((p − meta)·tangente ≥ 0) dentro del ancho del embudo.
export function cruzaMeta(track, x, z) {
  const P = track.pts, N = P.length - 1, m = track.meta, tx = P[N].x - P[N - 3].x, tz = P[N].z - P[N - 3].z, l = Math.hypot(tx, tz) || 1; // tangente final (últimos puntos)
  const dx = x - m.x, dz = z - m.z, along = (dx * tx + dz * tz) / l, lado = Math.abs(-dx * tz + dz * tx) / l, ancho = track.stage.embudo?.ancho ?? (track.sinCamino ? track.stage.anchoMapa : track.ancho);
  return along >= 0 && lado <= ancho / 2 + 2;
}
