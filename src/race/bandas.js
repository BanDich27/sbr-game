// N1d: bandas de obstáculos de las etapas sin camino (puro, sin Three). Spec docs/specs/sin-camino.md §1-§2.
// Banda = recta que pasa por (0, t·largo) con ángulo `giro` respecto al eje X. u = a lo largo de la banda, v = distancia con signo (normal).
export function construirBandas(stage, track) {
  const L = stage.largo || track.length, out = [];
  for (const o of stage.obstaculos || []) {
    const g = o.giro || 0, dx = Math.cos(g), dz = Math.sin(g), nx = -dz, nz = dx, cz = (o.t ?? 0) * L;
    if (o.tipo === 'bosque') { out.push({ tipo: 'bosque', t: o.t, cx: o.x || 0, cz, r: o.r, dx: 1, dz: 0, nx: 0, nz: 1, huecos: [] }); continue; }
    const huecos = [...(o.puentes || []).map(h => ({ tipo: 'puente', u: h.x, ancho: h.ancho })), ...(o.vados || []).map(h => ({ tipo: 'vado', u: h.x, ancho: h.ancho })), ...(o.pasos || []).map(h => ({ tipo: 'paso', u: h.x, ancho: h.ancho, alto: h.alto || 0 })), ...(o.calles || []).map(h => ({ tipo: 'calle', u: h.x, ancho: h.ancho }))]; // N2: manzanas = fila de edificios de lado a lado con calles
    out.push({ tipo: o.tipo, t: o.t, cx: 0, cz, dx, dz, nx, nz, ancho: o.ancho, hondo: o.hondo, saltos: (o.saltos || []).map(h => ({ u: h.x, ancho: h.ancho })), fondo: o.fondo, alto: o.alto, huecos, helado: !!o.helado, barro: !!o.barro, grietas: (o.grietas || []).map(h => ({ u: h.x, ancho: h.ancho })) }); // N3d: río helado (hielo + grietas de agua) / orillas de barro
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

// N4d: calles de Nueva York (manzanas + avenida final) y carros aparcados; puro, lo comparten el render (buildCalles) y los obstáculos.
const hash = (a, b) => { let h = Math.imul(Math.round(a * 7) ^ 0x9e3779b9, 374761393) + Math.imul(Math.round(b * 13), 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function tramosCalles(stage, track) {
  const tramos = [];
  for (const b of track.bandas || []) if (b.tipo === 'manzanas') for (const h of b.huecos) if (h.tipo === 'calle') tramos.push({ x: b.cx + b.dx * h.u, z: b.cz + b.dz * h.u, ax: b.nx, az: b.nz, len: b.fondo + 8, W: h.ancho });
  const emb = stage.embudo;
  if (emb && stage.decor === 'ciudad') { const z0 = (emb.desde + 0.06) * stage.largo, z1 = stage.largo - 4; if (z1 > z0) tramos.push({ x: 0, z: (z0 + z1) / 2, ax: 0, az: 1, len: z1 - z0, W: emb.ancho }); }
  for (const t of tramos) if (t.W >= 20) { const ac = t.W >= 18 ? 3 : 2, sg = hash(t.x, t.z) < 0.5 ? -1 : 1; t.carro = { a: (hash(t.z, t.x) - 0.5) * t.len * 0.5, s: sg * (t.W / 2 - ac - 1.1) }; }
  return tramos;
}
// Posición mundial {x, z} de cada carro aparcado (centro).
export const carrosCalles = (stage, track) => tramosCalles(stage, track).filter(t => t.carro).map(t => ({ x: t.x + t.ax * t.carro.a + t.az * t.carro.s, z: t.z + t.az * t.carro.a - t.ax * t.carro.s, ax: t.ax, az: t.az }));

// N4c: huecos de la banda más cercana por delante (≤ 120 u) con su recorrido extra respecto al mejor, según campo.restante.
// → null | { banda, huecos: [{ tipo, u, extra }] } ordenados por extra. Marcar `banda.avisada` es cosa del llamador.
export function huecosCercanos(track, x, z, dMax = 120) {
  let mejor = null;
  for (const b of track.bandas || []) {
    if (b.tipo === 'bosque' || !b.huecos.length) continue;
    const c = coordBanda(b, x, z), esp = (b.fondo || b.ancho || 20) / 2, d = -c.v - esp; if (d < 0 || d > dMax) continue; // por delante, antes del borde
    if (!mejor || d < mejor.d) mejor = { b, d, c };
  }
  if (!mejor || !track.campo) return null;
  const { b } = mejor, esp = (b.fondo || b.ancho || 20) / 2, R = track.campo.restante;
  const lista = b.huecos.map(h => { const px = b.cx + b.dx * h.u - b.nx * (esp + 6), pz = b.cz + b.dz * h.u - b.nz * (esp + 6); return { tipo: h.tipo, u: h.u, coste: Math.hypot(px - x, pz - z) + R(b.cx + b.dx * h.u + b.nx * (esp + 6), b.cz + b.dz * h.u + b.nz * (esp + 6)) }; });
  const min = Math.min(...lista.map(h => h.coste));
  return { banda: b, huecos: lista.map(h => ({ tipo: h.tipo, u: h.u, extra: Math.round(h.coste - min) })).sort((a, c) => a.extra - c.extra) };
}
export const ICONO_HUECO = { puente: '▬', vado: '≈', paso: '⛰', calle: '▦' };

// MC4: radio del bosque en la dirección `ang` (rad): contorno irregular r·(1 ± 0.35) con 3 armónicos deterministas por bosque. Puro.
export function radioBosque(b, ang) {
  const f = (b.cz * 0.013) % 6.28, k = 0.35 * (0.55 * Math.sin(2 * ang + f) + 0.3 * Math.sin(3 * ang + 2.1 * f) + 0.15 * Math.sin(5 * ang + 3.7 * f));
  return b.r * (1 + k); // |k| ≤ 0.35
}
export const dentroBosque = (b, x, z) => Math.hypot(x - b.cx, z - b.cz) <= radioBosque(b, Math.atan2(z - b.cz, x - b.cx));

// N4a: salto del barranco. Rampa de 12 u en cada orilla, 10 u de ancho, lejos de los puentes. A ≥ 80 % de la velocidad máxima el corredor vuela al otro lado;
// con menos aterriza en el tajo: vuelve a la orilla de partida (−15 de resistencia y 1.5 s de parón). El campo de flujo NO lo usa (la IA va a los puentes).
export const VY_SALTO = 19, RAMPA_SALTO = 18;
export function zonaSalto(track, r) {
  for (const b of track.bandas || []) {
    if (b.tipo !== 'barranco' || !b.saltos?.length) continue;
    const { u, v } = coordBanda(b, r.x, r.z), esp = b.ancho / 2;
    for (const s of b.saltos) {
      if (Math.abs(u - s.u) > s.ancho / 2 + 2) continue;
      for (const lado of [-1, 1]) {
        const d = lado * v; // d < 0: en la orilla `lado`... (d = distancia con signo hacia el tajo)
        if (d >= -esp - RAMPA_SALTO && d <= -esp + 1 && Math.sin(r.heading) * b.nx * lado + Math.cos(r.heading) * b.nz * lado > 0.6 && r.speed > 6) return { b, lado, u: s.u };
      }
    }
  }
  return null;
}
// Vuelve a la orilla de partida (frente a la rampa), parado.
export function caerBarranco(r, f) {
  const b = f.b, esp = b.ancho / 2, v = -f.lado * (esp + RAMPA_SALTO + 3); // fuera de la zona de rampa: no vuelve a saltar solo (QA-192)
  r.x = b.cx + b.dx * f.u + b.nx * v; r.z = b.cz + b.dz * f.u + b.nz * v; r.speed = 0; r.y = 0; r.vy = 0; r.stamina = Math.max(0, r.stamina - 0.15); r.parado = 1.5; r.cayoBarranco = (r.cayoBarranco || 0) + 1;
}

// BB5: ¿hay una rampa de salto delante a ≤ dMax u y se va hacia ella? (consejo de una sola vez). Puro.
export function rampaCerca(track, r, dMax = 60) {
  for (const b of track.bandas || []) {
    if (b.tipo !== 'barranco' || !b.saltos?.length) continue;
    const { u, v } = coordBanda(b, r.x, r.z), esp = b.ancho / 2;
    for (const s of b.saltos) { if (Math.abs(u - s.u) > 25) continue; for (const lado of [-1, 1]) { const d = -lado * v - esp; /* distancia al borde del tajo desde la orilla `lado` */ if (d >= RAMPA_SALTO && d <= dMax + RAMPA_SALTO && Math.sin(r.heading) * b.nx * lado + Math.cos(r.heading) * b.nz * lado > 0.5 && lado * v < 0) return true; } }
  }
  return false;
}
// BB5: metros que ahorra saltar por `u` frente al puente/paso/vado más cercano de la banda (desplazamiento lateral hasta él). 0 si no hay huecos. Puro.
export function metrosAhorrados(b, u) {
  if (!b?.huecos?.length) return 0;
  return Math.round(Math.min(...b.huecos.map(h => Math.abs(h.u - u))));
}

// CC2: el mejor cruce de la banda que llega, legible: { tipo, lado: 'izq'|'der'|'frente', d } con d = metros laterales hasta él (redondeado). null si no hay banda cerca. Puro.
export const NOMBRE_HUECO = { puente: 'Puente', vado: 'Vado', paso: 'Paso', calle: 'Calle', rampa: 'Rampa' };
export function mejorCruce(track, x, z, heading) {
  const hc = huecosCercanos(track, x, z); if (!hc) return null;
  const b = hc.banda, h = hc.huecos[0], real = b.huecos.find(q => q.tipo === h.tipo && q.u === h.u) || b.huecos[0];
  const px = b.cx + b.dx * real.u, pz = b.cz + b.dz * real.u, fx = Math.sin(heading), fz = Math.cos(heading), rx = fz, rz = -fx; // derecha del rumbo
  const lat = (px - x) * rx + (pz - z) * rz, d = Math.round(Math.abs(lat));
  return { tipo: real.tipo, lado: d < 8 ? 'frente' : lat < 0 ? 'izq' : 'der', d: d < 8 ? 0 : d, banda: b };
}
export const textoCruce = c => c ? NOMBRE_HUECO[c.tipo] + ' ' + (c.lado === 'izq' ? '← ' : c.lado === 'der' ? '→ ' : '↑ ') + (c.d ? c.d + ' m' : '').trim() : '';
