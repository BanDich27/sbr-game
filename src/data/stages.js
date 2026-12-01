// Etapas (datos puros). Puntos de control [x, z] del trazado. Spec: docs/specs/stages.md.
// terreno.campo {vel,resist}: campo a través (opcional; por defecto según decor); rios [{t,largo,ancho}]; terreno.resistencia: multiplicador de gasto.
// peligro: id de stands.js (tipo 'peligro') o 'desprendimientos' (evento propio de Hazards) o null; zona: [t0, t1] del trazado donde actúa.
export const STAGES = [
  {
    id: 1, nombre: 'Etapa 1: Playa de San Diego', ancho: 14, escala: 1.5,
    zonas: [{ tipo: 'bandidos', t: 0.36, lado: 1, off: 50 }, { tipo: 'bandidos', t: 0.68, lado: -1, off: 60 }], // Y3
    puntos: [[0, 0], [0, 120], [60, 230], [170, 290], [290, 300], [390, 360], [420, 470],
      [350, 570], [230, 600], [110, 650], [60, 760], [120, 860], [240, 900]],
    suelo: 0xe0b878, cielo: 0xf2c98a, pista: 0xc9a56a,
    abierto: true, relieveFisico: true, sinCamino: true, largo: 1450, anchoMapa: 400, embudo: { desde: 0.88, ancho: 70 }, // N2: sin camino; ría hacia el mar, grieta del acantilado costero y palmeral; entrada final entre dunas altas
    obstaculos: [{ tipo: 'rio', t: 0.24, giro: -0.12, ancho: 18, puentes: [{ x: -110, ancho: 12 }], vados: [{ x: 30, ancho: 34 }, { x: 130, ancho: 26 }] },
      { tipo: 'barranco', t: 0.5, giro: 0.1, ancho: 24, hondo: 10, puentes: [{ x: -130, ancho: 12 }, { x: 25, ancho: 10 }, { x: 135, ancho: 12 }] },
      { tipo: 'bosque', t: 0.72, x: 60, r: 60 }],
    relieve: { colinas: [{ t: 0.15, lado: 1, off: 70, r: 35, h: 8 }, { t: 0.36, lado: -1, off: 80, r: 45, h: 10 }, { t: 0.62, lado: 1, off: 90, r: 40, h: 9 }, { t: 0.8, lado: -1, off: 75, r: 35, h: 8 }] },
    terreno: { resistencia: 1.0 }, decor: 'playa', peligro: null,
  },
  {
    id: 2, nombre: 'Etapa 2: Desierto de Arizona', ancho: 14, escala: 1.5,
    zonas: [{ tipo: 'desprendimiento', t: 0.4, lado: -1, off: 55 }, { tipo: 'desprendimiento', t: 0.65, lado: 1, off: 50 }, { tipo: 'tormentaArena', t: 0.62, lado: -1, off: 90 }], // Y3 (N2: fuera de la sierra y del cañón)
    puntos: [[0, 0], [0, 220], [-70, 400], [10, 540], [150, 600], [290, 570], [390, 660],
      [370, 820], [240, 900], [180, 1020]],
    suelo: 0xd9824a, cielo: 0xffb070, pista: 0xb86a3a,
    abierto: true, relieveFisico: true, sinCamino: true, largo: 1500, anchoMapa: 440, embudo: { desde: 0.86, ancho: 60 }, // N2: sin camino; cañón con 3 puentes, cordillera de mesas con garganta y puerto, segundo cañón y bosque de cactus; llegada por un cañón entre mesas
    obstaculos: [{ tipo: 'barranco', t: 0.25, giro: 0.12, ancho: 28, hondo: 14, saltos: [{ x: 70, ancho: 10 }], puentes: [{ x: -140, ancho: 12 }, { x: 10, ancho: 10 }, { x: 150, ancho: 12 }] },
      { tipo: 'bosque', t: 0.38, x: 90, r: 50 },
      { tipo: 'sierra', t: 0.52, giro: -0.08, fondo: 60, alto: 26, pasos: [{ x: -60, ancho: 24, alto: 0 }, { x: 120, ancho: 40, alto: 12 }] },
      { tipo: 'barranco', t: 0.72, giro: 0, ancho: 24, hondo: 10, puentes: [{ x: -100, ancho: 12 }, { x: 90, ancho: 12 }] }],
    relieve: { colinas: [{ t: 0.12, lado: -1, off: 80, r: 40, h: 20 }, { t: 0.4, lado: -1, off: 95, r: 55, h: 22 }, { t: 0.62, lado: -1, off: 85, r: 45, h: 18 }, { t: 0.8, lado: 1, off: 110, r: 60, h: 24 }] },
    terreno: { resistencia: 1.3 }, decor: 'desierto', peligro: 'desprendimientos', zona: [0.55, 0.8], jefe: 'sandman', jefeT: 0.45,
  },
  {
    id: 3, nombre: 'Etapa 3: Montañas Rocosas', ancho: 12, escala: 1.5,
    zonas: [{ tipo: 'desprendimiento', t: 0.45, lado: 1, off: 50 }, { tipo: 'rayos', t: 0.7, lado: -1, off: 70 }], // Y3
    puntos: [[0, 0], [0, 120], [90, 180], [110, 280], [20, 340], [0, 440], [100, 500], [130, 600],
      [40, 660], [20, 760], [110, 820], [150, 920], [80, 1000]],
    suelo: 0x5a8a4a, cielo: 0x9ac0e0, pista: 0x8a7a6a,
    abierto: true, relieveFisico: true, sinCamino: true, largo: 1550, anchoMapa: 440, embudo: { desde: 0.88, ancho: 50 }, // N2: sin camino; dos cordilleras con gargantas y puertos, torrente con puente y vado, pinar y desfiladero con puentes; desfiladero final
    obstaculos: [{ tipo: 'sierra', t: 0.22, giro: 0.1, fondo: 70, alto: 34, pasos: [{ x: -120, ancho: 26, alto: 0 }, { x: 70, ancho: 44, alto: 16 }] },
      { tipo: 'bosque', t: 0.33, x: -100, r: 60 },
      { tipo: 'rio', t: 0.42, giro: -0.12, ancho: 16, puentes: [{ x: -40, ancho: 12 }], vados: [{ x: 110, ancho: 30 }] },
      { tipo: 'sierra', t: 0.56, giro: 0, fondo: 64, alto: 36, pasos: [{ x: -150, ancho: 24, alto: 0 }, { x: -20, ancho: 40, alto: 18 }, { x: 140, ancho: 26, alto: 0 }] },
      { tipo: 'barranco', t: 0.74, giro: 0.1, ancho: 26, hondo: 14, puentes: [{ x: -90, ancho: 12 }, { x: 60, ancho: 10 }] }],
    relieve: { colinas: [{ t: 0.12, lado: -1, off: 70, r: 45, h: 26 }, { t: 0.33, lado: -1, off: 80, r: 50, h: 30 }, { t: 0.49, lado: -1, off: 85, r: 55, h: 28 }, { t: 0.66, lado: 1, off: 75, r: 45, h: 24 }] },
    terreno: { resistencia: 1.1 }, decor: 'montana', peligro: 'catch_the_rainbow', jefe: 'blackmore', jefeT: 0.66, zona: [0.35, 0.6],
  },
  {
    id: 4, nombre: 'Etapa 4: Grandes Llanuras', ancho: 18, escala: 1.5,
    zonas: [{ tipo: 'bandidos', t: 0.6, lado: -1, off: 55 }, { tipo: 'rayos', t: 0.8, lado: 1, off: 60 }, { tipo: 'estampida', t: 0.45, lado: 1, off: 60 }], // Y3
    puntos: [[0, 0], [0, 300], [60, 520], [200, 640], [380, 680], [520, 780], [560, 960]],
    suelo: 0x9ac050, cielo: 0xa0d0ff, pista: 0xa08a5a,
    abierto: true, relieveFisico: true, sinCamino: true, largo: 1500, anchoMapa: 440, embudo: { desde: 0.9, ancho: 80 },
    obstaculos: [{ tipo: 'barranco', t: 0.42, giro: -0.1, ancho: 26, hondo: 12, saltos: [{ x: 75, ancho: 10 }], puentes: [{ x: -150, ancho: 12 }, { x: -10, ancho: 10 }, { x: 140, ancho: 14 }] },
      { tipo: 'sierra', t: 0.64, giro: 0, fondo: 70, alto: 32, pasos: [{ x: -100, ancho: 26, alto: 0 }, { x: 120, ancho: 44, alto: 14 }] },
      { tipo: 'rio', t: 0.2, giro: 0.15, ancho: 16, puentes: [{ x: -120, ancho: 12 }, { x: 70, ancho: 10 }], vados: [{ x: 160, ancho: 30 }] },
      { tipo: 'bosque', t: 0.8, x: -40, r: 70 }], // N1d/N1e/N1f // N1a: etapa de prueba SIN CAMINO (eje recto interno e invisible; spec sin-camino.md)
    relieve: { colinas: [{ t: 0.07, lado: 1, off: 90, r: 50, h: 14 }, { t: 0.1, lado: -1, off: 110, r: 60, h: 18 }, { t: 0.55, lado: 1, off: 70, r: 45, h: 12 }, { t: 0.7, lado: -1, off: 100, r: 55, h: 16 }] },
    terreno: { resistencia: 0.9 }, decor: 'llanura', peligro: 'mandom', jefe: 'ringo', jefeT: 0.7, zona: [0.5, 0.52], eventos: [{ tipo: 'estampida', zona: [0.45, 0.65] }, { tipo: 'tren', zona: [0.25, 0.3] }],
  },
  {
    id: 5, nombre: 'Etapa 5: Río Misisipi', ancho: 16, escala: 1.5,
    zonas: [{ tipo: 'bandidos', t: 0.4, lado: 1, off: 45 }], // Y3
    puntos: [[0, 0], [0, 140], [-50, 260], [-20, 380], [70, 470], [60, 600], [-40, 700], [-30, 820], [60, 900], [160, 940]],
    suelo: 0x5a7a3a, cielo: 0xb8d8c0, pista: 0x7a6a4a,
    abierto: true, relieveFisico: true, sinCamino: true, largo: 1500, anchoMapa: 460, embudo: { desde: 0.88, ancho: 70 }, // N2: sin camino; brazo del río con puente y 2 vados, cipresal, el gran Misisipi (puentes largos y vado), zanja de la ciénaga con 3 pasarelas; llegada entre terraplenes
    obstaculos: [{ tipo: 'rio', t: 0.2, giro: 0.1, ancho: 22, barro: true, puentes: [{ x: -150, ancho: 12 }], vados: [{ x: -20, ancho: 30 }, { x: 120, ancho: 34 }] },
      { tipo: 'bosque', t: 0.34, x: 60, r: 70 },
      { tipo: 'rio', t: 0.5, giro: -0.06, ancho: 34, barro: true, puentes: [{ x: -90, ancho: 12 }, { x: 110, ancho: 14 }], vados: [{ x: 20, ancho: 28 }] },
      { tipo: 'barranco', t: 0.7, giro: 0.12, ancho: 22, hondo: 8, puentes: [{ x: -150, ancho: 10 }, { x: -40, ancho: 12 }, { x: 90, ancho: 10 }] }],
    relieve: { colinas: [{ t: 0.3, lado: 1, off: 70, r: 40, h: 6 }, { t: 0.62, lado: -1, off: 75, r: 45, h: 7 }] },
    terreno: { resistencia: 1.1 }, superficies: [{ tipo: 'barro', t: 0.15, lado: 1, off: 30, r: 22 }, { tipo: 'barro', t: 0.38, lado: -1, off: 34, r: 26 }, { tipo: 'barro', t: 0.62, lado: 1, off: 32, r: 20 }, { tipo: 'barro', t: 0.88, lado: -1, off: 30, r: 24 }], decor: 'pantano', peligro: null,
  },
  {
    id: 6, nombre: 'Etapa 6: Lago Michigan', ancho: 14, escala: 1.5,
    zonas: [{ tipo: 'desprendimiento', t: 0.5, lado: -1, off: 60 }, { tipo: 'rayos', t: 0.69, lado: 1, off: 120 }, { tipo: 'ventisca', t: 0.64, lado: -1, off: 80 }], // Y3 (N2: fuera de las sierras)
    puntos: [[0, 0], [0, 130], [70, 240], [200, 280], [310, 240], [390, 330], [380, 470], [290, 560], [160, 590], [60, 650], [40, 780], [100, 870]],
    suelo: 0xe8eef2, cielo: 0xcfe0f0, pista: 0xa8b4c0,
    abierto: true, relieveFisico: true, sinCamino: true, largo: 1500, anchoMapa: 440, embudo: { desde: 0.88, ancho: 60 }, // N2: sin camino; sierra nevada con puerto y garganta, río con puente y vado, pinar nevado, grieta helada con 3 puentes y segunda sierra; paso final entre laderas
    obstaculos: [{ tipo: 'sierra', t: 0.2, giro: -0.1, fondo: 66, alto: 30, pasos: [{ x: -130, ancho: 40, alto: 14 }, { x: 60, ancho: 24, alto: 0 }] },
      { tipo: 'rio', t: 0.38, giro: 0.08, ancho: 18, helado: true, puentes: [{ x: -60, ancho: 12 }], vados: [], grietas: [{ x: 100, ancho: 12 }, { x: -140, ancho: 9 }] },
      { tipo: 'bosque', t: 0.47, x: 50, r: 50 },
      { tipo: 'barranco', t: 0.56, giro: -0.12, ancho: 26, hondo: 12, saltos: [{ x: 40, ancho: 10 }], puentes: [{ x: -150, ancho: 12 }, { x: -20, ancho: 10 }, { x: 115, ancho: 14 }] },
      { tipo: 'sierra', t: 0.76, giro: 0.06, fondo: 60, alto: 30, pasos: [{ x: -80, ancho: 26, alto: 0 }, { x: 110, ancho: 40, alto: 14 }] }],
    relieve: { colinas: [{ t: 0.1, lado: 1, off: 80, r: 50, h: 18 }, { t: 0.45, lado: -1, off: 85, r: 55, h: 20 }, { t: 0.66, lado: 1, off: 80, r: 45, h: 16 }, { t: 0.84, lado: -1, off: 100, r: 40, h: 12 }] },
    terreno: { resistencia: 1.2 }, superficies: [{ tipo: 'hielo', t: 0.3, lado: 1, off: 100, r: 24 }, { tipo: 'hielo', t: 0.45, lado: 1, off: 32, r: 28 }, { tipo: 'hielo', t: 0.7, lado: -1, off: 30, r: 22 }], decor: 'invierno', peligro: null,
  },
  {
    id: 7, nombre: 'Etapa 7: Nueva York', ancho: 14, escala: 1.5,
    zonas: [{ tipo: 'carruaje', t: 0.4, lado: 1, off: 40 }, { tipo: 'carruaje', t: 0.7, lado: -1, off: 45 }], // Z3
    puntos: [[0, 0], [0, 160], [20, 180], [160, 180], [180, 200], [180, 360], [160, 380], [40, 380],
      [20, 400], [20, 560], [40, 580], [200, 580], [220, 600], [220, 760], [240, 780], [360, 780]],
    suelo: 0xa29c92, cielo: 0xe0c0d0, pista: 0x4a4542,
    abierto: true, relieveFisico: true, sinCamino: true, largo: 1500, anchoMapa: 400, embudo: { desde: 0.9, ancho: 30 }, // N2: sin camino; filas de manzanas de lado a lado (las calles son los pasos: avenidas anchas y callejones estrechos), canal con puentes y vado; llegada por la avenida final entre edificios
    obstaculos: [{ tipo: 'manzanas', t: 0.15, fondo: 60, calles: [{ x: -120, ancho: 22 }, { x: -10, ancho: 12 }, { x: 110, ancho: 24 }] },
      { tipo: 'rio', t: 0.3, giro: 0, ancho: 20, puentes: [{ x: -60, ancho: 14 }, { x: 100, ancho: 12 }], vados: [{ x: -150, ancho: 20 }] },
      { tipo: 'manzanas', t: 0.45, fondo: 70, calles: [{ x: -150, ancho: 20 }, { x: -40, ancho: 24 }, { x: 60, ancho: 12 }, { x: 150, ancho: 20 }] },
      { tipo: 'manzanas', t: 0.6, fondo: 60, calles: [{ x: -100, ancho: 24 }, { x: 20, ancho: 12 }, { x: 130, ancho: 22 }] },
      { tipo: 'manzanas', t: 0.75, fondo: 60, calles: [{ x: -70, ancho: 22 }, { x: 80, ancho: 24 }] }],
    relieve: {},
    terreno: { resistencia: 1.0 }, decor: 'ciudad', peligro: null, jefe: 'd4c', jefeT: 0.68, eventos: [{ tipo: 'carruajes', zona: [0.3, 0.9] }],
  },
];

// Clasificación general: puntos por puesto en cada etapa (11 corredores; del 9º en adelante, 0).
export const PUNTOS_ETAPA = [10, 8, 6, 5, 4, 3, 2, 1];
export const puntosPorPuesto = pos => PUNTOS_ETAPA[pos - 1] || 0;
