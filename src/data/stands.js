// Los 10 Stands del juego (datos puros). Mecánicas detalladas en docs/specs/stands.md.
// tipo: 'activo' (tecla E / IA), 'pasivo', 'peligro' (zona de etapa de un antagonista).
// efecto: primitivas del StandSystem: speedMult, staminaRestore, stun, invuln, projectile, pull, swap, rewind, zone.
// visual: color principal, color de aura y forma del Stand (para render/stands).

// J4: roles (docs/specs/roles-stands.md). Icono = carácter de texto dibujado en un círculo del color del rol.
export const ROLES = {
  distancia: { nombre: 'Distancia', icono: '◎', color: '#3a8ee0' },
  melee: { nombre: 'Cuerpo a cuerpo', icono: '✖', color: '#e04040' },
  defensivo: { nombre: 'Defensivo', icono: '⬢', color: '#40b060' },
  apoyo: { nombre: 'Apoyo', icono: '✚', color: '#e0b020' },
  control: { nombre: 'Control', icono: '↻', color: '#a050d0' },
};
export const STANDS = {
  tusk: {
    nombre: 'Tusk', rol: 'distancia', usuario: 'johnny', tipo: 'activo', cooldown: 13,
    // El Act sube con el progreso de la carrera: 0-25% Act1 ... 75-100% Act4.
    efecto: { tipo: 'projectile', stun: 1.0, porAct: [1.0, 1.4, 1.8, 3.0], rebotePorAct: [0, 1, 2, 1] },
    visual: { color: 0xf08ac0, aura: 0xffd0ff, forma: 'criatura_pequena' },
  },
  ball_breaker: {
    nombre: 'Ball Breaker', rol: 'distancia', usuario: 'gyro', tipo: 'activo', cooldown: 12,
    efecto: { tipo: 'projectile', stun: 1.5, speedMult: 1.3, duracion: 2, bumeran: true },
    visual: { color: 0xd4af37, aura: 0xfff2a0, forma: 'esfera_dorada' },
  },
  scary_monsters: {
    nombre: 'Scary Monsters', nombreE: 'Zarpazo', rol: 'melee', usuario: 'diego', tipo: 'activo', cooldown: 6,
    efecto: { tipo: 'melee', alcance: 7, cono: 1.0, stun: 0.9, empuje: 4, embestida: 22 },
    visual: { color: 0x3a98b8, aura: 0xa0f0ff, forma: 'dinosaurio' },
  },
  oh_lonesome_me: {
    q: 1, // JS1: Q = Lazo
    nombre: 'Oh! Lonesome Me', nombreE: 'Desmontar', rol: 'melee', usuario: 'mountain_tim', tipo: 'activo', cooldown: 9,
    efecto: { tipo: 'melee', alcance: 9, cono: 0.9, stun: 1.2, embestida: 20 },
    visual: { color: 0xc08a40, aura: 0xffe0a0, forma: 'cuerda_troceada' },
  },
  cream_starter: {
    nombre: 'Cream Starter', nombreE: 'Curar', rol: 'defensivo', usuario: 'hot_pants', tipo: 'activo', cooldown: 15,
    efecto: { tipo: 'staminaRestore', cantidad: 0.5, speedMult: 1.2, duracion: 2.5, estela: { n: 3 }, chorro: { r: 20, n: 2, stun: 0.7 }, ia: { chorro: null } }, // balance: Curar da también un empujón
    visual: { color: 0xd8b038, aura: 0xffc0e0, forma: 'spray_carne' },
  },
  hey_ya: {
    q: 1, // JS1: Q = Mira esa piedra
    nombre: 'Hey Ya!', nombreE: '¡Tú puedes!', rol: 'apoyo', usuario: 'pocoloco', tipo: 'activo', cooldown: 10,
    // Suerte: aleatorio con sesgo positivo. Pasivo: +probabilidad de bonificaciones.
    efecto: { tipo: 'speedMult', opciones: [1.15, 1.3, 1.6], pesos: [0.5, 0.35, 0.15], duracion: 3, iman: { r: 7, t: 3 } },
    visual: { color: 0xa8d040, aura: 0xfff080, forma: 'animador_pequeno' },
  },
  twentieth_century_boy: {
    nombre: '20th Century Boy', nombreE: 'Armadura', rol: 'defensivo', usuario: 'magent', tipo: 'activo', cooldown: 12,
    efecto: { tipo: 'invuln', duracion: 1.2, speedMult: 0.85, coste: 0.05, refleja: true, onda: { r: 10, stun: 0.7 }, ia: { speedMult: 0.4, onda: { r: 6, stun: 0.4 } } }, // ya no te clava en el sitio: aguantas y al abrirse suelta una onda (más fuerte si has bloqueado algo)
    visual: { color: 0x4a62c8, aura: 0x20d0d0, forma: 'armadura' },
  },
  d4c: {
    // Habilidad de corredor (directiva 2026-11-29): "salto entre mundos". Intercambia posición
    // (t, x, z, heading) con el rival inmediatamente delante si está a <= alcance; ambos conservan
    // su velocidad; Valentine queda invuln durante 'invuln' s. El rival intercambiado: stun 0.5 s.
    nombre: 'D4C', nombreE: 'Entre mundos', rol: 'control', usuario: 'valentine', tipo: 'activo', cooldown: 16,
    efecto: { tipo: 'swap', alcance: 30, invuln: 1.0, stunRival: 0.5 },
    visual: { color: 0x9cd6ee, aura: 0xe0f0ff, forma: 'conejo_humanoide' },
  },
  mandom: {
    nombre: 'Mandom', rol: 'control', usuario: 'ringo', tipo: 'peligro',
    efecto: { tipo: 'rewind', segundos: 6 },
    visual: { color: 0xc0607a, aura: 0xc0c0ff, forma: 'reloj' },
  },
  catch_the_rainbow: {
    nombre: 'Catch the Rainbow', rol: 'control', usuario: 'blackmore', tipo: 'peligro',
    efecto: { tipo: 'zone', subtipo: 'gotas_suspendidas', speedMult: 0.5, duracion: 1 },
    visual: { color: 0x80c0ff, aura: 0xd0e8ff, forma: 'gotas' },
  },
};

// Técnicas sin Stand (corredores sin Stand del Top 10).
export const TECNICAS = {
  carrera_a_pie: { nombre: 'Carrera a pie', rol: 'distancia', tipo: 'pasivo', efecto: { resistenciaMult: 0.95, terrenoIgnorado: true } },
  wrecking_ball: { nombre: 'Wrecking Ball', rol: 'distancia', tipo: 'activo', cooldown: 11, efecto: { tipo: 'projectile', stun: 0.5, manejoMult: 0.3, duracion: 2.5, rebote: 1 } },
  veterano: { nombre: 'Rebufo del veterano', rol: 'apoyo', tipo: 'pasivo', efecto: { rebufoMult: 1.15, distancia: 8 } },
};

// H1/H3 (docs/specs/moveset.md): movimientos 2 y 3 (teclas Q/F, cooldown propio) y definitivo (G, gasta Spin).
// mov = { nombre, cooldown, efecto }. El movimiento 1 (E) es el `efecto`/`cooldown` de nivel superior.
const mv = (nombre, cooldown, efecto) => ({ nombre, cooldown, efecto });
const MOVS = {
  tusk: [[mv('Ráfaga de uñas', 12, { tipo: 'projectile', n: 3, abanico: 0.15, stun: 0.6 }), mv('Agujero giratorio', 14, { tipo: 'speedMult', speedMult: 1.2, duracion: 2.5, iman: { r: 9, t: 4 }, ondaYa: { r: 7, stun: 0.5 }, ia: { ondaYa: null } })], mv('Rotación infinita', 0, { tipo: 'projectile', stun: 3, homing: true, alcance: 400, rebote: 4, cadena: true, turbo: 2, ia: { rebote: 0, turbo: 0, stun: 2.4 } })],
  ball_breaker: [[mv('Doble esfera', 11, { tipo: 'projectile', n: 2, abanico: 0.1, stun: 0.8, manejoMult: 0.5, duracion: 2 }), mv('Rotación curativa', 16, { tipo: 'staminaRestore', cantidad: 0.25, orbita: { n: 2, t: 4 } })], mv('Ball Breaker', 0, { tipo: 'projectile', stun: 2.5, alcance: 120, speedMult: 1.3, duracion: 3, coloso: { t: 4.5, r: 3.6 }, ia: { stun: 1.8, duracion: 2, coloso: { t: 2.5, r: 2.8 } } })],
  scary_monsters: [[mv('Mordisco', 13, { tipo: 'melee', alcance: 5, cono: 0.8, stun: 1.4, roba: 0.15, embestida: 18 }), mv('Forma raptor', 14, { tipo: 'speedMult', speedMult: 1.3, duracion: 4, sinGastoResistencia: true, turnMult: 1.15, coste: 0.1, alcanceMelee: 1.3, arrolla: { r: 1.8, stun: 0.6 } })], mv('Mundo jurásico', 0, { tipo: 'speedMult', speedMult: 1.5, duracion: 6, sinGastoResistencia: true, stunMelee: 1.5, arrolla: { r: 2.6, stun: 0.9 }, pisoton: { cada: 1.3, r: 9, stun: 0.6 } })],
  oh_lonesome_me: [[mv('Lazo', 12, { tipo: 'pull', alcance: 40, duracion: 1.2, golpe: 0.6, tirachinas: 2 }), mv('Trocearse', 12, { tipo: 'invuln', duracion: 1.0 })], mv('Cuerda larga', 0, { tipo: 'pull', alcance: 110, duracion: 2.8, golpe: 1.0, tirachinas: 3, arrolla: { r: 2.6, stun: 0.8, t: 4 } })],
  cream_starter: [[mv('Sellar heridas', 14, { tipo: 'limpiar', invuln: 1.2 }), mv('Nube de carne', 16, { tipo: 'trampa', radio: 5, t: 5, manejoMult: 0.5, dur: 2.5 })], mv('Restauración total', 0, { tipo: 'staminaRestore', cantidad: 1.0, speedMult: 1.3, duracion: 4, turbo: 3, estela: { n: 8 }, ondaYa: { r: 13, stun: 0.9 } })],
  hey_ya: [[mv('Mira esa piedra', 12, { tipo: 'revelar', duracion: 8, iman: { r: 9, t: 8 }, turbo: 1, piedra: { alcance: 70, stun: 0.8, r: 6 }, ia: { piedra: null } }), mv('Ánimo', 14, { tipo: 'staminaRestore', cantidad: 0.3 })], mv('Golpe de suerte', 0, { tipo: 'speedMult', speedMult: 1.6, duracion: 4, suerte: true, ruleta: true })],
  twentieth_century_boy: [[mv('Armadura móvil', 12, { tipo: 'invuln', duracion: 1.0, speedMult: 0.6 }), mv('Contragolpe', 9, { tipo: 'invuln', duracion: 0.6, refleja: true, contra: 1.5, spin: 0.15, turbo: 1, onda: { r: 7, stun: 0.6 } })], mv('Muralla', 0, { tipo: 'invuln', duracion: 4, speedMult: 1.2, refleja: true, arrolla: { r: 2.8, stun: 1.0 }, onda: { r: 14, stun: 1.0 }, ia: { duracion: 3, speedMult: 1, arrolla: { r: 1.5, stun: 0.5 }, onda: { r: 6, stun: 0.5 } } })],
  d4c: [[mv('Otro yo', 13, { tipo: 'senuelo', duracion: 3, invuln: 0.6 }), mv('Pasar a otro mundo', 12, { tipo: 'fantasma', duracion: 1.5, turbo: 1, onda: { r: 7, stun: 0.6 } })], mv('Love Train', 0, { tipo: 'invuln', duracion: 5, speedMult: 1.25, refleja: true, arrolla: { r: 4.2, stun: 0.8 }, iman: { r: 8, t: 5 } })],
};
for (const [id, [extra, definitivo]] of Object.entries(MOVS)) Object.assign(STANDS[id], { extra, definitivo });
const MOVT = {
  wrecking_ball: [[mv('Bola doble', 13, { tipo: 'projectile', n: 2, abanico: 0.12, manejoMult: 0.3, duracion: 2 }), mv('Rebote', 12, { tipo: 'speedMult', speedMult: 1.2, duracion: 2, orbita: { n: 3, t: 4 } })], mv('Wrecking Ball máxima', 0, { tipo: 'projectile', n: 3, abanico: 0.2, stun: 1.2, manejoMult: 0.3, duracion: 3, rebote: 2, ondaYa: { r: 12, stun: 0.9 }, turbo: 2 })],
  carrera_a_pie: [[mv('Cuchilla de arena', 9, { tipo: 'projectile', stun: 0.6, manejoMult: 0.5, duracion: 2 }), mv('Zancada', 12, { tipo: 'speedMult', speedMult: 1.2, duracion: 2, ondaYa: { r: 6, stun: 0.4 } })], mv('Tormenta de arena', 0, { tipo: 'projectile', n: 5, abanico: 0.2, stun: 0.8, tornado: { t: 6, r: 8 } })],
  veterano: [[mv('Escolta', 12, { tipo: 'speedMult', speedMult: 1.15, duracion: 3, iman: { r: 8, t: 4 }, manada: { n: 2, t: 3.2, stun: 0.7 }, ia: { manada: null } }), mv('Respiro', 15, { tipo: 'staminaRestore', cantidad: 0.25, turbo: 1 })], mv('Cabalgata', 0, { tipo: 'speedMult', speedMult: 1.35, duracion: 5, sinGastoResistencia: true, turbo: 3, iman: { r: 10, t: 6 }, manada: { n: 8, t: 6, stun: 0.9 }, ia: { manada: null, arrolla: { r: 1.8, stun: 0.7 } } })],
};
for (const [id, [extra, definitivo]] of Object.entries(MOVT)) Object.assign(TECNICAS[id], { extra, definitivo });

// Qué hace cada poder, en una frase corta: se lee en el menú al elegir corredor y en la pausa. Orden: [E, Q, F].
export const EXPLICA = {
  tusk: ['Uña giratoria que rebota de rival en rival. Mejora con la carrera (4 Actos).', 'Abre un agujero: aparta a los de al lado, corres más y atrae herraduras.', 'Una uña imparable que salta de un rival a otro hasta cinco veces.'],
  ball_breaker: ['Bola de acero que vuelve a tu mano: si la recoges, recargas antes.', 'Recupera resistencia y dos bolas giran a tu alrededor como escudo.', 'Suelta una bola colosal que arrasa con todo. Corre por su surco.'],
  scary_monsters: ['Salta sobre el rival y dale un zarpazo.', 'Conviértete en raptor: más rápido y arrollas a quien toques.', 'Seis segundos de bestia: cada pisada hace temblar el suelo.'],
  oh_lonesome_me: ['Lánzate con la cuerda y desmonta al rival.', 'Engancha a uno de delante y sal disparado al llegar.', 'Lazo larguísimo: arrollas a todos los que pilles por el camino.'],
  cream_starter: ['Te cura y lanza un chorro de carne que pega al suelo a los de delante.', 'Suelta una nube que atrapa y ciega a quien te sigue.', 'Resistencia al máximo, turbo morado y onda que aparta a todos.'],
  hey_ya: ['Ánimos con suerte: pulsa cuando brille en verde.', 'Chuta una piedra que estalla en el rival de delante. Atrae herraduras.', 'Tira de la ruleta: cohete, herraduras, intocable o mala suerte para todos.'],
  twentieth_century_boy: ['Armadura: nada te toca y al abrirse suelta una onda. Bloquea para cargarla.', 'Contragolpe en el momento justo: devuelve el ataque y te da turbo.', 'Muralla: cuatro segundos arrollando a todo el mundo.'],
  d4c: ['Cámbiate de sitio con el rival de delante.', 'Pasa a otro mundo: atraviesas todo y reapareces con una onda.', 'Cinco segundos intocable: la desgracia cae sobre quien se acerque.'],
  wrecking_ball: ['Bola que descontrola al rival y rebota en otro.', 'Tres bolas giran a tu alrededor y golpean a quien se acerque.', 'Onda y tres bolas que rebotan sin parar.'],
  carrera_a_pie: ['Cuchilla de arena: le cuesta girar a quien le da.', 'Zancada: acelerón que aparta a los de al lado.', 'Levanta un tornado de arena que se traga a los de delante.'],
  veterano: ['Escolta: dos caballos fantasma te abren paso. Atrae herraduras.', 'Respiro: recuperas resistencia y sales con turbo.', 'Ocho caballos fantasma galopan contigo en cuña y arrollan a quien se cruce.'],
};
