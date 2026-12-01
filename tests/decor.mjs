// Decoración por etapa (sin WebGL): instancias finitas, <=300 por malla, fuera de la pista y determinista.
import { PISTAS_CAMINO } from './pistaCamino.mjs';
import * as THREE from 'three';
import { STAGES } from '../src/data/stages.js';
import { Track } from '../src/race/track.js';
import { buildDecor } from '../src/render/decor.js';
const fail = m => { console.error('FALLO decor:', m); process.exit(1); };
const mat = new THREE.Matrix4();
const firstMatrix = g => { g.children[0].getMatrixAt(0, mat); return mat.elements.join(','); };
for (const st of STAGES) {
  const track = new Track(st);
  const g = buildDecor(st, track);
  if (!g.children.length) fail(`etapa ${st.id} sin decoración`);
  for (const im of g.children) {
    if (im.userData.superficie) continue; // manchas de barro/hielo y atajos (V5): no son decorado
    if (im.count > 300) fail(`etapa ${st.id}: ${im.count} instancias`);
    for (let i = 0; i < im.count; i++) {
      im.getMatrixAt(i, mat);
      if (!mat.elements.every(Number.isFinite)) fail(`etapa ${st.id}: matriz no finita`);
      const x = mat.elements[12], z = mat.elements[14];
      let best = Infinity;
      for (const p of track.pts) best = Math.min(best, Math.hypot(p.x - x, p.z - z));
      if (best < track.ancho / 2) fail(`etapa ${st.id}: decoración sobre la pista (${best.toFixed(1)} u)`);
    }
  }
  const a = firstMatrix(g);
  if (a !== firstMatrix(buildDecor(st, track))) fail(`etapa ${st.id}: no determinista`);
}
console.log('OK: decoración por etapa');
{
  const { detectarCurvas } = await import('../src/render/decor.js');
  for (const i of [2, 6]) { const n = detectarCurvas(new Track(PISTAS_CAMINO[i])).length; if (n <= 0) fail(`etapa ${i + 1} sin chevrones`); }
  console.log('OK: chevrones en curvas');
  const { buildChevrones } = await import('../src/render/decor.js');
  for (const i of [2, 6]) {
    const track = new Track(PISTAS_CAMINO[i]), im = buildChevrones(track);
    if (!im || im.count !== detectarCurvas(track).length) fail(`etapa ${i + 1}: nº de chevrones no coincide`);
    for (let k = 0; k < im.count; k++) {
      im.getMatrixAt(k, mat);
      if (!mat.elements.every(Number.isFinite)) fail(`etapa ${i + 1}: chevrón con matriz no finita`);
      const x = mat.elements[12], z = mat.elements[14];
      let best = Infinity;
      for (const p of track.pts) best = Math.min(best, Math.hypot(p.x - x, p.z - z));
      if (best < track.ancho / 2) fail(`etapa ${i + 1}: chevrón sobre la pista (${best.toFixed(1)} u)`);
    }
  }
  for (const i of [2, 6]) {
    const c = detectarCurvas(new Track(PISTAS_CAMINO[i]));
    for (let k = 1; k < c.length; k++) if (Math.hypot(c[k].x - c[k - 1].x, c[k].z - c[k - 1].z) < 40) fail(`etapa ${i + 1}: dos chevrones para la misma curva`);
  }
  console.log('OK: un chevrón por curva');
  console.log('OK: chevrones fuera de pista');
}
{ const { escalarDecor } = await import('../src/render/decor.js'); const g = { children: [{ count: 10, userData: { n: 10 } }] }; escalarDecor(g, true); if (g.children[0].count !== 6) { console.error('FALLO decor 60%'); process.exit(1); } escalarDecor(g, false); if (g.children[0].count !== 10) { console.error('FALLO decor restaurar'); process.exit(1); } console.log('OK: decor 60% en calidad baja'); }
