// U4: modo Eliminatoria. 4 controles (t = .25, .5, .75 y meta). Cuando el líder los cruza, el último vivo queda eliminado.
export const CONTROLES = [0.25, 0.5, 0.75, 0.995];
export const crearEliminatoria = () => ({ siguiente: 0, orden: [] });
const vivo = r => !r.eliminado;
// → lista de corredores eliminados ahora (muta e.siguiente / e.orden y marca r.eliminado). Nunca deja menos de 1 superviviente.
export function controlar(e, corredores) {
  const nuevos = [];
  while (e.siguiente < CONTROLES.length) {
    const vivos = corredores.filter(vivo); if (!vivos.length) break;
    const lider = Math.max(...vivos.map(r => (r.finished ? 1 : r.t)));
    if (lider < CONTROLES[e.siguiente]) break;
    e.siguiente++;
    const cand = vivos.filter(r => !r.finished);
    if (vivos.length <= 1 || cand.length === 0) continue;
    const ult = cand.reduce((a, b) => (b.t < a.t || (b.t === a.t && (b.restante ?? 0) > (a.restante ?? 0)) ? b : a));
    ult.eliminado = true; e.orden.push(ult); nuevos.push(ult);
  }
  return nuevos;
}
