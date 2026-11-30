// U1: trajes cosméticos. `alternativo` = paleta de contraste derivada del color de ropa del corredor; `dorado` = camisa dorada.
import { RACERS } from './racers.js';
export const PRECIOS = { alternativo: 600, dorado: 2500 };
export const RANGO_DORADO = 4;
export const TRAJES = ['clasico', 'alternativo', 'dorado'];
export const NOMBRE_TRAJE = { clasico: 'Clásico', alternativo: 'Alternativo', dorado: 'Dorado' };
const rgb = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255], hex = ([r, g, b]) => (r << 16) | (g << 8) | b;
function rotar(h, grados) { // rotación de tono simple (HSL)
  let [r, g, b] = rgb(h).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), t = 0;
  if (d) t = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  t = ((t * 60 + grados) % 360 + 360) % 360; s = Math.max(s, 0.45);
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((t / 60) % 2 - 1)), m = l - c / 2;
  const [a, bb, cc] = t < 60 ? [c, x, 0] : t < 120 ? [x, c, 0] : t < 180 ? [0, c, x] : t < 240 ? [0, x, c] : t < 300 ? [x, 0, c] : [c, 0, x];
  return hex([a + m, bb + m, cc + m].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)));
}
export const VESTUARIO = Object.fromEntries(RACERS.map(d => {
  const base = d.look.ropa, alt = rotar(base, 150);
  return [d.id, { alternativo: { camisa: alt, mangas: alt, pantalon: 0x2a2a3a, botas: 0x3a2418 }, dorado: { camisa: 0xd4af37, mangas: 0xd4af37, pantalon: 0x1c1c26, botas: 0x5a3a10 } }];
}));
// Variante de render para (id, traje); clásico = sin variante.
export const varianteDe = (id, traje) => (traje && traje !== 'clasico' && Object.hasOwn(VESTUARIO, id) ? VESTUARIO[id][traje] : undefined);
