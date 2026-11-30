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
    look: { piel: 0xf3c9a0, ropa: 0x2b3a8c, acento: 0xf2d43a, pelo: 0xf2d43a,
      sombrero: 'gorro_estrellas', pose: 'brazo', accesorios: ['estrellas_gorro', 'chaparreras', 'herradura'] },
  },
  {
    id: 'gyro', nombre: 'Gyro Zeppeli', dorsal: 'B-1',
    stats: { velocidad: 0.8, resistencia: 0.7, manejo: 0.7 },
    stand: 'ball_breaker', tecnica: null,
    caballo: { nombre: 'Valkyrie', color: 0x2a1c14, crin: 0x111111, lucero: true, crinEstilo: 'larga' },
    look: { piel: 0xe8b98c, ropa: 0x2e7d4f, acento: 0xd4af37, pelo: 0xf0e070,
      sombrero: 'gyro', pose: 'esfera', accesorios: ['esferas_cinturon', 'dientes_oro', 'coleta'] },
  },
  {
    id: 'diego', nombre: 'Diego Brando', dorsal: 'C-1',
    stats: { velocidad: 0.78, resistencia: 0.6, manejo: 0.8 },
    stand: 'scary_monsters', tecnica: null,
    caballo: { nombre: 'Silver Bullet', color: 0xd8d8e0, crin: 0x8890a0, calcetines: true, fino: true },
    look: { piel: 0xf5d2b0, ropa: 0xf0f0f0, acento: 0xc0182a, pelo: 0xf2d43a,
      sombrero: 'casco_jockey', pose: 'felina', accesorios: ['latigo', 'botas_altas'] },
  },
  {
    id: 'mountain_tim', nombre: 'Mountain Tim', dorsal: 'D-1',
    stats: { velocidad: 0.65, resistencia: 0.8, manejo: 0.7 },
    stand: 'oh_lonesome_me', tecnica: null,
    caballo: { nombre: 'Caballo de Tim', color: 0x7a4a24, crin: 0x2a1a0c, patron: 'pio' },
    look: { piel: 0xe0b08a, ropa: 0x8a5a2b, acento: 0xe0c080, pelo: 0x2a1a0c,
      pose: 'lazo', sombrero: 'vaquero', accesorios: ['lazo', 'chaleco_flecos', 'bigote', 'panuelo'] },
  },
  {
    id: 'sandman', nombre: 'Sandman', dorsal: 'E-1',
    stats: { velocidad: 0.6, resistencia: 1.0, manejo: 0.9 },
    stand: null, tecnica: 'carrera_a_pie',
    caballo: null, // corre a pie: modelo sin caballo
    look: { piel: 0x9a5a34, ropa: 0xc89a5a, acento: 0x3aa0a0, pelo: 0x1a1010,
      pose: 'arena', sombrero: 'pluma', accesorios: ['pelo_largo', 'collar', 'peto_sandman'] },
  },
  {
    id: 'hot_pants', nombre: 'Hot Pants', dorsal: 'F-1',
    stats: { velocidad: 0.7, resistencia: 0.75, manejo: 0.75 },
    stand: 'cream_starter', tecnica: null,
    caballo: { nombre: 'Caballo de Hot Pants', color: 0xf0e8dc, crin: 0xc0b0a0, crinEstilo: 'trenzada' },
    look: { modelo: 'mujer', piel: 0xf3cfb0, ropa: 0xd86aa8, acento: 0xffffff, pelo: 0xe8c070,
      pose: 'spray', sombrero: 'casco_plumas', accesorios: ['spray', 'cruces_rosas'] },
  },
  {
    id: 'wekapipo', nombre: 'Wekapipo', dorsal: 'G-1',
    stats: { velocidad: 0.7, resistencia: 0.7, manejo: 0.75 },
    stand: null, tecnica: 'wrecking_ball',
    caballo: { nombre: 'Caballo de Wekapipo', color: 0x4a3020, crin: 0x1a1008, calcetines: true },
    look: { piel: 0xe0b48c, ropa: 0x3a3a5a, acento: 0x9a9aa8, pelo: 0x1a1a1a,
      pose: 'bola', sombrero: 'bombin', accesorios: ['bigote', 'esferas_acero', 'galones'] },
  },
  {
    id: 'magent', nombre: 'Magent Magent', dorsal: 'H-1',
    stats: { velocidad: 0.65, resistencia: 0.7, manejo: 0.6 },
    stand: 'twentieth_century_boy', tecnica: null,
    caballo: { nombre: 'Caballo de Magent', color: 0x5a3a2a, crin: 0x222222, lucero: true },
    look: { piel: 0xe8c0a0, ropa: 0x6a2a8a, acento: 0x20d0d0, pelo: 0x222222,
      pose: 'guardia', sombrero: 'cresta', accesorios: ['gafas_sol', 'traje_magent'] },
  },
  {
    id: 'pocoloco', nombre: 'Pocoloco', dorsal: 'I-1',
    stats: { velocidad: 0.75, resistencia: 0.65, manejo: 0.65 },
    stand: 'hey_ya', tecnica: null,
    caballo: { nombre: 'Caballo de Pocoloco', color: 0xc08a50, crin: 0xf0e0a0, patron: 'pio' },
    look: { piel: 0x8a5030, ropa: 0xf08a20, acento: 0x20a050, pelo: 0x1a1010,
      pose: 'alegre', sombrero: 'vaquero_ancho', accesorios: ['sonrisa', 'chaleco_pocoloco'] },
  },
  {
    id: 'norisuke', nombre: 'Norisuke Higashikata', dorsal: 'J-1',
    stats: { velocidad: 0.7, resistencia: 0.8, manejo: 0.85 },
    stand: null, tecnica: 'veterano',
    caballo: { nombre: 'Caballo de Norisuke', color: 0x2a2a2a, crin: 0xdddddd, lucero: true, crinEstilo: 'larga' },
    look: { piel: 0xf0c8a0, ropa: 0x204070, acento: 0xd0d0d0, pelo: 0xdddddd,
      pose: 'sereno', sombrero: 'kasa', accesorios: ['barba', 'haori'] },
  },
  {
    // Directiva 2026-11-29: Valentine corre (jugable e IA). Sin dorsal oficial: 'P-1' (Presidente).
    id: 'valentine', nombre: 'Funny Valentine', dorsal: 'P-1',
    stats: { velocidad: 0.75, resistencia: 0.75, manejo: 0.75 },
    stand: 'd4c', tecnica: null,
    caballo: { nombre: 'Caballo presidencial', color: 0xf4f0e8, crin: 0xe8d070, crinEstilo: 'larga' },
    look: { piel: 0xf5d6b8, ropa: 0x1e3a8a, acento: 0xc0182a, pelo: 0xf0d878,
      pose: 'presidente', sombrero: 'rizos_valentine', accesorios: ['chorrera', 'hombreras', 'bandera_capa'] },
  },
];

// Antagonistas que NO corren: aparecen como peligros de etapa (ver stages).
export const ANTAGONISTAS = [
  { id: 'ringo', nombre: 'Ringo Roadagain', stand: 'mandom' },
  { id: 'blackmore', nombre: 'Blackmore', stand: 'catch_the_rainbow' },
];

export const getRacer = id => RACERS.find(r => r.id === id);
