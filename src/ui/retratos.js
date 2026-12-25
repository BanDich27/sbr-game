// Retratos de los corredores (public/retratos, generados con scripts/retratos.mjs a partir de los modelos del juego).
import { paletaDe } from '../render/vfx.js';
import { getRacer } from '../data/racers.js';
const BASE = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || './';
export const retratoDe = id => `${BASE}retratos/${id}.webp`;
const hx = c => '#' + c.toString(16).padStart(6, '0'), pal = new Map();
export const coloresDe = id => { if (!pal.has(id)) { const d = getRacer(id), p = paletaDe(d?.stand || d?.tecnica); pal.set(id, [hx(p[0]), hx(p[2])]); } return pal.get(id); };
export const cara = (id, tam = 30, extra = '') => { const [a, b] = coloresDe(id); return `<i class="cara" style="width:${tam}px;height:${tam}px;background:radial-gradient(circle at 50% 30%,${a},${b});${extra}"><img alt="" src="${retratoDe(id)}"></i>`; };
