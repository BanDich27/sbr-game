// MUNDO: la vida a los lados de las rutas. Puro, sin Three. Coloca escenas pequeñas (campamentos, puestos, barcas, corrales…), detalles
// sueltos y público, mirando a la ruta y siempre fuera de ella. Lo que levanta más que una hierba es sólido.
// Lo dibuja render/mundoBloque.js; cada clave de ESCENAS/SUELTOS tiene allí su modelo.
import { terrenoEn } from './terrain.js';
import { enRuta } from './piezas.js';
import { construirBandas } from './bandas.js';
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Escena: r = lo que ocupa (hueco que se le reserva), s = círculos sólidos [dx, dz, r] y g = gente [dx, dz]. +z local mira a la ruta.
export const ESCENAS = {
  playa: { sombrillas: { r: 6, s: [[-2.6, 0, 1.5], [2.8, -0.6, 1.5]], g: [[-1, 2.4], [1.2, 2.2], [3.4, 2]] }, barca: { r: 6, s: [[-1.6, 0, 1.7], [1.6, 0, 1.7]], g: [[3.8, 1.4]] }, chiringuito: { r: 6.5, s: [[-1.6, -0.6, 2], [1.6, -0.6, 2]], g: [[-2.2, 2.4], [0, 2.6], [2, 2.5]] }, socorrista: { r: 5, s: [[0, 0, 1.9]], g: [[-2.6, 1.8], [2.6, 1.8]] }, ancla: { r: 5.5, s: [[0, 0, 1.8], [2.4, -0.8, 1]], g: [] } },
  desierto: { campamento: { r: 7, s: [[-2, -1, 2.2], [2.6, -0.4, 1.4]], g: [[0.4, 2.4], [2.6, 2.2], [-3.4, 2.4]] }, carreta: { r: 6.5, s: [[-1.6, 0, 1.9], [1.6, 0, 1.9]], g: [[3.8, 1.6], [-3.6, 1.8]] }, esqueleto: { r: 7.5, s: [[-3.4, 0, 1.8], [0, 0, 1.7], [3.4, 0, 1.5]], g: [] }, petroleo: { r: 6.5, s: [[0, 0, 2.7]], g: [[-3.6, 2], [3.6, 2]] }, vaquero: { r: 5.5, s: [[-1.4, 0, 1.3], [1.8, 0, 1.2]], g: [[0, 2], [2.2, 2.2], [-2.2, 2]] } },
  montana: { tienda: { r: 6.5, s: [[-1.8, -0.6, 2.2], [2.6, 0, 1.2]], g: [[0.6, 2.2], [2.4, 2.4]] }, lena: { r: 6, s: [[-1.6, 0, 1.6], [1.6, 0, 1.6]], g: [[3.6, 1.2]] }, cabana: { r: 7.5, s: [[-1.4, -0.6, 2.9], [1.8, -0.6, 2.9]], g: [[-1.4, 3], [1.4, 3]] }, mirador: { r: 6, s: [[0, 0, 2.4]], g: [[-3, 2.2], [3, 2.2]] }, setas: { r: 5, s: [[0, 0, 1.4], [2.2, 0.6, 0.9]], g: [] } },
  llanura: { heno: { r: 6, s: [[-1.7, 0, 1.7], [1.7, 0, 1.7]], g: [[0, 2.4], [2.2, 2.3]] }, corral: { r: 7.5, s: [[-2.4, -0.6, 2.2], [2.4, -0.6, 2.2]], g: [[-3, 2.6], [0, 2.7], [3, 2.6]] }, espantapajaros: { r: 5.5, s: [[0, 0, 0.6], [2.6, -1, 1.1]], g: [] }, carro: { r: 6, s: [[-1.2, 0, 1.6], [1.6, 0, 1.6]], g: [[-3.2, 1.6], [3.8, 1.4]] }, merienda: { r: 6, s: [[-2.4, -1, 1.2]], g: [[0, 0.8], [1.6, 0.2], [2.8, 1.4], [-1, 2]] } },
  pantano: { palafito: { r: 7, s: [[-1.2, -0.6, 2.6], [1.6, -0.6, 2.6]], g: [[-2, 2.8], [1, 2.9]] }, canoa: { r: 6, s: [[-1.6, 0, 1.2], [1.6, 0, 1.2]], g: [[3.6, 1]] }, faroles: { r: 5.5, s: [[-2.6, 0, 0.5], [0, 0, 0.5], [2.6, 0, 0.5]], g: [[-1.2, 1.4], [1.4, 1.5]] }, setas: { r: 5.5, s: [[0, 0, 1.4], [2.4, 0.4, 1], [-2, 0.8, 0.8]], g: [] }, caiman: { r: 6, s: [[-1.4, 0, 1.1], [1.4, 0, 1.1]], g: [] } },
  invierno: { muneco: { r: 5.5, s: [[0, 0, 1.3], [2.4, -0.4, 0.7]], g: [[-2.2, 1.6], [2.4, 1.8]] }, iglu: { r: 7, s: [[0, -0.4, 3]], g: [[-3.2, 2.4], [3.2, 2.4]] }, trineo: { r: 6, s: [[-1.4, 0, 1.4], [1.4, 0, 1.4]], g: [[3.4, 1.4]] }, abeto: { r: 6, s: [[0, 0, 1.7]], g: [[-2.6, 2.2], [0, 2.8], [2.6, 2.2]] }, hoguera: { r: 5.5, s: [[0, 0, 1.2], [-2.6, -0.8, 0.8]], g: [[-1.6, 1.8], [1.6, 1.8], [2.6, 0]] } },
  ciudad: { mercado: { r: 7, s: [[-2.2, 0, 1.8], [1.6, 0, 1.9]], g: [[-2.4, 2.3], [0.4, 2.5], [2.6, 2.4]] }, kiosco: { r: 5.5, s: [[0, 0, 2]], g: [[-2.6, 1.6], [2.4, 1.8]] }, banda: { r: 6.5, s: [[0, -0.6, 2.8]], g: [[-2.6, 2.8], [0, 3], [2.6, 2.8]] }, coche: { r: 6.5, s: [[-1.6, 0, 1.7], [1.6, 0, 1.7]], g: [[-3.8, 1.2]] }, obra: { r: 5.5, s: [[-1.4, 0, 1.4], [1.6, 0, 1.2]], g: [[3.4, 1.2]] } },
};
// Sueltos: r = radio sólido (0 = se pisa), n = peso, e = [escala mín, máx]
export const SUELTOS = {
  playa: { caja: { r: 0.8, n: 2, e: [0.8, 1.2] }, estrella: { r: 0, n: 2, e: [0.8, 1.4] }, bandera: { r: 0.25, n: 3, e: [0.9, 1.2] }, duna: { r: 0, n: 4, e: [0.8, 1.6] }, palmerita: { r: 0.5, n: 4, e: [0.7, 1.2] } },
  desierto: { barril: { r: 0.6, n: 2, e: [0.9, 1.1] }, agave: { r: 0, n: 4, e: [0.8, 1.5] }, nopal: { r: 0.8, n: 4, e: [0.8, 1.4] }, bandera: { r: 0.25, n: 3, e: [0.9, 1.2] }, craneo: { r: 0.7, n: 1, e: [1, 1.3] }, tocon: { r: 0.6, n: 2, e: [0.8, 1.2] } },
  montana: { arbusto: { r: 0, n: 4, e: [0.8, 1.5] }, tocon: { r: 0.6, n: 2, e: [0.8, 1.2] }, bandera: { r: 0.25, n: 3, e: [0.9, 1.2] }, penasco: { r: 1, n: 3, e: [0.7, 1.4] }, pinito: { r: 0.6, n: 5, e: [0.6, 1.2] } },
  llanura: { arbusto: { r: 0, n: 3, e: [0.8, 1.4] }, bala: { r: 0.9, n: 3, e: [0.9, 1.2] }, bandera: { r: 0.25, n: 3, e: [0.9, 1.2] }, cerca: { r: 1.2, n: 4, e: [1, 1] }, manzano: { r: 0.6, n: 3, e: [0.8, 1.2] } },
  pantano: { arbusto: { r: 0, n: 3, e: [0.9, 1.6] }, setita: { r: 0, n: 3, e: [0.8, 1.6] }, farol: { r: 0.25, n: 3, e: [0.9, 1.1] }, tocon: { r: 0.6, n: 3, e: [0.9, 1.4] }, sauce: { r: 0.7, n: 3, e: [0.8, 1.2] } },
  invierno: { pinito: { r: 0.6, n: 5, e: [0.6, 1.2] }, monton: { r: 0, n: 4, e: [0.8, 1.7] }, bandera: { r: 0.25, n: 3, e: [0.9, 1.2] }, carambano: { r: 0.8, n: 3, e: [0.7, 1.3] }, tocon: { r: 0.6, n: 2, e: [0.8, 1.2] } },
  ciudad: { farola: { r: 0.3, n: 5, e: [1, 1] }, caja: { r: 0.8, n: 2, e: [0.8, 1.2] }, barril: { r: 0.6, n: 2, e: [0.9, 1.1] }, bandera: { r: 0.25, n: 3, e: [1, 1.2] }, arbolito: { r: 0.5, n: 3, e: [0.8, 1.1] } },
};
// Animales que levantan el vuelo o salen corriendo cuando te acercas (solo dibujo).
const FAUNA = { playa: 'gaviota', desierto: 'cuervo', montana: 'conejo', llanura: 'conejo', pantano: 'garza', invierno: 'conejo', ciudad: 'paloma' };

export function generarMundo(stage, track, ocupados = []) {
  const M = { escenas: [], sueltos: [], gente: [], fauna: [], via: null, solidos: [] }; const R = track.relieve, P = track.piezas; if (!R || !P?.rutas.length || stage.arena) return M;
  const rnd = mulberry32(stage.id * 4391 + 5), W = stage.anchoMapa / 2 - 9, L = stage.largo, rej = new Map(), CEL = 24, kk = (x, z) => Math.floor(x / CEL) + ',' + Math.floor(z / CEL), apunta = (x, z, r) => { const k = kk(x, z); (rej.get(k) || rej.set(k, []).get(k)).push({ x, z, r }); };
  for (const o of ocupados) apunta(o.x, o.z, o.r); for (const l of P.lanzadores) apunta(l.x, l.z, 6); for (const a of P.arcos) apunta(a.x, a.z, 8); for (const t of P.tuneles) for (const q of t.pts) apunta(q.x, q.z, 12);
  const choca = (x, z, r) => { const i0 = Math.floor(x / CEL), j0 = Math.floor(z / CEL); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of rej.get((i0 + i) + ',' + (j0 + j)) || []) if (Math.hypot(q.x - x, q.z - z) < q.r + r) return true; return false; };
  const agua = (x, z) => terrenoEn(stage, track.rios || [], x, z, 999).tipo === 'agua', bandas = track.bandas ||= construirBandas(stage, track);
  const cruce = (x, z, r) => bandas.some(b => { if (b.tipo === 'bosque') return false; const rx = x - b.cx, rz = z - b.cz, v = Math.abs(rx * b.nx + rz * b.nz), u = rx * b.dx + rz * b.dz, e = (b.fondo || b.ancho || 20) / 2; return v < e + r + 2 || (v < e + 34 && [...b.huecos, ...(b.saltos || [])].some(h => Math.abs(h.u - u) < h.ancho / 2 + r + 2)); });
  const suelo = (x, z, r) => { if (Math.abs(x) > W - r || z < 66 || z > L - 118 || R.muro(x, z) || agua(x, z)) return null; const y = R.altura(x, z); let m = y, M2 = y; for (let k = 0; k < 6; k++) { const a = k * 1.047, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (R.muro(px, pz) || agua(px, pz)) return null; const h = R.altura(px, pz); m = Math.min(m, h); M2 = Math.max(M2, h); } return M2 - m < 0.42 * r ? m : null; };
  const sprint = z => [0.33, 0.66].some(T => Math.abs(z - T * L) < 15);
  const gira = (g, dx, dz) => [dx * Math.cos(g) + dz * Math.sin(g), -dx * Math.sin(g) + dz * Math.cos(g)];
  const E = Object.entries(ESCENAS[stage.decor] || ESCENAS.llanura), S = Object.entries(SUELTOS[stage.decor] || SUELTOS.llanura), pesos = S.reduce((a, [, q]) => a + q.n, 0), ult = [];
  // Vía elevada: un tren cruza de lado a lado por encima de la carrera
  if (['desierto', 'montana', 'ciudad'].includes(stage.decor)) {
    let mejor = null; for (let z = L * 0.24; z < L * 0.84; z += 6) { if (sprint(z) || bandas.some(b => b.tipo !== 'bosque' && Math.abs(z - b.cz) < (b.fondo || b.ancho || 20) / 2 + 46)) continue; let c = 0; for (let x = -W; x <= W; x += 7) { if (choca(x, z, 4)) c += 3; if (R.muro(x, z)) c += 2; c += Math.max(0, R.altura(x, z) - 9) * 0.3; } c += Math.abs(z / L - 0.5) * 6; if (!mejor || c < mejor.c) mejor = { c, z }; }
    if (mejor) { const z = mejor.z; let y = 15; for (let x = -W; x <= W; x += 5) if (enRuta(track, x, z, 9)) y = Math.max(y, R.altura(x, z) + 12.5); const pilares = []; for (let x = -W - 4; x <= W + 4; x += 13) { let px = x; for (const o of [0, 4, -4, 6, -6]) if (!enRuta(track, x + o, z, 6.5) && !choca(x + o, z, 1.6)) { px = x + o; break; } else px = null; if (px === null || agua(px, z)) continue; const h = R.altura(Math.max(-W, Math.min(W, px)), z); if (h > y - 2) continue; pilares.push({ x: px, z, y: h }); M.solidos.push({ x: px, z, r: 1.7 }); apunta(px, z, 4); } M.via = { z, y, pilares, x0: -W - 14, x1: W + 14 }; }
  }
  // Escenas: a 11-19 u de la ruta, alternando lado, una cada ~38 u y sin repetir la anterior
  for (const ru of P.rutas) { let lado = rnd() < 0.5 ? 1 : -1; const pts = ru.pts;
    for (let i = 6 + Math.floor(rnd() * 6); i < pts.length - 5; i += 11 + Math.floor(rnd() * 5)) { const q = pts[i], a = pts[i - 1], b = pts[i + 1], h = Math.atan2(b.x - a.x, b.z - a.z); lado = -lado; if (q.z < 74 || sprint(q.z)) continue;
      const libres = E.filter(([k]) => !ult.includes(k)), [k, d] = libres[Math.floor(rnd() * libres.length)];
      for (const [s, off] of [[lado, d.r + 5.5 + rnd() * 3], [-lado, d.r + 5.5 + rnd() * 3], [lado, d.r + 12]]) { const x = q.x + Math.cos(h) * off * s, z = q.z - Math.sin(h) * off * s; if (enRuta(track, x, z, d.r + 3.4) || cruce(x, z, d.r) || choca(x, z, d.r)) continue; const y = suelo(x, z, d.r * 0.8); if (y === null) continue;
        const g = Math.atan2(q.x - x, q.z - z) + (rnd() - 0.5) * 0.3; M.escenas.push({ k, x, z, y, g }); apunta(x, z, d.r); ult.push(k); if (ult.length > 2) ult.shift(); for (const [dx, dz, r] of d.s) { const [ox, oz] = gira(g, dx, dz); M.solidos.push({ x: x + ox, z: z + oz, r }); } for (const [dx, dz] of d.g) if (rnd() < 0.85) { const [ox, oz] = gira(g, dx, dz); M.gente.push({ x: x + ox, z: z + oz, y: R.altura(x + ox, z + oz), rumbo: g + Math.PI / 2 }); } break; } } }
  // Sueltos: cada ~7 u a los dos lados, cerca de la ruta: son los que dan velocidad al pasar
  for (const ru of P.rutas) for (let i = 4; i < ru.pts.length - 3; i += 2) for (const s of [-1, 1]) { if (rnd() < 0.3) continue; const q = ru.pts[i], a = ru.pts[i - 1], b = ru.pts[i + 1], h = Math.atan2(b.x - a.x, b.z - a.z); let v = rnd() * pesos, k = S[0][0], d = S[0][1]; for (const [kk2, dd] of S) if ((v -= dd.n) <= 0) { k = kk2; d = dd; break; }
    const e = d.e[0] + rnd() * (d.e[1] - d.e[0]), off = 7.6 + d.r + Math.pow(rnd(), 1.6) * 16, x = q.x + Math.cos(h) * off * s, z = q.z - Math.sin(h) * off * s, r = Math.max(0.8, d.r) * e; if (enRuta(track, x, z, 6.2 + r) || cruce(x, z, r + 1) || choca(x, z, r + 1.2) || sprint(z)) continue; const y = suelo(x, z, 1.4); if (y === null) continue;
    M.sueltos.push({ k, x, z, y: R.altura(x, z), g: k === 'cerca' || k === 'bandera' ? h : rnd() * 6.283, e }); apunta(x, z, r + 1.6); if (d.r) M.solidos.push({ x, z, r: d.r * e }); }
  // Fauna: corrillos en mitad del paso que salen huyendo
  for (const ru of P.rutas) for (const t of [0.33, 0.72]) { if (rnd() < 0.35) continue; const i = Math.floor(ru.pts.length * t), q = ru.pts[i]; if (!q || q.z < 90 || q.z > L - 130 || M.fauna.some(f => Math.hypot(f.x - q.x, f.z - q.z) < 90)) continue; const o = (rnd() - 0.5) * 10, x = q.x + o, z = q.z; if (R.muro(x, z) || agua(x, z) || choca(x, z, 1)) continue; M.fauna.push({ tipo: FAUNA[stage.decor], x, z, y: R.altura(x, z), n: 5 + Math.floor(rnd() * 4) }); }
  return M;
}
