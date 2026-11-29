// Niveles de dificultad de la IA (datos puros). Spec: docs/specs/dificultad.md.
export const DIFICULTADES = {
  facil: { maestria: 0, agresividad: 0.8, nombre: 'Fácil', ritmo: [0.82, 0.88], goma: 0.08, error: 0.35, sigma: 0.25, standIA: 0.5, rampaEtapa: 0.01 },
  normal: { maestria: 1, agresividad: 1.5, nombre: 'Normal', ritmo: [0.88, 0.95], goma: 0.05, error: 0.2, sigma: 0.15, standIA: 1.0, rampaEtapa: 0.015 },
  dificil: { maestria: 2, agresividad: 2.5, nombre: 'Difícil', ritmo: [0.94, 1.0], goma: 0.03, error: 0.08, sigma: 0.07, standIA: 1.0, rampaEtapa: 0.02 },
};
