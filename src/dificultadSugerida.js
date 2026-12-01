// BB6: dificultad que se sugiere (lógica pura). perfil.partidas = { n: carreras terminadas, ult: [{ p: puesto, d: dificultad }] (últimas 5), sug: última sugerencia mostrada, sugN: n al mostrarla }.
export const PARTIDAS_VACIAS = { n: 0, ult: [], sug: null, sugN: -1 };
export function limpiaPartidas(p) {
  if (!p || typeof p !== 'object') return { ...PARTIDAS_VACIAS, ult: [] };
  const ok = ['facil', 'normal', 'dificil'];
  return { n: Number.isInteger(p.n) && p.n >= 0 ? p.n : 0, sug: ok.includes(p.sug) ? p.sug : null, sugN: Number.isInteger(p.sugN) ? p.sugN : -1,
    ult: Array.isArray(p.ult) ? p.ult.filter(x => x && Number.isInteger(x.p) && x.p >= 1 && ok.includes(x.d)).slice(-5) : [] };
}
// Anota el resultado de una carrera terminada (sin mutar).
export function registrarPartida(perfil, puesto, dif) {
  const a = limpiaPartidas(perfil.partidas);
  return { ...perfil, partidas: { ...a, n: a.n + 1, ult: [...a.ult, { p: puesto, d: dif }].slice(-5) } };
}
// → null | 'facil' | 'normal' | 'dificil'. `dif` = dificultad elegida ahora. No repite una sugerencia ya mostrada hasta que haya una carrera nueva.
export function sugerirDificultad(perfil, dif) {
  const a = limpiaPartidas(perfil.partidas); let s = null;
  if (a.n === 0) s = 'facil'; // perfil nuevo: empieza en Fácil
  else if (dif === 'facil' && a.ult.at(-1)?.d === 'facil' && a.ult.at(-1).p <= 3) s = 'normal'; // primer podio (o siguiente) en Fácil: «¿Listo para Normal?»
  else if (dif === 'normal' && a.ult.length >= 3 && a.ult.slice(-3).every(x => x.d === 'normal' && x.p > 3)) s = 'facil'; // 3 seguidas fuera del podio en Normal
  if (s === null || s === dif) return null;
  if (a.sug === s && a.sugN >= a.n && a.n > 0) return null; // ya mostrada sin carreras nuevas
  return s;
}
export function marcarSugerencia(perfil, s) { const a = limpiaPartidas(perfil.partidas); return { ...perfil, partidas: { ...a, sug: s, sugN: a.n } }; }
