// CC7: tiempos de medalla por etapa (s) = media de la IA en Normal × 1.10 / 1.0 / 0.93. Generado por scripts/tiempos-medallas.mjs.
export const MEDALLAS_TIEMPO = { "1": { "bronce": 110, "plata": 100, "oro": 93 }, "2": { "bronce": 115, "plata": 105, "oro": 97 }, "3": { "bronce": 122, "plata": 111, "oro": 103 }, "4": { "bronce": 115, "plata": 104, "oro": 97 }, "5": { "bronce": 106, "plata": 97, "oro": 90 }, "6": { "bronce": 114, "plata": 104, "oro": 96 }, "7": { "bronce": 102, "plata": 93, "oro": 87 }
};
// → 'oro' | 'plata' | 'bronce' | null. `factor` escala los tiempos (Carrera rápida: largo del tramo / largo de la etapa).
export function medallaDeTiempo(etapa, t, factor = 1) { const m = MEDALLAS_TIEMPO[etapa]; if (!m || !(t > 0)) return null; return t <= m.oro * factor ? 'oro' : t <= m.plata * factor ? 'plata' : t <= m.bronce * factor ? 'bronce' : null; }
export const ESTRELLAS = { oro: '★★★', plata: '★★☆', bronce: '★☆☆' };

