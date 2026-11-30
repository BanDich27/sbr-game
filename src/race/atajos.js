// V5: atajos de riesgo. Cuerda que corta una curva del camino: más corta, pero cruza barro. Se detectan por geometría (sin datos a mano).
// → [{ desde, hasta, a:{x,z}, b:{x,z}, largo, ahorro }] con ahorro = 1 - cuerda/arco (≥ 5 %).
export function construirAtajos(track, max = 2, ventana = 0.06, valida = null) {
  const L = track.length, cand = [];
  for (let t = 0.08; t + ventana <= 0.92; t += 0.01) {
    const p = track.pointAt(t), q = track.pointAt(t + ventana), cuerda = Math.hypot(q.x - p.x, q.z - p.z), arco = ventana * L, ahorro = 1 - cuerda / arco;
    if (ahorro >= 0.05 && (!valida || valida({ a: { x: p.x, z: p.z }, b: { x: q.x, z: q.z } }))) cand.push({ desde: +t.toFixed(3), hasta: +(t + ventana).toFixed(3), a: { x: p.x, z: p.z }, b: { x: q.x, z: q.z }, largo: cuerda, ahorro });
  }
  cand.sort((u, v) => v.ahorro - u.ahorro);
  const out = []; for (const c of cand) if (out.length < max && out.every(o => c.desde > o.hasta + 0.05 || c.hasta < o.desde - 0.05)) out.push(c);
  return out.sort((u, v) => u.desde - v.desde);
}
// Manchas de barro a lo largo de la cuerda (círculos r = 6 cada 8 u) para el terreno y el render.
export function manchasAtajo(at) {
  const n = Math.max(1, Math.round(at.largo / 8)), out = [];
  for (let i = 1; i < n; i++) out.push({ tipo: 'barro', x: at.a.x + (at.b.x - at.a.x) * i / n, z: at.a.z + (at.b.z - at.a.z) * i / n, r: 6, atajo: true });
  return out;
}
// ¿Toma este corredor el atajo? Difícil con resistencia > 50 %, Normal el 30 % de las veces, Fácil nunca. rnd en [0,1).
export function tomaAtajo(dificultad, stamina, rnd) { return dificultad === 'dificil' ? stamina > 0.5 : dificultad === 'normal' ? rnd < 0.3 : false; }
