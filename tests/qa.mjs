// QA: impostor LOD (G1b) y bocadillos (F7). Sin WebGL: stub mínimo de canvas como en render.mjs.
import { readFileSync } from 'node:fs';
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ width: 0 })), set: (t, k, v) => ((t[k] = v), true) });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
const fail = m => { console.error('FALLO qa:', m); process.exit(1); };
const { RACERS } = await import('../src/data/racers.js');
const { impostor } = await import('../src/render/characters.js');

// 1) Impostor LOD: grupo con 1 o 2 mallas (caballo opcional + torso), posiciones finitas.
for (const d of RACERS) {
  const g = impostor(d);
  let n = 0;
  g.traverse(o => {
    if (!o.isMesh) return;
    n++;
    const pos = o.geometry?.attributes?.position;
    if (!pos || pos.count === 0) fail(`${d.id}: impostor con malla vacía`);
    for (let i = 0; i < pos.array.length; i += 37) if (!Number.isFinite(pos.array[i])) fail(`${d.id}: impostor con posición no finita`);
  });
  const esperadas = d.caballo ? 2 : 1;
  if (n !== esperadas) fail(`${d.id}: impostor con ${n} mallas (se esperan ${esperadas})`);
}

// 2) Bocadillos (F7) en src/game.js: las claves de FRASES deben ser ids de corredor reales
//    (si no, esas frases nunca se usan) y el bocadillo debe añadirse ANTES que la etiqueta
//    de nombre, porque game.js oculta/muestra m.children[último] como etiqueta.
const src = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
const frases = src.match(/const FRASES = \{([^;]*)\};/);
if (!frases) fail('no se encuentra FRASES en src/game.js');
const claves = [...frases[1].matchAll(/(\w+):\s*\[/g)].map(m => m[1]).filter(k => k !== 'default');
const ids = new Set(RACERS.map(r => r.id));
for (const k of claves) if (!ids.has(k)) fail(`FRASES.${k} no es id de corredor`);
const iBub = src.indexOf('m.add(bub)'), iTag = src.indexOf('m.add(nameTag(d.nombre))');
if (iBub < 0 || iTag < 0 || iBub > iTag) fail('el bocadillo debe añadirse antes que nameTag (m.children[último])');

console.log(`OK: impostor LOD (${RACERS.length} corredores), bocadillos F7 (${claves.length} claves, orden de hijos)`);
