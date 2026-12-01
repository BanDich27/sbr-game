// JS11: feedback por acción (sonido + partícula + texto breve, ≤ 2 palabras). Un único punto de entrada: feedback(accion, deps).
// sonido: [frecuencia, duración, volumen, onda] (beep) | null (ya lo emite otro sistema); particula: 'polvo' | 'chispa' | null.
export const FEEDBACK = {
  stand: { sonido: null, particula: null, texto: '' }, // lo emite el propio Stand (aura, grito y sonido)
  q: { sonido: null, particula: null, texto: '' },
  definitiva: { sonido: null, particula: null, texto: '' },
  salto: { sonido: [520, 0.08, 0.12, 'triangle'], particula: 'polvo', texto: '' },
  esprint: { sonido: [300, 0.1, 0.12, 'sawtooth'], particula: 'polvo', texto: '¡Sprint!' },
  impactoDado: { sonido: null, particula: 'chispa', texto: '¡Toma!' }, // sonido de impacto: audio.evento('impacto')
  impactoRecibido: { sonido: null, particula: 'chispa', texto: '¡Ay!' },
  adelantar: { sonido: [660, 0.08, 0.12, 'triangle'], particula: null, texto: '¡Adelantas!' },
  santo: { sonido: null, particula: null, texto: '¡Poder Santo!' },
  recolocar: { sonido: [400, 0.12, 0.15, 'sine'], particula: null, texto: '¡De vuelta!' },
  noListo: { sonido: [90, 0.12, 0.2, 'square'], particula: null, texto: 'Recargando' }, // sonido sordo
};
export const palabras = t => (t.trim() ? t.trim().split(/\s+/).length : 0);
// deps = { beep(f, d, v, tipo), aviso(texto), particula(nombre) } (todas opcionales).
export function feedback(accion, deps = {}) {
  const f = FEEDBACK[accion]; if (!f) return false;
  if (f.sonido && deps.beep) deps.beep(...f.sonido);
  if (f.texto && deps.aviso) deps.aviso(f.texto);
  if (f.particula && deps.particula) deps.particula(f.particula);
  return true;
}
