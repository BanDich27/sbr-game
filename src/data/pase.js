// V2: Pase de temporada (mes natural): 20 niveles que suben con la XP ganada ese mes.
export const NIVELES = 20;
export const xpNivel = n => 80 + Math.round(120 * (n - 1) / (NIVELES - 1)); // XP para pasar del nivel n-1 al n (80 → 200; ~2800 al mes, QA-73)
export const XP_ACUM = (() => { const a = []; let s = 0; for (let n = 1; n <= NIVELES; n++) { s += xpNivel(n); a.push(s); } return a; })();
// Premios: dólares (200-800); nivel 10 y 15 traje gratis del vestuario; nivel 20 traje dorado de pase.
export const PREMIOS = Array.from({ length: NIVELES }, (_, i) => {
  const n = i + 1;
  if (n === 10) return { traje: 'gyro:alternativo', texto: 'Traje alternativo de Gyro' };
  if (n === 15) return { traje: 'johnny:alternativo', texto: 'Traje alternativo de Johnny' };
  if (n === 20) return { traje: 'diego:dorado', texto: 'Traje dorado de Diego', dolares: 800 };
  const d = 200 + Math.round(600 * (n - 1) / (NIVELES - 1) / 50) * 50; return { dolares: d, texto: '$' + d };
});
