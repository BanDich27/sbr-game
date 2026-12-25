// Roster de corredores (datos puros, sin Three.js). Fuente única de verdad.
// Colores en hex. stats: 0..1 (velocidad punta, resistencia, manejo).
// stand: id en stands.js o null. tecnica: habilidad sin Stand (ver docs/specs/stands.md).
// look: piezas para la factoría de personajes (docs/specs/toon-characters.md).

export const RACERS = [
  {
    id: 'johnny', nombre: 'Johnny Joestar', dorsal: 'A-1',
    stats: { velocidad: 0.7, resistencia: 0.7, manejo: 0.8 },
    stand: 'tusk', tecnica: null,
    caballo: { nombre: 'Slow Dancer', color: 0xb07a3a, crin: 0xf2e2c0, patron: 'appaloosa' },
    look: { piel: 0xf3c9a0, ropa: 0x9cc4e4, acento: 0xf08cc0, pelo: 0xf0dc90,
      sombrero: 'gorro_estrellas', pose: 'brazo', accesorios: ['herradura'] },
  },
  {
    id: 'gyro', nombre: 'Gyro Zeppeli', dorsal: 'B-1',
    stats: { velocidad: 0.8, resistencia: 0.7, manejo: 0.7 },
    stand: 'ball_breaker', tecnica: null,
    caballo: { nombre: 'Valkyrie', color: 0x2a1c14, crin: 0x111111, lucero: true, crinEstilo: 'larga' },
    look: { piel: 0xe8b98c, ropa: 0x6a7a9a, acento: 0x2a9a8a, pelo: 0xe8b850,
      sombrero: 'gyro', pose: 'esfera', accesorios: ['esferas_cinturon', 'dientes_oro'] },
  },
  {
    id: 'diego', nombre: 'Diego Brando', dorsal: 'C-1',
    stats: { velocidad: 0.78, resistencia: 0.66, manejo: 0.8 },
    stand: 'scary_monsters', tecnica: null,
    caballo: { nombre: 'Silver Bullet', color: 0xd8d8e0, crin: 0x8890a0, calcetines: true, fino: true },
    look: { piel: 0xf5d2b0, ropa: 0x6ac0c8, acento: 0x5ab0b8, pelo: 0xf0d070,
      sombrero: 'casco_jockey', pose: 'felina', accesorios: ['latigo', 'botas_altas'] },
  },
  {
    id: 'mountain_tim', corto: 'Tim', nombre: 'Mountain Tim', dorsal: 'D-1',
    stats: { velocidad: 0.65, resistencia: 0.8, manejo: 0.7 },
    stand: 'oh_lonesome_me', tecnica: null,
    caballo: { nombre: 'Caballo de Tim', color: 0x7a4a24, crin: 0x2a1a0c, patron: 'pio' },
    look: { piel: 0xe0b08a, ropa: 0x8a8a80, acento: 0xd8a040, pelo: 0xc8a860,
      pose: 'lazo', sombrero: 'vaquero', accesorios: ['lazo'] },
  },
  {
    id: 'sandman', nombre: 'Sandman', dorsal: 'E-1',
    stats: { velocidad: 0.6, resistencia: 0.9, manejo: 0.9 },
    stand: null, tecnica: 'carrera_a_pie',
    caballo: null, // corre a pie: modelo sin caballo
    look: { piel: 0xc07850, ropa: 0x8a2020, acento: 0x90c8a0, pelo: 0x1a1010,
      pose: 'arena', sombrero: 'pluma', accesorios: [] },
  },
  {
    id: 'hot_pants', corto: 'Hot Pants', nombre: 'Hot Pants', dorsal: 'F-1',
    stats: { velocidad: 0.8, resistencia: 0.82, manejo: 0.8 },
    stand: 'cream_starter', tecnica: null,
    caballo: { nombre: 'Caballo de Hot Pants', color: 0xf0e8dc, crin: 0xc0b0a0, crinEstilo: 'trenzada' },
    look: { modelo: 'mujer', piel: 0xf3cfb0, ropa: 0xc0408a, acento: 0xe8c030, pelo: 0xd090d0,
      pose: 'spray', sombrero: 'casco_plumas', accesorios: ['spray', 'cruces_rosas', 'bufanda'] },
  },
  {
    id: 'wekapipo', nombre: 'Wekapipo', dorsal: 'G-1',
    stats: { velocidad: 0.7, resistencia: 0.7, manejo: 0.75 },
    stand: null, tecnica: 'wrecking_ball',
    caballo: { nombre: 'Caballo de Wekapipo', color: 0x4a3020, crin: 0x1a1008, calcetines: true },
    look: { piel: 0xe0b48c, ropa: 0xe0d070, acento: 0xe06020, pelo: 0xd8c8a0,
      pose: 'bola', sombrero: 'bombin', accesorios: ['esferas_acero'] },
  },
  {
    id: 'magent', nombre: 'Magent Magent', dorsal: 'H-1',
    stats: { velocidad: 0.8, resistencia: 0.8, manejo: 0.75 },
    stand: 'twentieth_century_boy', tecnica: null,
    caballo: { nombre: 'Caballo de Magent', color: 0x5a3a2a, crin: 0x222222, lucero: true },
    look: { piel: 0xe8c0a0, ropa: 0x6a2040, acento: 0xe0a0c0, pelo: 0x3a1a20,
      pose: 'guardia', sombrero: 'cresta', accesorios: ['traje_magent'] },
  },
  {
    id: 'pocoloco', nombre: 'Pocoloco', dorsal: 'I-1',
    stats: { velocidad: 0.7, resistencia: 0.6, manejo: 0.65 },
    stand: 'hey_ya', tecnica: null,
    caballo: { nombre: 'Caballo de Pocoloco', color: 0xc08a50, crin: 0xf0e0a0, patron: 'pio' },
    look: { piel: 0x6a4020, ropa: 0xe0b030, acento: 0xb08010, pelo: 0x1a1010,
      pose: 'alegre', sombrero: 'vaquero_ancho', accesorios: [] },
  },
  {
    id: 'norisuke', nombre: 'Norisuke Higashikata', dorsal: 'J-1',
    stats: { velocidad: 0.7, resistencia: 0.8, manejo: 0.85 },
    stand: null, tecnica: 'veterano',
    caballo: { nombre: 'Caballo de Norisuke', color: 0x2a2a2a, crin: 0xdddddd, lucero: true, crinEstilo: 'larga' },
    look: { piel: 0xf0c8a0, ropa: 0x4a7a9a, acento: 0xd0d0d0, pelo: 0xd8d8d8,
      pose: 'sereno', sombrero: 'kasa', accesorios: [] },
  },
  {
    // Directiva 2026-11-29: Valentine corre (jugable e IA). Sin dorsal oficial: 'P-1' (Presidente).
    id: 'valentine', corto: 'Valentine', nombre: 'Funny Valentine', dorsal: 'P-1',
    stats: { velocidad: 0.75, resistencia: 0.75, manejo: 0.75 },
    stand: 'd4c', tecnica: null,
    caballo: { nombre: 'Caballo presidencial', color: 0xf4f0e8, crin: 0xe8d070, crinEstilo: 'larga' },
    look: { piel: 0xf5d6b8, ropa: 0xe090c8, acento: 0xa050b0, pelo: 0xe8d890,
      pose: 'presidente', sombrero: 'rizos_valentine', accesorios: [] },
  },
];

// Antagonistas que NO corren: aparecen como peligros de etapa (ver stages).
export const ANTAGONISTAS = [
  { id: 'ringo', nombre: 'Ringo Roadagain', stand: 'mandom' },
  { id: 'blackmore', nombre: 'Blackmore', stand: 'catch_the_rainbow' },
];

export const getRacer = id => RACERS.find(r => r.id === id);
