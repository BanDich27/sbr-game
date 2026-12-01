// M1d: terreno por trozos del mapa abierto (sin DOM): trozos, LOD, presupuesto de triángulos y objetos asentados en el suelo.
import * as THREE from 'three';
const { crearRelieve } = await import('../src/race/relieve.js');
const { STAGES } = await import('../src/data/stages.js'); const { Track } = await import('../src/race/track.js');
const { buildTerreno, asentar, TROZO, LOD_LEJOS } = await import('../src/render/terrenoBloque.js');
const fail = m => { console.error('FALLO terrenoBloque:', m); process.exit(1); };
const st = STAGES.find(s => s.id === 5), tr = new Track(st), R = crearRelieve(st, tr);
const g = buildTerreno(st, tr, R), L = tr.limites;
if (g.children.length !== Math.ceil((L.xMax - L.xMin) / TROZO) * Math.ceil((L.zMax - L.zMin) / TROZO)) fail('nº de trozos');
const tris = m => m.geometry.attributes.position.count / 3;
const lod = g.children[0]; if (!lod.isLOD || lod.levels.length !== 2 || lod.levels[1].distance !== LOD_LEJOS) fail('LOD de 2 niveles');
const cerca = tris(lod.levels[0].object), lejos = tris(lod.levels[1].object);
if (lejos * 5 > cerca) fail('el nivel lejano no simplifica: ' + lejos + ' vs ' + cerca);
// presupuesto: trozos a < LOD_LEJOS de un punto (sin frustum) en alto + resto en bajo ≤ 70 k visibles con niebla 520 (la mitad por frustum)
const p = tr.pointAt(0.5); let peor = 0; for (const c of g.children) { const d = Math.hypot(c.position.x - p.x, c.position.z - p.z); if (d < 520 + TROZO) peor += d < LOD_LEJOS ? cerca : lejos; }
if (peor / 2 > 70000) fail('presupuesto de triángulos: ' + peor / 2);
// la malla cercana sigue a la altura del relieve en sus vértices
const pos = lod.levels[0].object.geometry.attributes.position; for (let i = 0; i < 600; i += 7) { const x = pos.getX(i) + lod.position.x, z = pos.getZ(i) + lod.position.z, y = pos.getY(i); if (y > R.altura(x, z) - 5.5 && Math.abs(y - R.altura(x, z)) > 1e-3) fail('vértice fuera del relieve'); }
// asentar: instancia y malla suben a la altura del suelo; las planas se pliegan
const q = tr.pointAt(0.15), q2 = tr.pointAt(0.152), l = Math.hypot(q2.x - q.x, q2.z - q.z), cx = q.x - (q2.z - q.z) / l * 90, cz = q.z + (q2.x - q.x) / l * 90, h = R.altura(cx, cz);
const grupo = new THREE.Group(), im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), null, 1); im.setMatrixAt(0, new THREE.Matrix4().makeTranslation(cx, 0.5, cz));
const caja = new THREE.Mesh(new THREE.BoxGeometry(1, 3, 1)); caja.position.set(cx, 1.5, cz);
const disco = new THREE.Mesh(new THREE.PlaneGeometry(30, 30, 6, 6)); disco.rotation.x = -Math.PI / 2; disco.position.set(cx, 0.03, cz);
grupo.add(im, caja, disco); asentar(grupo, R);
const m = new THREE.Matrix4(); im.getMatrixAt(0, m); if (Math.abs(m.elements[13] - (0.5 + h)) > 1e-3) fail('instancia sin asentar');
if (Math.abs(caja.position.y - (1.5 + h)) > 1e-3) fail('malla sin asentar');
disco.updateMatrixWorld(true); const v = new THREE.Vector3(); const dp = disco.geometry.attributes.position; let maxErr = 0;
for (let i = 0; i < dp.count; i++) { v.fromBufferAttribute(dp, i).applyMatrix4(disco.matrixWorld); maxErr = Math.max(maxErr, Math.abs(v.y - (R.altura(v.x, v.z) + 0.13))); }
if (maxErr > 1e-3) fail('plano no plegado al relieve: ' + maxErr);
console.log('OK: terreno por trozos (' + g.children.length + ' trozos, ' + cerca + '/' + lejos + ' triángulos por trozo, peor caso ~' + Math.round(peor / 2) + ' visibles)');
// M1g: caras de roca de bloques en acantilado y embudo (1 InstancedMesh, dentro del presupuesto)
const { buildCaras, MAX_CARAS } = await import('../src/render/terrenoBloque.js');
const caras = buildCaras(st, tr, R); if (!caras || !caras.isInstancedMesh) fail('sin caras de roca');
if (caras.count < 50 || caras.count >= MAX_CARAS) fail('nº de caras de roca fuera de rango: ' + caras.count);
console.log('OK: caras de roca (' + caras.count + ' bloques, ' + caras.count * 12 + ' triángulos, 1 draw call)');
// M3d: en la etapa 5 (pantano con embudo) las paredes del embudo son árboles; el acantilado de la etapa 4 sigue con roca
{
  const { STAGES } = await import('../src/data/stages.js'), { Track } = await import('../src/race/track.js'), { crearRelieve } = await import('../src/race/relieve.js');
  const s5 = STAGES[4], t5 = new Track(s5), r5 = crearRelieve(s5, t5), c5 = buildCaras(s5, t5, r5);
  const arb = c5 && (c5.userData.arboles ? c5 : c5.children.find(h => h.userData.arboles));
  if (s5.embudo && ['llanura', 'pantano'].includes(s5.decor) && !(arb && arb.count > 20)) fail('M3d: sin árboles en el embudo de la etapa 5');
  console.log('OK: embudo con bosque (' + (arb ? arb.count : 0) + ' árboles)');
}
{ // QA-135 / M3d: buildCaras con bosque de embudo no debe ser lento (medido ~55 ms en etapas 4 y 5)
  const { buildCaras } = await import('../src/render/terrenoBloque.js');
  for (const id of [4, 5]) { const s = STAGES.find(x => x.id === id), t = new Track(s), r = crearRelieve(s, t); const t0 = performance.now(); buildCaras(s, t, r); const ms = performance.now() - t0; if (ms > 400) fail('buildCaras etapa ' + id + ': ' + ms.toFixed(0) + ' ms'); }
  console.log('OK: buildCaras con bosque de embudo (etapas 4 y 5 < 400 ms)');
}
