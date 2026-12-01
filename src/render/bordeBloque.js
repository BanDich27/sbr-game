// MC7: borde del mundo por bioma (spec docs/specs/mapas-coherentes.md). Sustituye a la sierra de cubos gigantes (R1) y a la «isla»
// rodeada de mar: colinas con arboleda (praderas), colinas bajas con cipreses (pantano), acantilados de mesa (desierto), cordillera
// nevada con faldas de pinar (montaña/invierno), costa con playa y mar SOLO al oeste en la playa (resto dunas), y en la ciudad un frente
// de edificios con el East River y su muelle solo al este. Todo horneado en 1 malla (color por vértice) + 1 plano de agua si hay.
import * as THREE from 'three';
import { hornear } from './escenarioBloque.js';

const PAL = {
  llanura: { colina: [0x6f8a44, 0x7f9a4e, 0x5f7a3c], lejos: 0x6a8a6a, hoja: [0x3f7a34, 0x4f8a3a], tronco: 0x5a3a20 },
  pantano: { colina: [0x4f6a3a, 0x5a7442, 0x46603a], lejos: 0x5a7060, hoja: [0x3a5a2a, 0x2f4f26], tronco: 0x4a3420 },
  playa: { colina: [0xd8c08a, 0xc8b47a, 0xb8b070], lejos: 0xa8a878, hoja: [0x6a8a3a, 0x5a7a34], tronco: 0x7a5a30 },
  desierto: { estratos: [0xb4623a, 0xc98a5a, 0x9a4f2c, 0xd09a6a], lejos: 0xb07a5a },
  montana: { roca: [0x6f6f78, 0x7a7a82, 0x62626c], falda: 0x5a7a4a, nieve: 0xeef2f6, hoja: [0x2a5a32, 0x1f4a2a], tronco: 0x4a3220 },
  invierno: { roca: [0x7a7f88, 0x868b94, 0x6c717a], falda: 0xe4ecf2, nieve: 0xf6f9fc, hoja: [0x1f5a3a, 0x285f40], tronco: 0x4a3220 },
};
// Giro de las piezas = atan2(−tz, tx): el eje X local va a lo largo del lado y el Z local hacia fuera/dentro.
// Recorre los 4 lados de `L` a `fuera` u por fuera, cada `paso` u: f(x, z, nx, nz, tx, tz, lado). lado: 'O' x<xMin, 'E' x>xMax, 'S' z<zMin, 'N' z>zMax.
function lados(L, paso, fuera, f) {
  for (const [ax, az, bx, bz, nx, nz, lado] of [[L.xMin, L.zMin, L.xMax, L.zMin, 0, -1, 'S'], [L.xMax, L.zMin, L.xMax, L.zMax, 1, 0, 'E'], [L.xMax, L.zMax, L.xMin, L.zMax, 0, 1, 'N'], [L.xMin, L.zMax, L.xMin, L.zMin, -1, 0, 'O']]) {
    const lg = Math.hypot(bx - ax, bz - az), n = Math.ceil(lg / paso), tx = (bx - ax) / lg, tz = (bz - az) / lg;
    for (let i = -1; i <= n; i++) { const k = i / n; f(ax + (bx - ax) * k + nx * fuera, az + (bz - az) * k + nz * fuera, nx, nz, tx, tz, lado); }
  }
}
const esfera = new THREE.SphereGeometry(1, 9, 6), cono5 = new THREE.ConeGeometry(1, 1, 5), cono6 = new THREE.ConeGeometry(1, 1, 6);
const elipsoide = (rx, ry, rz, c, x, y, z, giro) => ({ g: esfera.clone().scale(rx, ry, rz), c, p: [x, y, z], r: [0, giro, 0] });
const cono = (r, h, c, x, y, z, giro, g = cono5) => ({ g: g.clone().scale(r, h, r), c, p: [x, y + h / 2, z], r: [0, giro, 0] });
const arbol = (p, x, y, z, s, rnd) => [[0.9 * s, 3 * s, 0.9 * s, p.tronco, x, y + 1.5 * s, z], [5 * s, 3.4 * s, 5 * s, p.hoja[rnd() < 0.5 ? 0 : 1], x, y + 4.4 * s, z, rnd()], [3.4 * s, 2.4 * s, 3.4 * s, p.hoja[0], x, y + 6.8 * s, z, rnd()]];
const pino = (p, x, y, z, s) => [[0.8 * s, 2.4 * s, 0.8 * s, p.tronco, x, y + 1.2 * s, z], cono(3.2 * s, 5 * s, p.hoja[0], x, y + 1.6 * s, z, 0, cono6), cono(2.3 * s, 4 * s, p.hoja[1], x, y + 4.4 * s, z, 0.5, cono6)];
const cipres = (p, x, y, z, s) => [[0.9 * s, 3 * s, 0.9 * s, p.tronco, x, y + 1.5 * s, z], cono(1.8 * s, 11 * s, p.hoja[1], x, y + 2.4 * s, z, 0, cono6)];

function colinas(L, d, rnd, out) { // praderas, pantano y dunas: 2 filas de lomas y arboleda en la primera
  const p = PAL[d], bajo = d === 'pantano' ? 0.55 : d === 'playa' ? 0.6 : 1;
  lados(L, 46, 34, (x, z, nx, nz, tx, tz, lado) => {
    if (d === 'playa' && lado === 'O') return; // la playa tiene el mar al oeste
    const rx = 34 + rnd() * 22, ry = (14 + rnd() * 14) * bajo, rz = 26 + rnd() * 14, giro = Math.atan2(-tz, tx), cx = x + tx * (rnd() - 0.5) * 16, cz = z + tz * (rnd() - 0.5) * 16;
    out.push(elipsoide(rx, ry + 8, rz, p.colina[Math.floor(rnd() * 3)], cx, -8, cz, giro));
    if (d === 'playa') { for (let k = 0; k < 2; k++) out.push([2.2, 1.2, 2.2, p.hoja[k], cx - nx * (12 + k * 6) + tx * (rnd() - 0.5) * 30, ry * 0.5 - 1, cz - nz * (12 + k * 6) + tz * (rnd() - 0.5) * 30, rnd()]); return; } // matorral costero
    const nA = 2 + Math.floor(rnd() * 4); // arboleda sobre la loma
    for (let k = 0; k < nA; k++) { const a = (rnd() - 0.5) * 1.3, b = (rnd() - 0.2) * 0.9, ax = tx * a * rx + nx * b * rz, az = tz * a * rx + nz * b * rz, q = 1 - a * a - b * b; if (q <= 0.05) continue;
      const y = -8 + (ry + 8) * Math.sqrt(q); out.push(...(d === 'pantano' ? cipres : arbol)(p, cx + ax, y - 0.5, cz + az, 0.9 + rnd() * 0.6, rnd)); }
  });
  lados(L, 70, 110, (x, z, nx, nz, tx, tz, lado) => { if (d === 'playa' && lado === 'O') return; out.push(elipsoide(55 + rnd() * 30, (30 + rnd() * 22) * bajo, 45, p.lejos, x, -10, z, Math.atan2(-tz, tx))); });
}
function mesas(L, rnd, out) { // acantilados de mesa: bloques escalonados con estratos y techo plano, 2 filas
  const p = PAL.desierto;
  for (const [fuera, paso, hMin, hVar] of [[38, 40, 22, 26], [115, 62, 38, 40]]) lados(L, paso, fuera, (x, z, nx, nz, tx, tz) => {
    const H = hMin + rnd() * hVar, W = paso * (1.05 + rnd() * 0.35), D = 50 + rnd() * 20, giro = Math.atan2(-tz, tx) + (rnd() - 0.5) * 0.12, cx = x + nx * rnd() * 10, cz = z + nz * rnd() * 10;
    const capas = 3 + Math.floor(rnd() * 2); let y = -8, k = 1;
    for (let c = 0; c < capas; c++) { const h = (H + 8) / capas * (0.8 + rnd() * 0.4), w = W * k, dd = D * k;
      out.push([w, h, dd, p.estratos[(c + Math.floor(rnd() * 2)) % 4], cx, y + h / 2, cz, giro]);
      out.push([w + 0.4, 0.6, dd + 0.4, p.estratos[2], cx, y + h - 0.3, cz, giro]); // franja oscura entre estratos
      y += h; k *= 0.9 - rnd() * 0.06; }
    if (fuera < 50 && rnd() < 0.5) out.push([W * 0.5, 6, 10, p.estratos[1], cx - nx * (D / 2 + 3), -5, cz - nz * (D / 2 + 3), giro, 0.35]); // derrubio al pie
  });
}
function cordillera(L, d, rnd, out) { // faldas de pinar + picos con nieve (más nieve en invierno)
  const p = PAL[d], inv = d === 'invierno';
  lados(L, 30, 30, (x, z, nx, nz, tx, tz) => { // faldas
    const r = 22 + rnd() * 10, h = 14 + rnd() * 12; out.push(cono(r, h + 8, p.falda, x, -8, z, rnd() * 6, cono6));
    for (let k = 0; k < 2; k++) { const s = 0.9 + rnd() * 0.5, ox = (rnd() - 0.5) * 24, dz = -(r * 0.75 + rnd() * 6); out.push(...pino(p, x + tx * ox + nx * dz, -1.5, z + tz * ox + nz * dz, s)); }
  });
  for (const [fuera, paso, hMin, hVar] of [[85, 44, 45, 40], [150, 60, 70, 60]]) lados(L, paso, fuera, (x, z, nx, nz, tx, tz) => {
    const h = hMin + rnd() * hVar, r = h * (0.55 + rnd() * 0.2), g = rnd() * 6, cx = x + tx * (rnd() - 0.5) * 20, cz = z + tz * (rnd() - 0.5) * 20;
    out.push(cono(r, h + 10, p.roca[Math.floor(rnd() * 3)], cx, -10, cz, g));
    const f = inv ? 0.55 : h > 60 ? 0.4 : h > 50 ? 0.28 : 0; // nieve por altura
    if (f) out.push(cono(r * f * 1.04, (h + 10) * f, p.nieve, cx, -10 + (h + 10) * (1 - f) + 0.2, cz, g));
  });
}
function ciudad(L, rnd, out) { // frente de edificios en N/S/O y muelle al E; Brooklyn bajo al otro lado del río
  const ladrillo = [0x9a4a32, 0x7a5a4a, 0x8a8a96, 0x9a8a78, 0x6a6a74, 0xa86a4a];
  lados(L, 22, 20, (x, z, nx, nz, tx, tz, lado) => {
    if (lado === 'E') return;
    const t = (z - L.zMin) / (L.zMax - L.zMin), f = 0.12 + 0.88 * Math.min(1, Math.max(0, (t - 0.18) / 0.4)); // MC-E7: la ciudad crece hacia la meta (afueras con casas bajas y arboleda)
    if (t < 0.3 && rnd() < 0.55 - t) { for (let k = 0; k < 2; k++) out.push(...arbol(PAL.llanura, x + tx * (rnd() - 0.5) * 16 + nx * rnd() * 8, -0.5, z + tz * (rnd() - 0.5) * 16 + nz * rnd() * 8, 1 + rnd() * 0.5, rnd)); return; }
    const H = 6 + rnd() * 4 + f * (12 + rnd() * 30 + (lado === 'N' ? 14 : 0)), W = 20 + rnd() * 4, D = 22, giro = Math.atan2(-tz, tx), c = ladrillo[Math.floor(rnd() * ladrillo.length)];
    out.push([W, H + 8, D, c, x, H / 2 - 4, z, giro], [W + 0.8, 1.2, D + 0.8, 0x4a4542, x, H + 0.6, z, giro]);
    if (H < 14) out.push([W * 0.9, 3.2, D * 0.62, 0x5a3a2e, x, H + 1.8, z, giro], [W * 0.7, 1.6, D * 0.3, 0x5a3a2e, x, H + 4, z, giro]); // tejado escalonado de casa baja
    const fx = x - nx * (D / 2 + 0.1), fz = z - nz * (D / 2 + 0.1); // fachada que mira al mapa: filas de ventanas
    for (let y = 4; y < H - 2; y += 4.2) out.push([W * 0.82, 1.6, 0.3, rnd() < 0.15 ? 0xf0d890 : 0x2c3440, fx, y, fz, giro]);
  });
  const L2 = { ...L, xMax: L.xMax + 12 }; // muelle de tablas con bolardos y embarcaderos
  out.push([12, 1, L.zMax - L.zMin + 80, 0x7a5a3a, L.xMax + 6, -0.6, (L.zMin + L.zMax) / 2]);
  for (let z = L.zMin; z < L.zMax; z += 18) out.push([0.8, 1.4, 0.8, 0x2a2a2a, L2.xMax - 0.6, 0.3, z]);
  for (let z = L.zMin + 60; z < L.zMax; z += 220) out.push([40, 0.8, 8, 0x6a4a2a, L2.xMax + 20, -0.7, z], ...[0, 13, 26, 39].map(a => [1, 6, 1, 0x4a3420, L2.xMax + a, -3.5, z + 4]));
  for (let z = L.zMin - 40; z < L.zMax + 80; z += 16 + rnd() * 10) { const H = 8 + rnd() * 22; out.push([12 + rnd() * 6, H + 4, 14, ladrillo[Math.floor(rnd() * ladrillo.length)], L.xMax + 270 + rnd() * 20, H / 2 - 2, z]); }
}
function costa(L, out) { // playa en pendiente hacia el mar (oeste) y dos líneas de espuma
  const lz = L.zMax - L.zMin + 400, cz = (L.zMin + L.zMax) / 2;
  out.push([44, 0.6, lz, 0xe6cf98, L.xMin - 18, -0.55, cz, 0, 0, 0.03], [3, 0.2, lz, 0xf6fbff, L.xMin - 41, -0.38, cz], [2, 0.2, lz, 0xe8f6ff, L.xMin - 58, -0.38, cz]);
}

export function buildBordeMundo(stage, L) {
  const d = stage.decor, out = [], g = new THREE.Group(); let sd = 11 + (stage.id || 0); const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  if (d === 'desierto') mesas(L, rnd, out);
  else if (d === 'montana' || d === 'invierno') cordillera(L, d, rnd, out);
  else if (d === 'ciudad') ciudad(L, rnd, out);
  else { colinas(L, PAL[d] ? d : 'llanura', rnd, out); if (d === 'playa') costa(L, out); }
  const m = new THREE.Mesh(hornear(out), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); m.name = 'bordeMundo'; g.add(m);
  const agua = d === 'playa' ? { x0: L.xMin - 2400, x1: L.xMin - 36 } : d === 'ciudad' ? { x0: L.xMax + 12, x1: L.xMax + 262 } : null; // mar (oeste) o East River (este)
  if (agua) { const lz = L.zMax - L.zMin + 3000, w = agua.x1 - agua.x0, a = new THREE.Mesh(new THREE.PlaneGeometry(w, lz), new THREE.MeshLambertMaterial({ color: d === 'ciudad' ? 0x2a5a7a : 0x2f8fd0 }));
    a.rotation.x = -Math.PI / 2; a.position.set((agua.x0 + agua.x1) / 2, -0.45, (L.zMin + L.zMax) / 2); a.name = 'aguaBorde'; g.add(a); }
  g.name = 'bordeMundo'; return g;
}
