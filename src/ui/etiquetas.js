// T1: colocación pura de etiquetas de nombre. items: [{ x, y, w, h, dist }] en px de pantalla (centro).
// Las más cercanas se colocan primero; si una más lejana solapa, sube en pasos de `paso` px (máx. `max`) o se oculta.
// Devuelve [{ dy, oculta }] en el mismo orden que items (dy > 0 = subir).
export function colocarEtiquetas(items, paso = 18, max = 2) {
  const orden = items.map((_, i) => i).sort((a, b) => items[a].dist - items[b].dist), puestas = [], res = items.map(() => ({ dy: 0, oculta: false }));
  const choca = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
  for (const i of orden) {
    const it = items[i]; let ok = false;
    for (let k = 0; k <= max && !ok; k++) {
      const c = { ...it, y: it.y - k * paso };
      if (!puestas.some(p => choca(c, p))) { puestas.push(c); res[i].dy = k * paso; ok = true; }
    }
    if (!ok) res[i].oculta = true;
  }
  return res;
}
// Nombre corto: def.corto o primera palabra (máx. 9 letras).
export const nombreCorto = d => d.corto || String(d.nombre).split(' ')[0].slice(0, 9);
// Texto de botón: ≤ 7 letras + «.» si se corta (usa la primera palabra si ya cabe).
export const abrev = (t, n = 7) => { t = String(t || ''); const w = t.split(' ')[0]; return t.length <= n ? t : (w.length <= n && w.length >= 3 ? w : w.slice(0, n) + '.'); };
// QA-34: de los items [{ dist }] deja los n más cercanos; devuelve { visibles, ocultos }.
export function topeVisibles(items, n = 3) {
  const o = [...items].sort((a, b) => a.dist - b.dist);
  return { visibles: o.slice(0, n), ocultos: o.slice(n) };
}
