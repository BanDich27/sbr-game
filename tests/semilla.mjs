// Semilla fija global para `npm test` (se carga con `node --import`): las simulaciones de IA/combate usan Math.random
// y sin semilla los tests fallaban al azar en CI. Un test puede fijar su propia semilla después y la sustituye.
let seed = 20261201;
Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
