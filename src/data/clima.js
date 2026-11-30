// V6: clima determinista. Misisipi (id 5) siempre llueve; Llanuras (id 4) los días pares. (QA-75: los ids son 1-based)
export const llueve = (stage, fecha = 0) => stage.id === 5 || (stage.id === 4 && fecha % 2 === 0);
export const LLUVIA = { velCamino: 0.9 };
// Mezcla un color hex hacia gris (k 0..1)
export const gris = (hex, k) => { const c = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].map(v => Math.round(v * (1 - k) + 130 * k)); return (c[0] << 16) | (c[1] << 8) | c[2]; };
