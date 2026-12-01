// V3: personalidades de la IA (multiplicadores sobre la dificultad; 1/ausente = neutro). La dificultad global sigue mandando.
// agresividad: × probabilidad de golpear; sprintInicio: false = no esprinta antes del 35 %; remate: esprinta siempre desde el 60 %;
// gastoSpin: false = guarda el Spin hasta el último 30 %; salto: siempre salta los obstáculos bajos; cauto: frena en curvas cerradas;
// desvioPartes: u máx. de desvío para recoger partes.
export const IA = {
  diego: { agresividad: 1.5 },
  gyro: { gastoSpin: false },
  sandman: { sprintInicio: false, remate: true },
  hot_pants: { salto: true },
  wekapipo: { salto: true },
  mountain_tim: { cauto: true },
  pocoloco: { desvioPartes: 25 },
  valentine: { agresividad: 0.35 },
};
export const iaDe = id => (Object.hasOwn(IA, id) ? IA[id] : {});
