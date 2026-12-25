// ESTRELLAS: motivo para volver. Cada etapa guarda tu mejor resultado: ★ terminar, ★★ podio, ★★★ ganar. En Fácil el tope es ★★; ganar en Difícil añade corona.
// Hitos a 7, 14 y 21 estrellas. Puro: no toca el navegador.
export const N_ETAPAS = 7, TOPE = N_ETAPAS * 3;
export const HITOS = [{ n: 7, dolares: 1500, texto: 'Medio país' }, { n: 14, dolares: 3500, texto: 'Se huele el Atlántico' }, { n: 21, dolares: 8000, texto: 'Título «De costa a costa»' }];
export const estrellasDe = (puesto, dif) => Math.min(dif === 'facil' ? 2 : 3, puesto === 1 ? 3 : puesto <= 3 ? 2 : 1);
export function limpiaEstrellas(e) { const o = { e: {}, c: {}, h: [] }; for (let i = 1; i <= N_ETAPAS; i++) { const v = Math.floor(+e?.e?.[i]); if (v >= 1) o.e[i] = Math.min(3, v); if (e?.c?.[i]) o.c[i] = true; } if (Array.isArray(e?.h)) o.h = HITOS.map(x => x.n).filter(n => e.h.includes(n)); return o; }
export const totalEstrellas = e => Object.values(limpiaEstrellas(e).e).reduce((a, b) => a + b, 0);
export const totalCoronas = e => Object.keys(limpiaEstrellas(e).c).length;
export const siguienteHito = e => HITOS.find(h => totalEstrellas(e) < h.n) || null;
// → { estado, antes, ahora, corona (nueva), hitos (recién alcanzados), dolares }
export function registrarEstrellas(estado, etapa, puesto, dif) {
  const s = limpiaEstrellas(estado), antes = s.e[etapa] || 0, ahora = Math.max(antes, estrellasDe(puesto, dif)), corona = dif === 'dificil' && puesto === 1 && !s.c[etapa]; if (!(etapa >= 1 && etapa <= N_ETAPAS)) return { estado: s, antes: 0, ahora: 0, corona: false, hitos: [], dolares: 0 };
  s.e[etapa] = ahora; if (corona) s.c[etapa] = true; const t = totalEstrellas(s), hitos = HITOS.filter(h => t >= h.n && !s.h.includes(h.n)); s.h.push(...hitos.map(h => h.n));
  return { estado: s, antes, ahora, corona, hitos, dolares: hitos.reduce((a, h) => a + h.dolares, 0) + (corona ? 500 : 0) };
}
