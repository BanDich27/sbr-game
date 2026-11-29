// P10: consejos contextuales. Puro: `siguienteConsejo(e, vistos)` devuelve el id del consejo a mostrar o null.
export const CONSEJOS = {
  sprint: 'Mantén Shift para esprintar. Púlsalo al compás de la pisada para gastar menos.',
  salto: '¡Espacio para saltar!',
  stand: 'E: tu Stand. Mantén para apuntar, suelta para disparar.',
  moves: 'Q y F son más movimientos. G con el Spin lleno: definitivo.',
  combate: 'V golpea, C bloquea, X + A/D esquiva.',
  pozo: 'Pasa despacio por el pozo para recuperar resistencia.',
};
// e: { tiempo, obstaculoBajo, rivalEnCono, standListo, usoE, rivalCerca, pozoCerca, stamina }
export function siguienteConsejo(e, vistos = []) {
  const v = id => !vistos.includes(id);
  if (v('sprint') && e.tiempo > 1 && e.tiempo < 30) return 'sprint';
  if (v('salto') && e.obstaculoBajo) return 'salto';
  if (v('stand') && e.rivalEnCono && e.standListo) return 'stand';
  if (v('moves') && e.usoE) return 'moves';
  if (v('combate') && e.rivalCerca) return 'combate';
  if (v('pozo') && e.pozoCerca && e.stamina < 0.4) return 'pozo';
  return null;
}
