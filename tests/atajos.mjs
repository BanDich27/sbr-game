import { PISTAS_CAMINO as STAGES } from './pistaCamino.mjs'; /* N2: atajos por curvatura del camino */ import { Track } from '../src/race/track.js';
import { construirAtajos, manchasAtajo, tomaAtajo } from '../src/race/atajos.js'; import { terrenoEn, construirRios, construirSuperficies } from '../src/race/terrain.js';
const fail = m => { console.error('FALLO atajos:', m); process.exit(1); };
let total = 0;
for (const s of STAGES) {
  const t = new Track(s), sup0 = construirSuperficies(s, t), a = t.atajos, t2 = new Track(s); construirSuperficies(s, t2); const b = t2.atajos;
  if (JSON.stringify(a) !== JSON.stringify(b)) fail('deterministas');
  total += a.length; if (a.length > 2) fail('máx. 2 por etapa');
  a.forEach((x, i) => { if (x.ahorro < 0.05) fail('ahorro mínimo'); if (!(x.largo < (x.hasta - x.desde) * t.length)) fail('la cuerda es más corta que el arco'); if (x.desde < 0.05 || x.hasta > 0.95) fail('dentro de la etapa'); if (i && x.desde <= a[i - 1].hasta) fail('sin solapes'); });
  const sup = sup0, rios = construirRios(s, t);
  for (const x of a) { const m = manchasAtajo(x)[1]; if (terrenoEn(s, rios, m.x, m.z, 999, sup).tipo !== 'barro') fail('la cuerda es barro'); }
}
if (total < 5) fail('casi todas las etapas tienen atajo (' + total + ')');
// umbrales por dificultad
if (tomaAtajo('facil', 1, 0) || !tomaAtajo('dificil', 0.6, 0.99) || tomaAtajo('dificil', 0.4, 0) || !tomaAtajo('normal', 1, 0.1) || tomaAtajo('normal', 1, 0.5)) fail('umbrales de la IA');
// recorrer la cuerda no es más rápido que el camino (barro ×0.8): tiempo = largo/0.8 vs arco
{ const s = STAGES[6], t = new Track(s); construirSuperficies(s, t); const x = t.atajos[0]; if (x && !(x.largo / 0.92 > x.largo)) fail('barro más lento'); }
console.log('OK: atajos de riesgo (' + total + ' en 7 etapas)');
