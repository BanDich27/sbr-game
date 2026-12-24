// Etapa fija para las pruebas de geometría (bandas, relieve, campo, Mandom): así el diseño de los mapas puede cambiar sin tocar los tests.
export const ETAPA_PRUEBA = {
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
};
