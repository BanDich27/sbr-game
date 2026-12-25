// ARSENAL: lo que hace distinto a cada poder después de activarlo (puro, sin Three). Los datos viven en data/stands.js:
//   rebote n · bumeran · embestida u · turbo n · iman {r,t} · orbita {n,t} · arrolla {r,stun,t} · pisoton {cada,r,stun,t}
//   onda {r,stun} (al acabar) · ondaYa {r,stun} (al empezar) · coloso {t,r} · tornado {t,r} · estela {n} · tirachinas n · ruleta
// Reglas: acertar siempre premia al jugador (turbo, herraduras y recarga), así usar un poder nunca corta el ritmo de la carrera.
import { darTurbo, estilo, sumarHerradura } from '../race/flujo.js';

// A quién puede darle `r`: los corredores y, si es el jugador, el jefe que tenga delante.
export const blancos = (race, r) => (race.jefe?.estado === 'activo' && r === race.racers[0] ? [...race.racers, race.jefe] : race.racers);
const amigo = (r, o) => o === r || o.finished || o.eliminado || (r.bando && o.bando === r.bando);
export const PREMIOS_RULETA = {
  cohete: ['¡COHETE!', 0.3], herraduras: ['¡LLUVIA DE HERRADURAS!', 0.25], estrella: ['¡INTOCABLE!', 0.25], tropezon: ['¡MALA SUERTE PARA TODOS!', 0.2],
};
export const nombreDerribo = n => (n >= 5 ? '¡ESTRAGO!' : ['', '¡DERRIBO!', '¡DOBLE!', '¡TRIPLE!', '¡CUÁDRUPLE!'][n] || '');

// Premio por acertar con un poder (solo el jugador): turbo, dos herraduras, Spin de estilo y 20 % menos de recarga. Cuenta derribos seguidos (4 s).
export function premioDerribo(S, r, o, slot = 0) {
  const race = S.race; if (r !== race.racers[0] || r.finished) return;
  const now = race.time || 0; r.derribos = (r.derribos || 0) + 1; r.racha = now - (r.tDerribo ?? -9) < 4 ? (r.racha || 0) + 1 : 1; r.tDerribo = now; r.mejorDerribo = Math.max(r.mejorDerribo || 0, r.racha);
  darTurbo(r, r.racha >= 3 ? 2 : 1, 'poder'); { const e = estilo(r, 'derribo'); if (slot !== 3) r.spinPend = (r.spinPend || 0) + e; } // el definitivo no se paga a sí mismo
  sumarHerradura(r); sumarHerradura(r);
  r.st.cd *= 0.8; r.st.cds[1] *= 0.8; r.st.cds[2] *= 0.8;
  S.events.push({ tipo: 'derribo', racer: o, por: r, n: r.racha });
}
// Golpe de área o de contacto: aturde, empuja hacia fuera y avisa. Devuelve true si ha hecho efecto.
export function golpeArea(S, r, o, stun, empuje, slot, x = r.x, z = r.z) {
  if (o.fx.fantasma) return false; const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz) || 1, R = S.race.track.relieve;
  if (!S.add(o, { tipo: 'stun', restante: stun })) return false;
  const nx = o.x + dx / d * empuje, nz = o.z + dz / d * empuje; if (!R?.muro?.(nx, nz)) { o.x = nx; o.z = nz; } o.speed *= 0.6;
  S.acierto(r, slot, o); if (slot !== 3) S.sumaSpin(r, 0.05); S.events.push({ tipo: 'impacto', racer: o, por: r, melee: true, area: true }); return true;
}
// Onda expansiva: golpea una vez a todos los que estén dentro del radio.
export function onda(S, r, radio, stun, { x = r.x, z = r.z, slot = 0, empuje = 3 } = {}) {
  S.events.push({ tipo: 'onda', racer: r, x, z, radio }); let n = 0;
  for (const o of blancos(S.race, r)) if (!amigo(r, o) && Math.hypot(o.x - x, o.z - z) < radio && golpeArea(S, r, o, stun, empuje, slot, x, z)) n++;
  return n;
}
const romperVallas = (S, x, z, radio, h, v) => { for (const q of S.race.piezas?.P?.vallas || []) if (!q.rota && Math.abs(q.z - z) < radio + 2 && Math.hypot(q.x - x, q.z - z) < radio + q.ancho / 2) { q.rota = S.race.time || 0.01; q.vx = Math.sin(h) * v; q.vz = Math.cos(h) * v; S.events.push({ tipo: 'valla', x: q.x, z: q.z }); } };
export const rivalDelante = (S, r, alcance, cono = 0.9, x = r.x, z = r.z, h = r.heading, no = null) => { // el más cercano dentro de un cono desde un punto
  let b = null, m = alcance; for (const o of blancos(S.race, r)) { if (amigo(r, o) || no?.has(o)) continue; const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz); if (d >= m || d < 0.01) continue; let a = Math.atan2(dx, dz) - h; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a > cono) continue; m = d; b = o; } return b;
};

// Se llama al activar un movimiento, con el efecto ya aplicado.
export function desplegar(S, r, ef, slot) {
  const A = (r.st.ars ||= []), H = r.heading, sn = Math.sin(H), cs = Math.cos(H), jug = r === S.race.racers[0], pon = e => { const i = A.findIndex(x => x.que === e.que); if (i >= 0) A[i] = e; else A.push(e); };
  if (ef.turbo) darTurbo(r, ef.turbo, 'poder');
  if (ef.iman) pon({ que: 'iman', t: ef.iman.t, r: ef.iman.r });
  if (ef.orbita) pon({ que: 'orbita', t: ef.orbita.t, n: ef.orbita.n, dados: new Map(), slot });
  if (ef.arrolla) pon({ que: 'arrolla', t: ef.arrolla.t ?? ef.duracion ?? 3, r: ef.arrolla.r, stun: ef.arrolla.stun, dados: new Map(), slot });
  if (ef.manada) pon({ que: 'manada', t: ef.manada.t, dura: ef.manada.t, n: ef.manada.n, stun: ef.manada.stun, dados: new Map(), slot });
  if (ef.pisoton) pon({ que: 'pisoton', t: ef.pisoton.t ?? ef.duracion ?? 4, cada: ef.pisoton.cada, acc: ef.pisoton.cada * 0.5, r: ef.pisoton.r, stun: ef.pisoton.stun, slot });
  if (ef.onda) pon({ que: 'ondaFin', t: ef.duracion ?? 1, r: ef.onda.r, stun: ef.onda.stun, slot, extra: 0 });
  if (ef.ondaYa) onda(S, r, ef.ondaYa.r, ef.ondaYa.stun, { slot, empuje: 4 });
  if (ef.chorro) { // carne a presión hacia delante: pega a los `n` primeros que pille en el cono
    const no = new Set(); for (let i = 0; i < ef.chorro.n; i++) { const o = rivalDelante(S, r, ef.chorro.r, 0.6, r.x, r.z, H, no); if (!o) break; no.add(o); if (golpeArea(S, r, o, ef.chorro.stun, 0.5, slot) && !o.jefe) S.add(o, { tipo: 'speedMult', restante: 1.6, v: 0.7 }); }
    S.events.push({ tipo: 'chorro', racer: r, h: H, alcance: ef.chorro.r, dio: [...no] });
  }
  if (ef.piedra) S.proyectiles.push({ slot, id: r.st.id, piedra: ef.piedra.r, rebotes: 0, presa: rivalDelante(S, r, ef.piedra.alcance, 0.62), suave: true, owner: r, x: r.x + sn, z: r.z + cs, vx: sn * 55, vz: cs * 55, recorrido: 0, alcance: ef.piedra.alcance, radio: 1.6, stun: ef.piedra.stun });
  if (ef.estela) pon({ que: 'estela', t: 0.35 * ef.estela.n, acc: 0, slot });
  if (ef.coloso) S.entes.push({ que: 'coloso', owner: r, x: r.x + sn * 9, z: r.z + cs * 9, h: H, v: Math.max(18, r.speed) + 13, t: ef.coloso.t, vida: ef.coloso.t, r: ef.coloso.r, dados: new Map(), slot, giro: 0 });
  if (ef.tornado) S.entes.push({ que: 'tornado', owner: r, x: r.x + sn * 16, z: r.z + cs * 16, h: H, v: Math.max(16, r.speed) + 6, t: ef.tornado.t, vida: ef.tornado.t, r: ef.tornado.r, dados: new Map(), slot, giro: 0 });
  if (ef.ruleta) {
    const ks = Object.keys(PREMIOS_RULETA).filter(k => jug || k === 'cohete' || k === 'estrella'); let x = Math.random() * ks.reduce((s, k) => s + PREMIOS_RULETA[k][1], 0), premio = ks[0]; for (const k of ks) { premio = k; if ((x -= PREMIOS_RULETA[k][1]) <= 0) break; }
    if (premio === 'cohete') { darTurbo(r, 3, 'poder'); pon({ que: 'iman', t: 6, r: 10 }); }
    else if (premio === 'herraduras') { for (let i = 0; i < 10; i++) sumarHerradura(r); pon({ que: 'iman', t: 8, r: 12 }); }
    else if (premio === 'estrella') { S.add(r, { tipo: 'invuln', restante: jug ? 4 : 2.5 }); pon({ que: 'arrolla', t: jug ? 4 : 2.5, r: 2.6, stun: 0.8, dados: new Map(), slot }); }
    else for (const o of blancos(S.race, r)) if (!amigo(r, o) && Math.hypot(o.x - r.x, o.z - r.z) < 90) golpeArea(S, r, o, 0.9, 0, slot);
    S.events.push({ tipo: 'ruleta', racer: r, premio });
  }
}
// Cuña de caballos fantasma: sitio del caballo `i` (entra desde atrás y se abre). Lo usan la lógica y el dibujo.
export function sitioManada(r, a, i) { const k = Math.min(1, (a.dura - a.t) / 0.7), s = i % 2 ? 1 : -1, f = 1 + (i >> 1), lat = s * (1.2 + 2.5 * f) * k, d = (11 - f * 3.1) * k - 16 * (1 - k), sn = Math.sin(r.heading), cs = Math.cos(r.heading); return { x: r.x + sn * d + cs * lat, z: r.z + cs * d - sn * lat }; }
export const tieneArs = (r, que) => r.st?.ars?.find(a => a.que === que);

// Avance por fotograma de los efectos propios de cada corredor.
export function pasoArsenal(S, r, dt) {
  const A = r.st.ars; if (!A?.length) { r.iman = 0; return; } const race = S.race, now = race.time || 0; r.iman = 0;
  for (const a of A) {
    a.t -= dt; if (r.finished) a.t = 0;
    if (a.que === 'iman') r.iman = a.r;
    else if (a.que === 'arrolla') { for (const o of blancos(race, r)) if (!amigo(r, o) && !(a.dados.get(o) > now) && Math.hypot(o.x - r.x, o.z - r.z) < a.r + 1) { a.dados.set(o, now + 2); golpeArea(S, r, o, a.stun, 3, a.slot); } romperVallas(S, r.x, r.z, 1.5, r.heading, r.speed); }
    else if (a.que === 'manada') for (let i = 0; i < a.n; i++) { const q = sitioManada(r, a, i); for (const o of blancos(race, r)) if (!amigo(r, o) && !(a.dados.get(o) > now) && Math.hypot(o.x - q.x, o.z - q.z) < 2.3) { a.dados.set(o, now + 2); golpeArea(S, r, o, a.stun, 3, a.slot); } romperVallas(S, q.x, q.z, 1.2, r.heading, r.speed); }
    else if (a.que === 'orbita') {
      for (const o of blancos(race, r)) if (!amigo(r, o) && !(a.dados.get(o) > now) && Math.hypot(o.x - r.x, o.z - r.z) < 4.4) { a.dados.set(o, now + 2); golpeArea(S, r, o, 0.6, 3, a.slot); }
      S.proyectiles = S.proyectiles.filter(p => { if (p.owner === r || (r.bando && p.owner.bando === r.bando) || Math.hypot(p.x - r.x, p.z - r.z) > 4.6) return true; S.events.push({ tipo: 'bloqueo', racer: r }); S.sumaSpin(r, 0.1); return false; });
    } else if (a.que === 'pisoton') { if ((a.acc += dt) >= a.cada && !(r.y > 0)) { a.acc = 0; onda(S, r, a.r, a.stun, { slot: a.slot }); } }
    else if (a.que === 'estela') { if ((a.acc -= dt) <= 0) { a.acc = 0.35; S.trampas.push({ x: r.x - Math.sin(r.heading) * 4, z: r.z - Math.cos(r.heading) * 4, r: 2.4, t: 5, owner: r, manejoMult: 0.6, dur: 1.6 }); } }
    else if (a.que === 'ondaFin' && a.t <= 0) onda(S, r, a.r + a.extra * 4, a.stun + a.extra * 0.4, { slot: a.slot, empuje: 4 });
    else if (a.que === 'embestida') { // salta sobre el rival y golpea al llegar
      const o = a.o; if (o.finished || o.eliminado || r.fx.stun) { a.t = 0; continue; } const dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz) || 1, s = Math.min(d, (Math.max(r.speed, o.speed) + 34) * dt), nx = r.x + dx / d * s, nz = r.z + dz / d * s; if (!race.track.relieve?.muro?.(nx, nz)) { r.x = nx; r.z = nz; }
      if (d < Math.min(a.alcance, 5)) { a.t = 0; S.golpeMelee(r, a.ef, a.slot, a.pot, o); }
    }
  }
  r.st.ars = A.filter(a => a.t > 0);
}
// Cosas sueltas por el mapa: la bola colosal y el tornado.
export function pasoEntes(S, dt) {
  const race = S.race, now = race.time || 0, R = race.track.relieve;
  const R0 = race.red, paso = e => {
    e.t -= dt; const r = e.owner, ob = rivalDelante(S, r, e.que === 'tornado' ? 70 : 60, 0.8, e.x, e.z, e.h); let h = r.heading; if (ob) h = Math.atan2(ob.x - e.x, ob.z - e.z);
    let dh = h - e.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); const g = (ob ? 1.3 : 0.7) * dt; e.h += Math.max(-g, Math.min(g, dh)); e.giro += e.v * dt / e.r;
    const nx = e.x + Math.sin(e.h) * e.v * dt, nz = e.z + Math.cos(e.h) * e.v * dt;
    if (e.que === 'coloso' && (R?.muro?.(nx, nz) || Math.hypot(nx - r.x, nz - r.z) > 120)) e.t = 0; else { e.x = nx; e.z = nz; }
    romperVallas(S, e.x, e.z, e.r, e.h, e.v);
    for (const o of blancos(race, r)) {
      if (amigo(r, o)) continue; const d = Math.hypot(o.x - e.x, o.z - e.z);
      if (e.que === 'tornado' && d < e.r * 1.7 && d > 1 && !o.fx.invuln) { const k = 9 * dt / d; o.x += (e.x - o.x) * k; o.z += (e.z - o.z) * k; }
      if (d < (e.que === 'tornado' ? e.r * 0.6 : e.r + 1.1) && !(e.dados.get(o) > now)) { e.dados.set(o, now + 2.5); golpeArea(S, r, o, e.que === 'tornado' ? 0.9 : 1.4, 4, e.slot, e.x - Math.sin(e.h) * 3, e.z - Math.cos(e.h) * 3); }
    }
    { const dx = e.x - r.x, dz = e.z - r.z, del = dx * Math.sin(e.h) + dz * Math.cos(e.h), lat = Math.abs(dx * Math.cos(e.h) - dz * Math.sin(e.h)); e.rebufo = del > 0 && del < 45 && lat < e.r + 2; if (e.rebufo) r.fx.speedMult = Math.min(1.35, r.fx.speedMult * 1.12); } // correr por el surco que abre da velocidad
    if (e.t <= 0) { onda(S, r, e.r + 5, 0.8, { x: e.x, z: e.z, slot: e.slot }); return false; }
    return true;
  };
  S.entes = S.entes.filter(e => (R0 ? R0.con(e.owner, () => paso(e)) : paso(e)));
}
// Tras un impacto, ¿sigue vivo el proyectil? Rebota en otro rival o vuelve a la mano (bumerán).
export function trasImpacto(S, p, t) {
  (p.dados ||= new Set()).add(t); if (p.regresa) return true;
  if (p.rebotes > 0) { const o = rivalDelante(S, p.owner, p.cadena ? 160 : 30, 3.2, p.x, p.z, 0, p.dados); if (o) { const a = Math.atan2(o.x - p.x, o.z - p.z), v = Math.hypot(p.vx, p.vz); p.vx = Math.sin(a) * v; p.vz = Math.cos(a) * v; p.rebotes--; p.presa = o; p.homing = false; p.recorrido = 0; p.alcance = p.cadena ? 220 : 45; p.stun *= p.cadena ? 0.9 : 0.75; S.events.push({ tipo: 'rebote', racer: t, x: p.x, z: p.z }); return true; } }
  if (p.bumeran && !p.regresa) { p.regresa = 3; p.presa = null; p.homing = false; return true; }
  return false;
}
// Persecución suave de una presa concreta o vuelta al dueño. Devuelve false si el proyectil termina.
export function guiar(S, p, dt) {
  const o = p.regresa ? p.owner : p.presa; if (!o) return true;
  if (p.regresa) { if ((p.regresa -= dt) <= 0) return false; if (Math.hypot(o.x - p.x, o.z - p.z) < 3.2) { S.events.push({ tipo: 'atrapa', racer: o }); if (o === S.race.racers[0] && !o.finished) { o.st.cd *= 0.55; darTurbo(o, 1, 'poder'); } return false; } }
  else if (o.finished || o.eliminado) { p.presa = null; return true; }
  const sp = Math.hypot(p.vx, p.vz), cur = Math.atan2(p.vx, p.vz); let d = Math.atan2(o.x - p.x, o.z - p.z) - cur; d = Math.atan2(Math.sin(d), Math.cos(d));
  if (!p.regresa && p.suave && Math.abs(d) > 1.2) { p.presa = null; return true; } const g = (p.regresa ? 14 : p.suave ? 2.4 : 9) * dt, n = cur + Math.max(-g, Math.min(g, d)); p.vx = Math.sin(n) * sp; p.vz = Math.cos(n) * sp; return true;
}
