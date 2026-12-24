// CC5: tutorial jugable de 10 s (lógica pura). Tres pasos que esperan la acción del jugador; cada uno se salta a los 5 s.
export const PASOS = [
  { id: 'galope', texto: 'Mantén W / ▶ para galopar', cumple: i => i.acel > 0, mantener: 0.8 },
  { id: 'esprint', texto: 'Shift / » para esprintar', cumple: i => !!i.sprint, mantener: 0.8 },
  { id: 'derrape', texto: 'Gira y mantén Espacio / ⤒: derrapa y suelta para el TURBO', cumple: i => !!i.derrape, mantener: 0.6, limite: 9 },
  { id: 'stand', texto: 'E: usa tu Stand', cumple: i => !!i.stand, mantener: 0 },
];
export const LIMITE_PASO = 5;
export const estadoTutorial = () => ({ paso: 0, t: 0, hold: 0, fin: false });
// → nuevo estado (sin mutar). `input`: { acel, sprint, stand }; dt en s.
export function pasoTutorial(e, input, dt) {
  if (e.fin) return e; const p = PASOS[e.paso]; let { t, hold } = e; t += dt;
  if (p.cumple(input || {})) hold += dt; else if (p.mantener > 0) hold = Math.max(0, hold - dt); // hay que mantenerlo seguido
  if ((p.cumple(input || {}) && hold >= p.mantener) || t >= (p.limite || LIMITE_PASO)) { const paso = e.paso + 1; return paso >= PASOS.length ? { paso, t: 0, hold: 0, fin: true } : { paso, t: 0, hold: 0, fin: false }; }
  return { ...e, t, hold };
}
export const textoTutorial = e => (e.fin ? '' : PASOS[e.paso].texto);
export const debeHaberTutorial = (perfil, modo) => (modo === 'campeonato' || modo === 'rapida') && !perfil.tutorialHecho && (perfil.partidas?.n || 0) === 0;
