// W3: racha de adelantamientos (distinta de src/racha.js, la racha diaria). Función pura.
// Ventana de 8 s: nivel = adelantamientos en la ventana − 1 (máx. 3): 2 → ¡DOBLE! (1), 3 → ¡TRIPLE! (2), 4+ → ¡IMPARABLE! (3).
export const VENTANA = 8, NOMBRES = ['', '¡DOBLE!', '¡TRIPLE!', '¡IMPARABLE!'], PREMIO_NIVEL = 20, SPIN_ADELANTO = 0.015;
export const rachaInicial = () => ({ ts: [], nivel: 0, mejor: 0 });
// ev: 'adelanto' | 'golpe' | 'tick'. → { estado, subio (nivel nuevo > anterior), roto }
export function actualizarRacha(e, ev, t) {
  if (ev === 'golpe') return { estado: { ts: [], nivel: 0, mejor: e.mejor }, subio: false, roto: e.nivel > 0 };
  const ts = e.ts.filter(x => t - x <= VENTANA); if (ev === 'adelanto') ts.push(t);
  const nivel = Math.min(3, Math.max(0, ts.length - 1));
  return { estado: { ts, nivel, mejor: Math.max(e.mejor, nivel) }, subio: nivel > e.nivel, roto: false };
}
export const premioRacha = mejor => PREMIO_NIVEL * Math.min(3, Math.max(0, mejor | 0));
