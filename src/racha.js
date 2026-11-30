// U6: racha diaria de conexión (lógica pura). perfil.racha = { fecha: AAAAMMDD, n: 1..7 }.
export const PREMIOS_RACHA = [100, 150, 200, 300, 500, 500, 1000]; // el día 7 es el cofre
const aDias = f => Date.UTC(Math.floor(f / 10000), Math.floor(f / 100) % 100 - 1, f % 100) / 86400000;
export const diasEntre = (a, b) => Math.round(aDias(b) - aDias(a));
const fechaValida = f => { const y = Math.floor(f / 10000), m = Math.floor(f / 100) % 100, d = f % 100, t = new Date(Date.UTC(y, m - 1, d)); return y >= 2000 && y <= 9999 && t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };
export function limpiaRacha(r) {
  return r && Number.isInteger(r.fecha) && fechaValida(r.fecha) && Number.isInteger(r.n) && r.n >= 1 && r.n <= 7 ? { fecha: r.fecha, n: r.n } : null;
}
// → { perfil, premio, dia, nuevo }. Mismo día: sin cambios. Día siguiente: avanza (tras el 7 vuelve al 1). Más de 1 día (o fecha futura): reinicia en 1.
export function actualizarRacha(perfil, hoy) {
  const r = limpiaRacha(perfil.racha);
  if (r && r.fecha === hoy) return { perfil, premio: 0, dia: r.n, nuevo: false };
  if (r && diasEntre(r.fecha, hoy) < 0) return { perfil, premio: 0, dia: r.n, nuevo: false }; // QA-53: fecha futura (reloj retrasado): no cobra de nuevo
  const n = r && diasEntre(r.fecha, hoy) === 1 ? (r.n % 7) + 1 : 1, premio = PREMIOS_RACHA[n - 1];
  return { perfil: { ...perfil, dolares: (perfil.dolares || 0) + premio, racha: { fecha: hoy, n } }, premio, dia: n, nuevo: true };
}
