// sessionStorage con respaldo en memoria (puede lanzar en modo privado).
const mem = {};
// Progreso persistente (localStorage): {player, camp}.
import { getRacer } from './data/racers.js';
// S4: las partidas guardadas sin versión tenían 5 etapas; la antigua Nueva York (índice 4) es ahora el índice 6.
const migrar = s => { if (s.v >= 2) return s; return { ...s, v: 2, camp: { ...s.camp, etapaActual: s.camp.etapaActual >= 4 ? s.camp.etapaActual + 2 : s.camp.etapaActual } }; };
export const save = {
  get() { try { const s = JSON.parse(localStorage.getItem('sbrSave')); return s && getRacer(s.player) && s.camp && Number.isInteger(s.camp.etapaActual) ? migrar(s) : null; } catch { return null; } },
  set(player, camp) { try { localStorage.setItem('sbrSave', JSON.stringify({ v: 2, player, camp })); } catch {} },
  clear() { try { localStorage.removeItem('sbrSave'); } catch {} },
};
export const store = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return mem[k] ?? null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { mem[k] = v; } },
  remove(k) { try { sessionStorage.removeItem(k); } catch { delete mem[k]; } },
};
