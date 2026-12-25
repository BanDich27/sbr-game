// P10: consejos contextuales. Puro: `siguienteConsejo(e, vistos)` devuelve el id del consejo a mostrar o null.
export const CONSEJOS = {
  sprint: 'Mantén Shift para esprintar (gasta resistencia).',
  salto: '¡Espacio para saltar!',
  stand: 'E: tu poder. Pulsa con un rival marcado en el suelo y le disparas.',
  moves: 'Q es tu segundo poder. Cuando la F brille, ¡suelta el definitivo!',
  combate: 'Rival pegado: E o Q y tu Stand actúa solo.', // R8: V/C/X ya no existen en carrera (JS)
  rampa: 'Rampa: llega a tope (Shift) y vuela el barranco.',
  pozo: 'Pasa despacio por el pozo para recuperar resistencia.',
};
// R2: el consejo de E depende del rol del Stand (apoyo y defensa no disparan; el melee pide pegarse).
const STAND_ROL = {
  melee: 'E: tu Stand. Cuando un rival tenga la marca, pulsa y te lanzas a por él.',
  defensivo: 'E: tu Stand. Úsalo cuando te ataquen: aguanta y suelta una onda.',
  apoyo: 'E: tu Stand. No ataca: te cura, te da suerte y te enseña atajos.',
  control: 'E: tu Stand. Engaña al rival: cambia de sitio, esquiva o córtale el paso.',
};
// R3: E con mira pero sin disparo (D4C cambia de sitio, Oh! Lonesome Me lanza el lazo).
const STAND_APUNTA = {
  control: 'E: tu Stand. Pulsa para cambiarte de sitio con el rival más cercano.',
  melee: 'E: tu Stand. Pulsa para enganchar al rival más cercano.',
};
// R8: Stands cuyo E no encaja con el texto genérico de su rol.
const STAND_ID = { cream_starter: 'E: chorro de carne. Te cura y pega al suelo a los de delante.', hey_ya: 'E: ánimos con suerte. Q: chuta una piedra que estalla.', veterano: 'E: dos caballos fantasma te abren paso.' };
export function textoConsejo(id, rol, apunta, standId) { if (id !== 'stand') return CONSEJOS[id]; if (STAND_ID[standId]) return STAND_ID[standId]; return (apunta ? STAND_APUNTA[rol] : STAND_ROL[rol]) || CONSEJOS[id]; }
// e: { tiempo, obstaculoBajo, rivalEnCono, standListo, usoE, rivalCerca, pozoCerca, stamina }
export function siguienteConsejo(e, vistos = []) {
  const v = id => !vistos.includes(id);
  if (v('rampa') && e.rampaCerca) return 'rampa'; // BB5: una sola vez, en cualquier etapa
  if (v('sprint') && e.tiempo > 1 && e.tiempo < 30) return 'sprint';
  if (v('salto') && e.obstaculoBajo) return 'salto';
  if (v('stand') && e.rivalEnCono && e.standListo) return 'stand';
  if (v('moves') && e.usoE) return 'moves';
  if (v('combate') && e.rivalCerca) return 'combate';
  if (v('pozo') && e.pozoCerca && e.stamina < 0.4) return 'pozo';
  return null;
}

// JS8: banda de arranque con los 4 controles esenciales (teclas remapeadas). Puro.
export function textoArranque(teclas = {}, nombre = c => String(c).replace(/^Key/, '').replace('ShiftLeft', 'Shift').replace('Space', 'Espacio'), tactil = false) {
  if (tactil) return ['◀ ▶ girar', '⤒ saltar', 'Girar + ⤒ derrapar', '» esprintar'];
  const sal = nombre(teclas.salto || 'Space'); return ['W galopa', nombre(teclas.sprint || 'ShiftLeft') + ' esprinta', sal + ' salta', 'Girar + ' + sal + ' derrapa', nombre(teclas.stand || 'KeyE') + ' Stand'];
}
