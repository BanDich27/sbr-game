// N2: las 7 etapas son sin camino; los tests que siguen un trazado (bot que apunta a track.pts) usan esta pista con camino
// (copia de la etapa 1 de antes de N2: Catmull-Rom por puntos, relieve abierto y embudo).
export const PISTA_CAMINO = {
    id: 1, nombre: 'Etapa 1: Playa de San Diego', ancho: 14, escala: 1.5,
    zonas: [{ tipo: 'bandidos', t: 0.36, lado: 1, off: 50 }, { tipo: 'bandidos', t: 0.68, lado: -1, off: 60 }], // Y3
    puntos: [[0, 0], [0, 120], [60, 230], [170, 290], [290, 300], [390, 360], [420, 470],
      [350, 570], [230, 600], [110, 650], [60, 760], [120, 860], [240, 900]],
    suelo: 0xe0b878, cielo: 0xf2c98a, pista: 0xc9a56a,
    abierto: true, relieveFisico: true, embudo: { desde: 0.88, ancho: 70 }, // M3: dunas y acantilado costero; entrada final entre dunas altas
    relieve: { colinas: [{ t: 0.18, lado: 1, off: 70, r: 35, h: 8 }, { t: 0.35, lado: -1, off: 80, r: 45, h: 10 }, { t: 0.55, lado: 1, off: 90, r: 40, h: 9 }, { t: 0.72, lado: -1, off: 75, r: 35, h: 8 }], acantilados: [{ t0: 0.4, t1: 0.55, lado: 1, off: 55, alto: 8 }] },
    terreno: { resistencia: 1.0 }, decor: 'playa', peligro: null,
  };
