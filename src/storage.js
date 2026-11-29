// sessionStorage con respaldo en memoria (puede lanzar en modo privado).
const mem = {};
// Progreso persistente (localStorage): {player, camp}.
import { getRacer } from './data/racers.js';
export const save = {
  get() { try { const s = JSON.parse(localStorage.getItem('sbrSave')); return s && getRacer(s.player) && s.camp && Number.isInteger(s.camp.etapaActual) ? s : null; } catch { return null; } },
  set(player, camp) { try { localStorage.setItem('sbrSave', JSON.stringify({ player, camp })); } catch {} },
  clear() { try { localStorage.removeItem('sbrSave'); } catch {} },
};
export const store = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return mem[k] ?? null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { mem[k] = v; } },
  remove(k) { try { sessionStorage.removeItem(k); } catch { delete mem[k]; } },
};
