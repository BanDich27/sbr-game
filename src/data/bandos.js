// W8: bandos del modo Relevos por equipos (distinto de src/data/equipo.js, que es el equipamiento del establo).
export const BANDOS = {
  joestar: { nombre: 'Joestar', color: '#4aa8ff', miembros: ['johnny', 'gyro', 'pocoloco'] },
  presidente: { nombre: 'Presidente', color: '#d04ad0', miembros: ['valentine', 'diego', 'wekapipo'] },
  libres: { nombre: 'Libres', color: '#e8c040', miembros: ['sandman', 'hot_pants', 'mountain_tim'] },
};
export const bandoDe = id => Object.keys(BANDOS).find(k => BANDOS[k].miembros.includes(id)) || null;
// resultados: [{ id, ... }] ya ordenados por puesto (1.º primero). → [{ bando, puntos, mejor }] ordenado: menos puntos gana; empate → mejor puesto individual.
export function puntosEquipo(resultados, bandos = BANDOS) {
  const r = Object.keys(bandos).map(k => ({ bando: k, puntos: 0, mejor: Infinity, n: 0 }));
  resultados.forEach((x, i) => { const b = r.find(q => bandos[q.bando].miembros.includes(x.id)); if (b) { b.puntos += i + 1; b.mejor = Math.min(b.mejor, i + 1); b.n++; } });
  return r.filter(x => x.n > 0).sort((a, b) => a.puntos - b.puntos || a.mejor - b.mejor);
}
