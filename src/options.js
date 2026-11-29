// Opciones del jugador (localStorage 'sbrOpts'). Valores por defecto si falta o está corrupto.
export const DEFECTO = { volumen: 0.7, silencio: false, calidad: 'auto', reducirDestellos: false, hudGrande: false, musica: 0.5, consejos: true, daltonico: false, hudEscala: 1 };
export function leerOpciones(storage = globalThis.localStorage) {
  try {
    const o = JSON.parse(storage.getItem('sbrOpts'));
    if (!o || typeof o !== 'object') return { ...DEFECTO };
    return {
      volumen: typeof o.volumen === 'number' ? Math.min(1, Math.max(0, o.volumen)) : DEFECTO.volumen,
      silencio: !!o.silencio, calidad: o.calidad === 'baja' ? 'baja' : o.calidad === 'alta' ? 'alta' : 'auto',
      reducirDestellos: !!o.reducirDestellos, hudGrande: !!o.hudGrande, consejos: o.consejos !== false, daltonico: !!o.daltonico, hudEscala: typeof o.hudEscala === 'number' ? Math.min(1.4, Math.max(0.8, o.hudEscala)) : 1, musica: typeof o.musica === 'number' ? Math.min(1, Math.max(0, o.musica)) : DEFECTO.musica,
    };
  } catch { return { ...DEFECTO }; }
}
export function guardarOpciones(o, storage = globalThis.localStorage) { try { storage.setItem('sbrOpts', JSON.stringify(o)); } catch {} }
export const opts = leerOpciones();
export function setOpcion(k, v) { opts[k] = v; guardarOpciones(opts); }
