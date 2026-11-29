// sessionStorage con respaldo en memoria (puede lanzar en modo privado).
const mem = {};
export const store = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return mem[k] ?? null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { mem[k] = v; } },
  remove(k) { try { sessionStorage.removeItem(k); } catch { delete mem[k]; } },
};
