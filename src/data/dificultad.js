// Niveles de dificultad de la IA (datos puros). Spec: docs/specs/dificultad.md.
export const DIFICULTADES = {
  facil: { nombre: 'Fácil', ritmo: [0.82, 0.88], goma: 0.08, error: 0.35, standIA: 0.5, rampaEtapa: 0.01 },
  normal: { nombre: 'Normal', ritmo: [0.88, 0.95], goma: 0.05, error: 0.2, standIA: 1.0, rampaEtapa: 0.015 },
  dificil: { nombre: 'Difícil', ritmo: [0.94, 1.0], goma: 0.03, error: 0.08, standIA: 1.0, rampaEtapa: 0.02 },
};
