// CC7: tiempos de medalla por etapa (s) = media de la IA en Normal × 1.10 / 1.0 / 0.93. Generado por scripts/tiempos-medallas.mjs.
export const MEDALLAS_TIEMPO = { "1": { "bronce": 103, "plata": 94, "oro": 87 }, "2": { "bronce": 115, "plata": 105, "oro": 98 }, "3": { "bronce": 131, "plata": 119, "oro": 111 }, "4": { "bronce": 117, "plata": 106, "oro": 99 }, "5": { "bronce": 102, "plata": 93, "oro": 86 }, "6": { "bronce": 121, "plata": 110, "oro": 102 }, "7": { "bronce": 100, "plata": 91, "oro": 85 }
};
// → 'oro' | 'plata' | 'bronce' | null. `factor` escala los tiempos (Carrera rápida: largo del tramo / largo de la etapa).
export function medallaDeTiempo(etapa, t, factor = 1) { const m = MEDALLAS_TIEMPO[etapa]; if (!m || !(t > 0)) return null; return t <= m.oro * factor ? 'oro' : t <= m.plata * factor ? 'plata' : t <= m.bronce * factor ? 'bronce' : null; }
export const ESTRELLAS = { oro: '★★★', plata: '★★☆', bronce: '★☆☆' };

