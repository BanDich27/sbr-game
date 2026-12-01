// DD9: colores accesibles (daltonismo). Paleta de Okabe-Ito para los 5 roles (cada rol conserva además su icono de forma). Puro salvo `aplicarPaletaRoles`, que muta el objeto ROLES.
export const PALETA_ROLES = { distancia: '#0072b2', melee: '#d55e00', defensivo: '#f0e442', apoyo: '#009e73', control: '#cc79a7' };
const lin = c => (c /= 255) <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
export const luminancia = hex => { const n = parseInt(hex.replace('#', ''), 16); return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
// Razón de contraste WCAG entre dos colores (1..21).
export const contraste = (a, b) => { const A = luminancia(a), B = luminancia(b), [h, l] = A > B ? [A, B] : [B, A]; return (h + 0.05) / (l + 0.05); };
const original = {};
// on = true: sustituye los colores de los roles por la paleta segura; false: restaura los originales.
export function aplicarPaletaRoles(ROLES, on) {
  for (const k of Object.keys(PALETA_ROLES)) if (ROLES[k]) { original[k] ??= ROLES[k].color; ROLES[k].color = on ? PALETA_ROLES[k] : original[k]; }
}
