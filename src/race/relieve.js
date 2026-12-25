// M1a: relieve puro del mapa abierto (sin Three en la API; usa Track para el marco del camino). Spec: docs/specs/mapa-abierto.md §1.
// crearRelieve(stage, track) → { altura(x,z), pendiente(x,z,ang), muro(x,z), reg } con rejilla cacheada de CELDA u.
import { construirRios, enPuente, PUENTE_ALTO } from './terrain.js';
import { radioCharca } from './charcas.js';
import { construirBandas, coordBanda, hueco } from './bandas.js';
export const CELDA = 4;
const AMP = { playa: 2, desierto: 6, montana: 22, llanura: 5, pantano: 0.6, invierno: 14, ciudad: 0 };
const hash = (i, j, s) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const suave = t => t * t * (3 - 2 * t);
function ruido(x, z, celda, s) { // ruido de valor 2D bilineal suavizado, 0..1
  const fx = x / celda, fz = z / celda, i = Math.floor(fx), j = Math.floor(fz), u = suave(fx - i), v = suave(fz - j);
  return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v;
}
const LEJOS = { d: 1e6, t: 0 };
export function crearRelieve(stage, track) {
  const L = track.limites, W = Math.ceil((L.xMax - L.xMin) / CELDA) + 1, H = Math.ceil((L.zMax - L.zMin) / CELDA) + 1;
  const alt = new Float32Array(W * H), mur = new Uint8Array(W * H), edif = new Uint8Array(W * H), cfg = stage.relieve || {}, amp = AMP[stage.decor] ?? 3, s = stage.id || 1;
  const pts = track.pts, N = pts.length - 1, ancho = track.ancho, tmp = { x: 0, z: 0 }, tan = { x: 0, z: 0 };
  // Marco del camino: (t, lado, off) → mundo.
  const marco = (t, lado, off) => { const p = track.pointAt(Math.min(1, Math.max(0, t))), q = track.pointAt(Math.min(1, t + 0.002)), l = Math.hypot(q.x - p.x, q.z - p.z) || 1; return { x: p.x - (q.z - p.z) / l * lado * off, z: p.z + (q.x - p.x) / l * lado * off }; };
  const colinas = (cfg.colinas || []).map(c => ({ ...marco(c.t, c.lado, c.off), r: c.r, h: c.h }));
  const acantilados = (cfg.acantilados || []).map(a => ({ a: marco(a.t0, a.lado, a.off), b: marco(a.t1, a.lado, a.off), alto: a.alto }));
  const barrancos = (cfg.barrancos || []).map(b => { const c = marco(b.t, b.lado, b.off), q = marco(Math.min(1, b.t + 0.01), b.lado, b.off), l = Math.hypot(q.x - c.x, q.z - c.z) || 1; return { ...c, dx: (q.x - c.x) / l, dz: (q.z - c.z) / l, largo: b.largo, ancho: b.ancho, hondo: b.hondo }; });
  const rios = stage.rios?.length || stage.puentes?.length || stage.obstaculos?.length || stage.decor === 'pantano' ? (track.rios ||= construirRios(stage, track)) : []; // QA-127: lecho de los ríos a −1.5 u
  const dRio = (x, z, r) => { const dx = r.bx - r.ax, dz = r.bz - r.az, u = Math.max(0, Math.min(1, ((x - r.ax) * dx + (z - r.az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - r.ax - u * dx, z - r.az - u * dz); };
  const bandas = track.bandas ||= construirBandas(stage, track); // N1d
  const emb = stage.embudo || null, p0 = pts[0], pm = track.meta;
  const distSegmento = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2)); return Math.hypot(x - a.x - dx * u, z - a.z - dz * u); };
  // QA-125: índice espacial de los puntos del camino (cubos de 64 u) para `cerca`
  const CB = 64, cub = new Map(); for (let i = 0; i < N; i++) { const k = Math.floor(pts[i].x / CB) + ',' + Math.floor(pts[i].z / CB); (cub.get(k) || cub.set(k, []).get(k)).push(i); }
  const cerca = (x, z) => { let bd = Infinity, bi = 0; const cx = Math.floor(x / CB), cz = Math.floor(z / CB); for (let r = 1; r <= 4 && bd === Infinity; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const l = cub.get((cx + a) + ',' + (cz + c)); if (l) for (const i of l) { const d = Math.hypot(x - pts[i].x, z - pts[i].z); if (d < bd) { bd = d; bi = i; } } } if (bd === Infinity || bd > 3 * CB) { bd = Infinity; for (let i = 0; i < N; i += 12) { // lejos del camino: basta una aproximación (muestreo cada 12 puntos)
       const d = Math.hypot(x - pts[i].x, z - pts[i].z); if (d < bd) { bd = d; bi = i; } } } return { d: bd, t: track.acum[bi] / track.acum[N] }; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = L.xMin + i * CELDA, z = L.zMin + j * CELDA;
    let h = amp * (0.65 * ruido(x, z, 120, s) + 0.35 * ruido(x, z, 40, s + 7) - 0.5) * 2;
    if (stage.decor === 'desierto') h = Math.max(h, Math.round(h / 3) * 3); // mesetas escalonadas
    for (const c of colinas) { const d2 = (x - c.x) ** 2 + (z - c.z) ** 2; if (d2 < 9 * c.r * c.r) h += c.h * Math.exp(-d2 / (c.r * c.r)); }
    let muro = false;
    for (const a of acantilados) { // meseta de `alto` u a un lado del segmento a-b, con escalón de 6 u (pendiente > 1 → muro); se afina a 60-80 u
      const dl = distSegmento(x, z, a.a, a.b); if (dl >= 80) continue;
      const dx = a.b.x - a.a.x, dz = a.b.z - a.a.z, alto = (x - a.a.x) * -dz + (z - a.a.z) * dx > 0 ? 1 : 0, sd = alto ? -dl : dl; // sd < 0: lado alto
      h += a.alto * suave(Math.max(0, Math.min(1, -sd / 3 + 0.5))) * Math.max(0, Math.min(1, (80 - dl) / 20));
    }
    for (const b of barrancos) { const rx = x - b.x, rz = z - b.z, u = rx * b.dx + rz * b.dz, v = Math.abs(-rx * b.dz + rz * b.dx); if (Math.abs(u) < b.largo / 2 && v < b.ancho / 2) h -= b.hondo * (1 - (v / (b.ancho / 2)) ** 2); }
    const { d, t } = track.sinCamino && !(emb && z > (emb.desde - 0.2) * stage.largo) ? LEJOS : cerca(x, z); // sin camino solo hace falta en el embudo de la meta (buscarla en todo el mapa era la mitad de la carga)
    const w = track.sinCamino ? 1 : suave(Math.max(0, Math.min(1, (d - (ancho / 2 + 4)) / 24))); // aplanado junto al camino (N1b: sin camino no hay pasillo llano)
    h *= w;
    for (const b of bandas) if (b.tipo === 'rio') { const av = Math.abs(coordBanda(b, x, z).v), hw = b.ancho / 2; if (av < hw + 28) h *= suave(Math.max(0, Math.min(1, (av - hw - 4) / 24))); } // N2: orillas llanas junto a un río de banda (en montaña/invierno la orilla era un talud = muro y tapaba puentes y vados)
    if (rios.length) { // lecho: hundimiento suave a −1.5 dentro del ancho del río (+4 u de orilla), sin tocar la calzada (d ≤ ancho/2 + 2)
      let k = 0, hielo = false; for (const r of rios) { const q = 1 - suave(Math.max(0, Math.min(1, (dRio(x, z, r) - r.ancho / 2) / 8))); if (q > k) { k = q; hielo = !!r.banda?.helado; } } // sobre el hielo se pisa casi a ras; en el agua se hunde
      if (!track.sinCamino) k *= suave(Math.max(0, Math.min(1, (d - (ancho / 2 + 2)) / 8))); // sin camino no hay calzada que respetar
      if (k > 0) h += ((hielo ? Math.min(h - 0.25, -0.3) : Math.min(-1.5, h - 1.2)) - h) * k;
    }
    for (const b of bandas) if (b.tipo === 'sierra') { // N1e: sierra = muro de `alto` u y `fondo` de ancho cruzando todo el mapa, con pasos (garganta llana y estrecha / puerto ancho en cuesta)
      const { u, v } = coordBanda(b, x, z), av = Math.abs(v), hw = b.fondo / 2; if (av > hw + 1) continue;
      const g = hueco(b, u, 8), cima = b.alto * (0.7 + 0.75 * ruido(u, b.cz, 38, s + 13)) * (0.8 + 0.2 * Math.max(0, 1 - av / hw)); let local = cima, Lr = 6; // MC6: picos de alturas variadas y cresta (no techo plano)
      if (g) { const wg = suave(Math.max(0, Math.min(1, (Math.abs(u - g.u) - g.ancho / 2) / 8))); local = g.alto + (cima - g.alto) * wg; Lr = 6 + (Math.max(6, g.alto / 0.5) - 6) * (1 - wg); }
      const p = av < hw - Lr ? 1 : av < hw ? 1 - suave((av - (hw - Lr)) / Lr) : 0; h += local * p;
      if (av < hw && !(g && Math.abs(u - g.u) <= g.ancho / 2)) muro = true; // toda la sierra es pared salvo el corredor de cada paso (nadie puede subirse a la cima y quedar encerrado)
    }
    for (const b of bandas) if (b.tipo === 'manzanas') { const { u, v } = coordBanda(b, x, z); if (Math.abs(v) < b.fondo / 2 && !hueco(b, u)) { muro = true; edif[j * W + i] = 1; } } // N2: fila de manzanas (muro) con calles
    for (const b of bandas) if (b.tipo === 'barranco') { // N1d: barranco = tajo de `hondo` u; paredes de 2 u (pendiente > 1 ⇒ muro); terreno aplanado a 20 u de los bordes
      const { v } = coordBanda(b, x, z), av = Math.abs(v), hw = b.ancho / 2;
      if (av < hw + 2) muro = true; // el tajo y 2 u de borde son pared (no transitables ni saltables); los puentes lo anulan después
      if (av < hw - 2) h = -b.hondo; else if (av < hw) h = -b.hondo * (1 - (av - (hw - 2)) / 2); else if (av < hw + 20) h *= suave((av - hw) / 20);
    }
    if (rios.charcas?.length) for (const c of rios.charcas) { const d = Math.hypot(x - c.cx, z - c.cz); if (d > c.r * 1.35 + 3) continue; const R = radioCharca(c, Math.atan2(z - c.cz, x - c.cx)); if (d < R + 3) h -= 1.4 * (1 - suave(Math.max(0, Math.min(1, (d - R * 0.55) / (R * 0.45 + 3))))); } // MC10: lecho de las charcas (−1.4 u, bordes suaves)
    if (rios.puentes?.length && enPuente(rios.puentes, x, z, 2.5)) h = PUENTE_ALTO; // QA-134: tablero del puente
    { const d0 = Math.hypot(x - p0.x, z - p0.z), dm = Math.hypot(x - pm.x, z - pm.z); if (d0 < 40 || dm < 50) h = 0; else if (track.sinCamino && (d0 < 80 || dm < 100)) h *= suave(Math.min(1, (d0 - 40) / 40)) * suave(Math.min(1, (dm - 50) / 50)); } // salida y meta a altura 0 (N2: sin camino, con rampa suave: sin escalón alrededor de la meta)
    if (emb && !cfg.manzanas && track.sinCamino) { // N1c: embudo en cuña (las paredes se cierran en diagonal en el 6 % siguiente a `desde`: sin esquina contra la que clavarse)
      const kk = suave(Math.max(0, Math.min(1, (t - emb.desde) / 0.06))), semi = emb.ancho / 2 + (stage.anchoMapa / 2 - emb.ancho / 2) * (1 - kk);
      if (t >= emb.desde - 0.001 && d > semi) { if (stage.decor !== 'ciudad') h += Math.min(30, (d - semi) * 0.8); muro = true; } // N2: en la ciudad la pared del embudo son edificios (manzanas), sin talud
    } else if (emb && !cfg.manzanas && t >= emb.desde && d > emb.ancho / 2) { h += Math.min(30, (d - emb.ancho / 2) * 0.8); muro = true; } // embudo: paredes (en ciudad lo hacen las manzanas)
    alt[j * W + i] = h; mur[j * W + i] = muro ? 1 : 0;
  }
  // M3c: ciudad en cuadrícula (cfg.manzanas = { paso, calle }): calles cada `paso` u (ejes en múltiplos de paso) y manzanas
  // edificadas entre ellas = muro. Una manzana que toque el camino (< ancho/2 + 6), la salida o la meta queda libre (plaza).
  const manzanas = [];
  if (cfg.manzanas) {
    const { paso, calle } = cfg.manzanas, libre = ancho / 2 + 6;
    for (let gz = Math.ceil(L.zMin / paso) * paso; gz + paso <= L.zMax; gz += paso) for (let gx = Math.ceil(L.xMin / paso) * paso; gx + paso <= L.xMax; gx += paso) {
      const m = { x0: gx + calle / 2, z0: gz + calle / 2, x1: gx + paso - calle / 2, z1: gz + paso - calle / 2 };
      let ok = true;
      for (let a = 0; a <= 4 && ok; a++) for (let b = 0; b <= 4 && ok; b++) {
        const x = m.x0 + (m.x1 - m.x0) * a / 4, z = m.z0 + (m.z1 - m.z0) * b / 4, c = cerca(x, z);
        if (c.d < libre || (emb && c.t >= emb.desde - 0.03 && c.d < emb.ancho / 2 + 2) || Math.hypot(x - p0.x, z - p0.z) < 50 || Math.hypot(x - pm.x, z - pm.z) < 60) ok = false;
      }
      if (!ok) continue;
      manzanas.push(m);
      for (let j = Math.max(0, Math.ceil((m.z0 - L.zMin) / CELDA)); j <= Math.min(H - 1, Math.floor((m.z1 - L.zMin) / CELDA) - 1); j++)
        for (let i = Math.max(0, Math.ceil((m.x0 - L.xMin) / CELDA)); i <= Math.min(W - 1, Math.floor((m.x1 - L.xMin) / CELDA) - 1); i++) mur[j * W + i] = 1;
    }
  }
  // N2: rectángulos de edificios de las filas de manzanas (giro 0) y, en la ciudad sin camino, de las paredes del embudo (para buildManzanas)
  for (const b of bandas) if (b.tipo === 'manzanas') {
    const cortes = [L.xMin, ...b.huecos.flatMap(h => [h.u - h.ancho / 2, h.u + h.ancho / 2]).sort((p, q) => p - q), L.xMax];
    for (let k = 0; k < cortes.length; k += 2) { const a = cortes[k], c = cortes[k + 1], n = Math.ceil((c - a) / 80); for (let q = 0; q < n; q++) manzanas.push({ x0: a + (c - a) * q / n, x1: a + (c - a) * (q + 1) / n, z0: b.cz - b.fondo / 2, z1: b.cz + b.fondo / 2 }); }
  }
  if (track.sinCamino && emb && stage.decor === 'ciudad') for (let z = emb.desde * stage.largo; z < L.zMax; z += 30) {
    const kk = suave(Math.max(0, Math.min(1, (z / stage.largo - emb.desde) / 0.06))), semi = emb.ancho / 2 + (stage.anchoMapa / 2 - emb.ancho / 2) * (1 - kk) + 1;
    if (L.xMax - semi > 8) for (const sg of [-1, 1]) manzanas.push({ x0: sg > 0 ? semi : L.xMin, x1: sg > 0 ? L.xMax : -semi, z0: z, z1: Math.min(L.zMax, z + 30) });
  }
  // Acantilados/paredes: celdas con pendiente > 1 (45°) son muro.
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i, g = Math.max(Math.abs(alt[k + 1] - alt[k - 1]), Math.abs(alt[k + W] - alt[k - W])) / (2 * CELDA), g2 = Math.max(Math.abs(alt[k + 1] - alt[k]), Math.abs(alt[k - 1] - alt[k]), Math.abs(alt[k + W] - alt[k]), Math.abs(alt[k - W] - alt[k])) / CELDA; if (g > 1 || g2 > 1.5) mur[k] = 1; } // N1d: también las celdas junto a un escalón brusco (el tajo de 2 u se «colaba» entre dos celdas)
  if (rios.puentes?.length) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (enPuente(rios.puentes, L.xMin + i * CELDA, L.zMin + j * CELDA, 2.5)) mur[j * W + i] = 0; // N1d: el tablero del puente no es muro aunque el borde del tajo lo marque
  const celda = (x, z) => { const fx = (x - L.xMin) / CELDA, fz = (z - L.zMin) / CELDA; return { i: Math.floor(fx), j: Math.floor(fz), u: fx - Math.floor(fx), v: fz - Math.floor(fz) }; };
  const malla = (x, z) => { const c = celda(x, z); if (c.i < 0 || c.j < 0 || c.i >= W - 1 || c.j >= H - 1) return 0; const k = c.j * W + c.i; return (alt[k] * (1 - c.u) + alt[k + 1] * c.u) * (1 - c.v) + (alt[k + W] * (1 - c.u) + alt[k + W + 1] * c.u) * c.v; };
  // Sobre un puente manda el tablero, no la rejilla de 4 u (que en el borde ya bajaba hacia el tajo y parecía que te caías)
  const altura = (x, z) => { const p = rios.puentes?.length ? enPuente(rios.puentes, x, z, 0.4) : null; if (!p) return malla(x, z); const orilla = p.largo / 2 + 0.4 - Math.abs((x - p.x) * p.tx + (z - p.z) * p.tz); if (orilla >= 3) return PUENTE_ALTO; const g = malla(x, z); return g + (PUENTE_ALTO - g) * orilla / 3; };
  const muroEn = (x, z) => { const c = celda(x, z); if (c.i < 0 || c.j < 0 || c.i >= W || c.j >= H) return false; return mur[c.j * W + c.i] === 1; };
  // pendiente en la dirección de marcha `ang` (0 = +Z): Δh/Δd (+ = cuesta arriba).
  const pendiente = (x, z, ang) => { const sx = Math.sin(ang) * 2, sz = Math.cos(ang) * 2; return (altura(x + sx, z + sz) - altura(x - sx, z - sz)) / 4; };
  // Lo que para al caballo: los muros de la rejilla (de 4 u) y, en la ciudad, la fachada exacta de cada edificio (ni te metes en la pared ni chocas con el aire)
  const rejB = new Map(); for (const m of manzanas) for (let a = Math.floor(m.x0 / 40); a <= Math.floor(m.x1 / 40); a++) for (let c = Math.floor(m.z0 / 40); c <= Math.floor(m.z1 / 40); c++) { const k = a + ',' + c; (rejB.get(k) || rejB.set(k, []).get(k)).push(m); }
  const solido = !manzanas.length ? muroEn : (x, z) => { const c = celda(x, z); if (c.i < 0 || c.j < 0 || c.i >= W || c.j >= H) return false; const k = c.j * W + c.i; if (mur[k] === 1 && !edif[k]) return true; const l = rejB.get(Math.floor(x / 40) + ',' + Math.floor(z / 40)); return !!l && l.some(m => x > m.x0 && x < m.x1 && z > m.z0 && z < m.z1); };
  return { altura, pendiente, solido, muro: muroEn, W, H, ancho: W * CELDA, manzanas };
}
