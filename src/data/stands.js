// Los 10 Stands del juego (datos puros). Mecánicas detalladas en docs/specs/stands.md.
// tipo: 'activo' (tecla E / IA), 'pasivo', 'peligro' (zona de etapa de un antagonista).
// efecto: primitivas del StandSystem: speedMult, staminaRestore, stun, invuln, projectile, pull, swap, rewind, zone.
// visual: color principal, color de aura y forma del Stand (para render/stands).

export const STANDS = {
  tusk: {
    nombre: 'Tusk', usuario: 'johnny', tipo: 'activo', cooldown: 8,
    // El Act sube con el progreso de la carrera: 0-25% Act1 ... 75-100% Act4.
    efecto: { tipo: 'projectile', stun: 1.0, porAct: [1.0, 1.4, 1.8, 3.0] },
    visual: { color: 0xf08ac0, aura: 0xffd0ff, forma: 'criatura_pequena', proyectil: 'una' },
  },
  ball_breaker: {
    nombre: 'Ball Breaker', usuario: 'gyro', tipo: 'activo', cooldown: 10,
    efecto: { tipo: 'projectile', stun: 1.5, speedMult: 1.3, duracion: 2 },
    visual: { color: 0xd4af37, aura: 0xfff2a0, forma: 'esfera_dorada', proyectil: 'esfera_acero' },
  },
  scary_monsters: {
    nombre: 'Scary Monsters', usuario: 'diego', tipo: 'activo', cooldown: 14,
    efecto: { tipo: 'speedMult', speedMult: 1.35, duracion: 5, sinGastoResistencia: true, turnMult: 0.7, coste: 0.1 },
    visual: { color: 0x3fa04a, aura: 0xb0ff80, forma: 'dinosaurio' },
  },
  oh_lonesome_me: {
    nombre: 'Oh! Lonesome Me', usuario: 'mountain_tim', tipo: 'activo', cooldown: 12,
    efecto: { tipo: 'pull', alcance: 40, duracion: 1.2 },
    visual: { color: 0xc08a40, aura: 0xffe0a0, forma: 'cuerda_troceada' },
  },
  cream_starter: {
    nombre: 'Cream Starter', usuario: 'hot_pants', tipo: 'activo', cooldown: 15,
    efecto: { tipo: 'staminaRestore', cantidad: 0.5 },
    visual: { color: 0xfff4e0, aura: 0xffc0e0, forma: 'spray_carne' },
  },
  hey_ya: {
    nombre: 'Hey Ya!', usuario: 'pocoloco', tipo: 'activo', cooldown: 10,
    // Suerte: aleatorio con sesgo positivo. Pasivo: +probabilidad de bonificaciones.
    efecto: { tipo: 'speedMult', opciones: [1.15, 1.3, 1.6], pesos: [0.5, 0.35, 0.15], duracion: 3 },
    visual: { color: 0x40c060, aura: 0xfff080, forma: 'animador_pequeno' },
  },
  twentieth_century_boy: {
    nombre: '20th Century Boy', usuario: 'magent', tipo: 'activo', cooldown: 12,
    efecto: { tipo: 'invuln', duracion: 1.5, speedMult: 0, coste: 0.05 },
    visual: { color: 0x707a90, aura: 0x20d0d0, forma: 'armadura' },
  },
  d4c: {
    // Habilidad de corredor (directiva 2026-11-29): "salto entre mundos". Intercambia posición
    // (t, x, z, heading) con el rival inmediatamente delante si está a <= alcance; ambos conservan
    // su velocidad; Valentine queda invuln durante 'invuln' s. El rival intercambiado: stun 0.5 s.
    nombre: 'D4C', usuario: 'valentine', tipo: 'activo', cooldown: 16,
    efecto: { tipo: 'swap', alcance: 30, invuln: 1.0, stunRival: 0.5 },
    visual: { color: 0x4a7ad0, aura: 0xe0f0ff, forma: 'conejo_humanoide' },
  },
  mandom: {
    nombre: 'Mandom', usuario: 'ringo', tipo: 'peligro',
    efecto: { tipo: 'rewind', segundos: 6 },
    visual: { color: 0x606060, aura: 0xc0c0ff, forma: 'reloj' },
  },
  catch_the_rainbow: {
    nombre: 'Catch the Rainbow', usuario: 'blackmore', tipo: 'peligro',
    efecto: { tipo: 'zone', subtipo: 'gotas_suspendidas', speedMult: 0.5, duracion: 1 },
    visual: { color: 0x80c0ff, aura: 0xd0e8ff, forma: 'gotas' },
  },
};

// Técnicas sin Stand (corredores sin Stand del Top 10).
export const TECNICAS = {
  carrera_a_pie: { nombre: 'Carrera a pie', tipo: 'pasivo', efecto: { resistenciaMult: 0.6, terrenoIgnorado: true } },
  wrecking_ball: { nombre: 'Wrecking Ball', tipo: 'activo', cooldown: 11, efecto: { tipo: 'projectile', manejoMult: 0.3, duracion: 2.5 } },
  veterano: { nombre: 'Rebufo del veterano', tipo: 'pasivo', efecto: { rebufoMult: 1.15, distancia: 8 } },
};

// H1/H3 (docs/specs/moveset.md): movimientos 2 y 3 (teclas Q/F, cooldown propio) y definitivo (G, gasta Spin).
// mov = { nombre, cooldown, efecto }. El movimiento 1 (E) es el `efecto`/`cooldown` de nivel superior.
const mv = (nombre, cooldown, efecto) => ({ nombre, cooldown, efecto });
const MOVS = {
  tusk: [[mv('Ráfaga de uñas', 12, { tipo: 'projectile', n: 3, abanico: 0.15, stun: 0.6 }), mv('Agujero giratorio', 14, { tipo: 'speedMult', speedMult: 1.2, duracion: 2.5 })], mv('Rotación infinita', 0, { tipo: 'projectile', stun: 3, homing: true, alcance: 400 })],
  ball_breaker: [[mv('Doble esfera', 11, { tipo: 'projectile', n: 2, abanico: 0.1, stun: 0.8, manejoMult: 0.5, duracion: 2 }), mv('Rotación curativa', 16, { tipo: 'staminaRestore', cantidad: 0.25 })], mv('Ball Breaker', 0, { tipo: 'projectile', stun: 2.5, alcance: 120, speedMult: 1.3, duracion: 3 })],
  scary_monsters: [[mv('Zarpazo', 6, { tipo: 'melee', alcance: 7, cono: 1.0, stun: 0.9 }), mv('Raptores', 13, { tipo: 'projectile', n: 3, abanico: 0.25, stun: 0.5 })], mv('Mundo jurásico', 0, { tipo: 'speedMult', speedMult: 1.5, duracion: 6, sinGastoResistencia: true })],
  oh_lonesome_me: [[mv('Desmontar', 9, { tipo: 'melee', alcance: 9, cono: 0.9, stun: 1.2 }), mv('Trocearse', 12, { tipo: 'invuln', duracion: 1.0 })], mv('Cuerda larga', 0, { tipo: 'pull', alcance: 80, duracion: 2.5 })],
  cream_starter: [[mv('Spray cegador', 9, { tipo: 'projectile', stun: 0.5, manejoMult: 0.5, duracion: 2.5 }), mv('Sellar heridas', 14, { tipo: 'invuln', duracion: 1.2 })], mv('Restauración total', 0, { tipo: 'staminaRestore', cantidad: 1.0, speedMult: 1.2, duracion: 4 })],
  hey_ya: [[mv('¡Tú puedes!', 14, { tipo: 'staminaRestore', cantidad: 0.3 }), mv('Mira esa piedra', 12, { tipo: 'speedMult', speedMult: 1.15, duracion: 3, sinGastoResistencia: true })], mv('Golpe de suerte', 0, { tipo: 'speedMult', speedMult: 1.6, duracion: 4 })],
  twentieth_century_boy: [[mv('Embestida', 8, { tipo: 'melee', alcance: 6, cono: 1.2, stun: 1.0 }), mv('Armadura móvil', 12, { tipo: 'invuln', duracion: 1.0, speedMult: 0.6 })], mv('Muralla', 0, { tipo: 'invuln', duracion: 3, speedMult: 1.0 })],
  d4c: [[mv('Bandera', 8, { tipo: 'melee', alcance: 9, cono: 0.8, stun: 0.8 }), mv('Otro yo', 13, { tipo: 'invuln', duracion: 1.0 })], mv('Love Train', 0, { tipo: 'invuln', duracion: 4, speedMult: 1.2 })],
};
for (const [id, [extra, definitivo]] of Object.entries(MOVS)) Object.assign(STANDS[id], { extra, definitivo });
const MOVT = {
  wrecking_ball: [[mv('Bola doble', 13, { tipo: 'projectile', n: 2, abanico: 0.12, manejoMult: 0.3, duracion: 2 }), mv('Rebote', 12, { tipo: 'speedMult', speedMult: 1.2, duracion: 2 })], mv('Wrecking Ball máxima', 0, { tipo: 'projectile', n: 3, abanico: 0.2, stun: 1.2, manejoMult: 0.3, duracion: 3 })],
  carrera_a_pie: [[mv('Cuchilla de arena', 9, { tipo: 'projectile', stun: 0.6, manejoMult: 0.5, duracion: 2 }), mv('Zancada', 12, { tipo: 'speedMult', speedMult: 1.2, duracion: 2 })], mv('Tormenta de arena', 0, { tipo: 'projectile', n: 5, abanico: 0.2, stun: 0.8 })],
  veterano: [[mv('Rebufo largo', 12, { tipo: 'speedMult', speedMult: 1.15, duracion: 3 }), mv('Respiro', 15, { tipo: 'staminaRestore', cantidad: 0.25 })], mv('Experiencia', 0, { tipo: 'speedMult', speedMult: 1.35, duracion: 4, sinGastoResistencia: true })],
};
for (const [id, [extra, definitivo]] of Object.entries(MOVT)) Object.assign(TECNICAS[id], { extra, definitivo });
