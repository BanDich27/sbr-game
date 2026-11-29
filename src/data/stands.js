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
