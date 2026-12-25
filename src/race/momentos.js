// MOMENTOS: lo que solo pasa en una etapa y da que hablar. Puro, sin Three. Se disparan cuando el jugador llega a un tramo despejado entre dos cruces.
//   avalancha (montaña, invierno): bolas de roca o nieve que bajan rodando de lado; tocarlas frena, no tira.
//   manada (llanura): bisontes que te pasan por los dos lados y corren contigo; ir detrás de uno da rebufo.
import { terrenoEn } from './terrain.js';
import { perderHerraduras, romperCombo } from './flujo.js';
const CUAL = { montana: ['avalancha', 0.62], invierno: ['avalancha', 0.3], llanura: ['manada', 0.4] };
export const LETRERO = { avalancha: ['¡AVALANCHA!', 'Esquiva las bolas'], manada: ['¡ESTAMPIDA!', 'Corre con la manada'] };
// Tramo libre entre cruces más largo cerca de la fracción `t` de la etapa: { z0, z1 }
export function tramoLibre(track, t) {
  const L = track.stage.largo, b = (track.bandas || []).filter(q => q.tipo !== 'bosque').map(q => [q.cz - (q.fondo || q.ancho || 20) / 2 - 22, q.cz + (q.fondo || q.ancho || 20) / 2 + 22]).sort((a, c) => a[0] - c[0]); let ant = 110, m = null;
  for (const [a, c] of [...b, [L * 0.88, L]]) { const largo = a - ant; if (largo > 90) { const v = largo - Math.abs((ant + a) / 2 / L - t) * 900; if (!m || v > m.v) m = { v, z0: ant, z1: a }; } ant = Math.max(ant, c); } return m;
}
// Barco de vapor del Misisipi: va y viene por el tramo de río más largo entre cruces. Su casco es sólido (elipse de media eslora L y media manga W).
export function vaporDe(track) {
  if (track.stage.decor !== 'pantano') return null; const b = (track.bandas || []).filter(q => q.tipo === 'rio').sort((a, c) => c.ancho - a.ancho)[0]; if (!b) return null;
  const ocup = [...b.huecos].sort((p, q) => p.u - q.u); let m = null; for (let i = 0; i < ocup.length - 1; i++) { const a = ocup[i].u + ocup[i].ancho / 2, c = ocup[i + 1].u - ocup[i + 1].ancho / 2; if (!m || c - a > m.c - m.a) m = { a, c }; } if (!m) return null;
  const esc = Math.min(1, (m.c - m.a - 12) / 52); return { b, esc, u0: (m.a + m.c) / 2, vaiven: Math.max(0, (m.c - m.a) / 2 - 27 * esc - 3), h: Math.atan2(b.dx, b.dz), L: 26 * esc, W: 5.6 * esc, x: 0, z: 0, t: 0 };
}
export function mueveVapor(V, dt) { V.t += dt; const u = V.u0 + Math.sin(V.t * 0.12) * V.vaiven; V.x = V.b.cx + V.b.dx * u; V.z = V.b.cz + V.b.dz * u; return V; }
export function chocaVapor(V, r) { // devuelve true si toca el casco: lo saca por el lado más corto y lo frena
  const sn = Math.sin(V.h), cs = Math.cos(V.h), dx = r.x - V.x, dz = r.z - V.z, a = dx * sn + dz * cs, l = dx * cs - dz * sn, k = Math.hypot(a / (V.L + 1), l / (V.W + 1)); if (k >= 1) return false;
  const s = l < 0 ? -1 : 1, borde = (V.W + 1) * Math.sqrt(Math.max(0.05, 1 - (a / (V.L + 1)) ** 2)), q = s * borde - l; r.x += cs * q; r.z -= sn * q; return true;
}
export class Momentos {
  constructor(race) { const st = race.track.stage; this.race = race; this.lista = []; this.evento = null; this.hecho = false; this.t = 0; this.vapor = st.arena ? null : race.track.vapor ||= vaporDe(race.track); if (this.vapor) mueveVapor(this.vapor, 0); const c = CUAL[st.decor]; if (!c || !race.track.sinCamino || !race.track.relieve || st.arena) return; const tr = tramoLibre(race.track, c[1]); if (tr) Object.assign(this, { tipo: c[0], ...tr }); }
  libre(x, z) { const T = this.race.track, L = T.limites; return x > L.xMin + 6 && x < L.xMax - 6 && !T.relieve.muro(x, z) && terrenoEn(T.stage, T.rios || [], x, z, 999).tipo !== 'agua'; }
  empieza(j) { this.hecho = true; this.evento = this.tipo; this.t = 0; this.dir = j.x > 0 ? -1 : 1; this.nace = 0; this.n = 0; }
  update(dt) {
    const j = this.race.racers[0]; if (this.vapor) { const V = mueveVapor(this.vapor, dt); for (const r of this.race.racers) if (!r.finished && !r.eliminado && !r.fx?.fantasma && Math.abs(r.z - V.z) < V.L + 8 && chocaVapor(V, r) && !(r._mom > this.race.time)) { r._mom = this.race.time + 1; r.speed *= 0.5; (r.flujo ||= []).push({ que: 'choca', k: 0.7 }); } }
    if (!this.tipo) return; if (!this.hecho && !j.finished && j.z > this.z0 && j.z < this.z1 - 60) this.empieza(j);
    if (!this.hecho) return; this.t += dt; const rnd = Math.random;
    if (this.tipo === 'avalancha' && this.n < 26 && (this.nace -= dt) <= 0 && j.z < this.z1 - 25) { this.nace = 0.24; this.n++; const s = this.n % 5 ? this.dir : -this.dir, z = Math.min(this.z1 - 6, j.z + 34 + rnd() * 66), x = j.x + s * (34 + rnd() * 16); if (this.libre(x, z) || this.libre(x - s * 14, z)) this.lista.push({ tipo: 'bola', x: this.libre(x, z) ? x : x - s * 14, z, vx: -s * (11 + rnd() * 6), vz: -3 - rnd() * 6, r: this.n % 4 ? 1.6 + rnd() * 1.4 : 3.2 + rnd() * 1.2, vida: 9, y: 0, vy: 5 + rnd() * 3, giro: 0 }); }
    if (this.tipo === 'manada' && this.n < 14 && (this.nace -= dt) <= 0) { this.nace = 0.16; this.n++; const s = this.n % 2 ? 1 : -1; for (let k = 0; k < 4; k++) { const x = j.x + s * (7 + rnd() * 17), z = j.z - 26 - rnd() * 16; if (this.libre(x, z)) { this.lista.push({ tipo: 'bisonte', x, z, h: j.heading * 0.4, v: 29 + rnd() * 5, r: 1.7, vida: 16, fase: rnd() * 6 }); break; } } }
    for (const m of this.lista) {
      m.vida -= dt;
      if (m.tipo === 'bola') { m.vy -= 16 * dt; m.y += m.vy * dt; if (m.y <= 0) { m.y = 0; m.vy = Math.abs(m.vy) > 3 ? -m.vy * 0.5 : 2.5 + rnd() * 2; m.bota = true; } m.x += m.vx * dt; m.z += m.vz * dt; m.giro += Math.hypot(m.vx, m.vz) / m.r * dt; if (!this.libre(m.x, m.z)) m.vida = Math.min(m.vida, 0); }
      else { // el bisonte sigue recto y, cerca del siguiente cruce o de un muro, se abre hacia fuera
        const ob = m.z > this.z1 - 45 ? (m.x > j.x ? 1.5 : -1.5) : 0; let h = ob; if (!this.libre(m.x + Math.sin(m.h) * 14, m.z + Math.cos(m.h) * 14)) h = m.h + (m.x > 0 ? -1 : 1) * 1.2; m.h += Math.max(-1.6 * dt, Math.min(1.6 * dt, h - m.h)); const x = m.x + Math.sin(m.h) * m.v * dt, z = m.z + Math.cos(m.h) * m.v * dt; if (this.libre(x, z)) { m.x = x; m.z = z; } else m.vida = Math.min(m.vida, 0.3); m.fase += dt * 11; }
      for (const r of this.race.racers) { if (r.finished || r.eliminado || r.fx?.fantasma || (r.y || 0) > m.r * 1.6 || m.tipo === 'bola' && m.y > 3.2) continue; const dx = r.x - m.x, dz = r.z - m.z, d = Math.hypot(dx, dz) || 0.01, min = m.r + 0.9; if (d > min) { if (m.tipo === 'bisonte' && r === j && d < 11 && r.speed > 8) { const a = Math.atan2(-dx, -dz) - r.heading; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.4) r.draft = true; } continue; }
        r.x += dx / d * (min - d); r.z += dz / d * (min - d); if (r._mom > this.race.time) continue; r._mom = this.race.time + 1.1;
        if (r.fx?.invuln) { m.vida = 0; continue; } r.speed *= m.tipo === 'bola' ? 0.5 : 0.78; if (m.tipo === 'bola') { m.vida = 0; m.rota = true; if (r === j) { perderHerraduras(r, 2); romperCombo(r); } } (r.flujo ||= []).push({ que: 'choca', k: m.tipo === 'bola' ? 0.8 : 0.4 }); } }
    this.rotas = this.lista.filter(m => m.vida <= 0 && m.tipo === 'bola'); this.lista = this.lista.filter(m => m.vida > 0);
  }
}
