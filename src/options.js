// Opciones del jugador (localStorage 'sbrOpts'). Valores por defecto si falta o está corrupto.
export const DEFECTO = { zurdo: false, autoGalope: true, vibracion: true, volumen: 0.7, silencio: false, calidad: 'auto', camara: 'normal', reducirDestellos: false, cine: true, hudGrande: false, hudCompleto: false, musica: 0.5, consejos: true, daltonico: false, ahorro: false, hudEscala: 1, teclas: { stand: 'KeyE', mov2: 'KeyQ', ult: 'KeyF', salto: 'Space', sprint: 'ShiftLeft' } };
// T9: remapeo. Acciones → código de tecla por defecto.
export const TECLAS = { stand: 'KeyE', mov2: 'KeyQ', ult: 'KeyF', salto: 'Space', sprint: 'ShiftLeft' };
export const ACCIONES = { stand: 'Stand / habilidad 1', mov2: 'Habilidad 2', ult: 'Definitivo', salto: 'Saltar', sprint: 'Esprintar' };
// Válidas: cadenas de código, sin repetidos y sin pisar teclas fijas del juego; si no, valores por defecto.
const RESERVADAS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyP', 'Escape', 'KeyM', 'KeyR', 'KeyV', 'KeyX', 'KeyC', 'Tab'];
export function limpiaTeclas(t) { // JS1: 5 teclas de juego (E, Q, F, Espacio, Shift)
  const r = { ...TECLAS }; if (!t || typeof t !== 'object' || Array.isArray(t)) return r;
  if (t.ult === 'KeyG') t = { ...t, ult: 'KeyF' }; // JS1: migración (G sin efecto, la definitiva pasa a F; mov3 se ignora)
  const usadas = new Set();
  for (const k of Object.keys(TECLAS)) { const v = t[k]; if (typeof v === 'string' && /^[A-Za-z0-9]{1,16}$/.test(v) && !RESERVADAS.includes(v)) r[k] = v; }
  for (const k of Object.keys(TECLAS)) { if (usadas.has(r[k])) return { ...TECLAS }; usadas.add(r[k]); }
  return r;
}
// Código físico → código canónico del juego (el de la acción a la que está asignado). null = tecla liberada por un remapeo.
export function canonTecla(code, teclas) {
  const t = teclas || TECLAS;
  for (const k of Object.keys(TECLAS)) if (t[k] === code) return TECLAS[k];
  for (const k of Object.keys(TECLAS)) if (TECLAS[k] === code) return null;
  return code;
}
export const nombreTecla = c => String(c).replace(/^Key/, '').replace(/^Digit/, '').replace('ShiftLeft', 'Shift').replace('Space', 'Espacio');
export function leerOpciones(storage = globalThis.localStorage) {
  try {
    const o = JSON.parse(storage.getItem('sbrOpts'));
    if (!o || typeof o !== 'object') return { ...DEFECTO, teclas: { ...TECLAS } };
    return {
      volumen: typeof o.volumen === 'number' ? Math.min(1, Math.max(0, o.volumen)) : DEFECTO.volumen,
      silencio: !!o.silencio, calidad: o.calidad === 'baja' ? 'baja' : o.calidad === 'alta' ? 'alta' : 'auto',
      camara: ['cerca', 'lejos'].includes(o.camara) ? o.camara : 'normal', reducirDestellos: !!o.reducirDestellos, cine: o.cine !== false, hudGrande: !!o.hudGrande, hudCompleto: !!o.hudCompleto, consejos: o.consejos !== false, daltonico: !!o.daltonico, ahorro: o.ahorro === true, hudEscala: typeof o.hudEscala === 'number' ? Math.min(1.4, Math.max(0.8, o.hudEscala)) : 1, musica: typeof o.musica === 'number' ? Math.min(1, Math.max(0, o.musica)) : DEFECTO.musica,
    zurdo: !!o.zurdo, autoGalope: o.autoGalope !== false, vibracion: o.vibracion !== false, teclas: limpiaTeclas(o.teclas) };
  } catch { return { ...DEFECTO, teclas: { ...TECLAS } }; }
}
export function guardarOpciones(o, storage = globalThis.localStorage) { try { storage.setItem('sbrOpts', JSON.stringify(o)); } catch {} }
export const opts = leerOpciones();
export function setOpcion(k, v) { opts[k] = v; guardarOpciones(opts); }
// W1: parámetros de la cámara de persecución. vk = velocidad/vmax (0..1). El alejamiento es casi constante; la velocidad se nota con FOV, rebufo y polvo.
// seguir = factor de lerp por frame a 60 fps: sube con la velocidad para que la cámara no se quede atrás (el lag es v/seguir).
const CAM = { cerca: { dist: 6.2, alto: 3.4 }, normal: { dist: 7.2, alto: 3.9 }, lejos: { dist: 9, alto: 5 } };
export function paramsCamara(modo, vk = 0, sprintK = 0) {
  const b = CAM[modo] || CAM.normal, k = Math.min(1, Math.max(0, vk));
  return { dist: b.dist * (1 - 0.1 * k) - 0.8 * sprintK, alto: b.alto * (1 - 0.1 * k) - 0.3 * sprintK, fov: 70 + 6 * k, seguir: 0.1 + 0.4 * k };
}
