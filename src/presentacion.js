// S2: elige las tarjetas de la presentación de parrilla: los 3 rivales mejor clasificados (o, sin clasificación, los 3 más
// cercanos al jugador) y el jugador al final. Puro. `clasif` = { [id]: puntos } o null.
export function elegirPresentados(racers, jugador, clasif) {
  const rivales = racers.filter(r => r !== jugador), hay = clasif && rivales.some(r => (clasif[r.def.id] || 0) > 0);
  const d = r => Math.hypot(r.x - jugador.x, r.z - jugador.z);
  rivales.sort(hay ? (a, b) => (clasif[b.def.id] || 0) - (clasif[a.def.id] || 0) : (a, b) => d(a) - d(b));
  return [...rivales.slice(0, 3), jugador];
}
