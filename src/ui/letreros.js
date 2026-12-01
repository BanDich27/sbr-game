// X1: cola de letreros grandes sin solapes. Puro (sin DOM). Dos capas: `principal` (grito del Stand, «¡YA!») y `secundario` (avisos de carrera).
// Cada capa muestra un texto a la vez: el de mayor prioridad reemplaza al actual; el resto se encadena (máx. 3 en espera) y espera ≥ MIN_ENTRE s.
export const MIN_ENTRE = 0.5;
export function colaLetreros() {
  const capas = { principal: { actual: null, espera: [], pausa: 0 }, secundario: { actual: null, espera: [], pausa: 0 } };
  const poner = (c, it) => { c.actual = { ...it, t: it.dur }; };
  return {
    pedir(texto, { prio = 1, dur = 1.1, capa = 'secundario' } = {}) {
      const c = capas[capa]; if (!c) return false; const it = { texto, prio, dur };
      if (!c.actual && c.pausa <= 0) { poner(c, it); return true; }
      if (c.actual && c.actual.texto === texto) { c.actual.t = Math.max(c.actual.t, dur); return true; } // repetido: se refresca
      if (c.actual && prio > c.actual.prio) { poner(c, it); return true; } // mayor prioridad: reemplaza
      if (c.espera.length < 3) { c.espera.push(it); c.espera.sort((a, b) => b.prio - a.prio); return true; }
      return false;
    },
    // Avanza el tiempo; devuelve los textos visibles de cada capa (null si no hay).
    paso(dt) {
      for (const c of Object.values(capas)) {
        if (c.actual && (c.actual.t -= dt) <= 0) { c.actual = null; c.pausa = MIN_ENTRE; }
        else if (!c.actual && c.pausa > 0) c.pausa -= dt;
        if (!c.actual && c.pausa <= 0 && c.espera.length) poner(c, c.espera.shift());
      }
      return { principal: capas.principal.actual?.texto ?? null, secundario: capas.secundario.actual?.texto ?? null };
    },
    limpiar() { for (const c of Object.values(capas)) { c.actual = null; c.espera = []; c.pausa = 0; } },
  };
}
