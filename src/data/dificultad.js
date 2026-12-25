// frena / caza: en las etapas abiertas, cuánto afloja un rival que va por delante de su hueco y cuánto aprieta el que se queda atrás (race/conductor.js: hueco).
// Niveles de dificultad de la IA (datos puros). Spec: docs/specs/dificultad.md.
export const DIFICULTADES = {
  facil: { maestria: 0, agresividad: 0.8, nombre: 'Fácil', ritmo: [0.8, 0.87], goma: 0.08, frena: 0.22, caza: 0.2, sombra: -16, cazaSombra: 0.36, error: 0.35, sigma: 0.25, standIA: 0.5, rampaEtapa: 0.01 },
  normal: { maestria: 1, agresividad: 1.5, nombre: 'Normal', ritmo: [0.91, 0.98], goma: 0.07, frena: 0.19, caza: 0.27, sombra: 3, cazaSombra: 0.42, error: 0.2, sigma: 0.15, standIA: 1.0, rampaEtapa: 0.015 },
  dificil: { maestria: 2, agresividad: 2.5, nombre: 'Difícil', ritmo: [0.99, 1.06], goma: 0.06, frena: 0.1, caza: 0.28, sombra: 14, cazaSombra: 0.44, error: 0.08, sigma: 0.07, standIA: 1.0, rampaEtapa: 0.02 },
};
