// Ciclo de marcha del caballo (E2). Funciones puras, testeables en Node.
export const UMBRALES = { trote: 0.25, galope: 0.6 };
export const DESFASES = { paso: [0, 0.5, 0.25, 0.75], trote: [0, 0.5, 0.5, 0], galope: [0, 0.1, 0.55, 0.65] };
const AMP = { paso: 0.35, trote: 0.55, galope: 0.8 };
const FREC = { paso: 1.2, trote: 1.8, galope: 2.4 };
export const BOB = { paso: 0.03, trote: 0.08, galope: 0.15 };
export const marcha = rel => (rel < UMBRALES.trote ? 'paso' : rel < UMBRALES.galope ? 'trote' : 'galope');
export const frecuencia = m => FREC[m];
// Ángulos [{muslo, cana}] ×4 (MI, MD, PI, PD) para una fase 0..1.
export function fasePatas(m, fase) {
  return DESFASES[m].map(d => {
    const a = 2 * Math.PI * (fase + d), s = Math.sin(a);
    return { muslo: s * AMP[m], cana: Math.max(0, Math.cos(a)) * AMP[m] * 1.2 }; // se recoge cuando el muslo va hacia delante
  });
}
