// DD5: etiquetas de Stand (puro)
import { etiquetasStand, textoGolpe, textoStand } from '../src/ui/etiquetasStand.js';
const fail = m => { console.error('FALLO etiquetasStand:', m); process.exit(1); };
const J = { x: 0, z: 0 }, ev = (id, x, z, t) => ({ id, x, z, t, texto: id, color: '#fff' });
if (etiquetasStand([ev('a', 30, 0, 1)], J, 1.2).length !== 1) fail('dentro del alcance'); if (etiquetasStand([ev('a', 61, 0, 1)], J, 1.2).length !== 0) fail('fuera de 60 u');
if (etiquetasStand([ev('a', 10, 0, 1)], J, 2.6).length !== 0 || etiquetasStand([ev('a', 10, 0, 1)], J, 2.4).length !== 1) fail('caduca a 1.5 s');
const v = etiquetasStand([ev('lejos', 50, 0, 1), ev('cerca', 5, 0, 1), ev('medio', 20, 0, 1)], J, 1.1); if (v.length !== 2 || v[0].id !== 'cerca' || v[1].id !== 'medio') fail('máximo 2 y las más cercanas: ' + v.map(x => x.id)); if (etiquetasStand([ev('futuro', 5, 0, 5)], J, 1).length !== 0) fail('no del futuro');
if (textoGolpe('Diego Brando', 'Mordisco', 1) !== 'Diego: Mordisco −1 s' || textoGolpe('Gyro Zeppeli', 'Esfera') !== 'Gyro: Esfera') fail('texto del golpe'); if (textoStand('Scary Monsters', '🦖') !== '🦖 Scary Monsters') fail('texto del Stand');
console.log('OK: etiquetas de Stand');
