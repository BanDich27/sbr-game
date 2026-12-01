// Render sin WebGL: fusión de mallas de corredores, efectos de Stands (StandFx) y almacenamiento con respaldo.
import * as THREE from 'three';
// Stub mínimo de canvas 2D para dorsales/banderas (characters.js y standFx no tocan el DOM en otro sitio).
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ width: 0 })), set: (t, k, v) => ((t[k] = v), true) });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
const fail = m => { console.error('FALLO render:', m); process.exit(1); };
const { RACERS } = await import('../src/data/racers.js');
const { buildRacer, animateRacer } = await import('../src/render/characters.js');
const { StandFx } = await import('../src/render/standFx.js');
const { store } = await import('../src/storage.js');

// 1) Corredores: fusión de mallas estáticas, sin geometrías vacías ni no finitas.
for (const d of RACERS) {
  const g = buildRacer(d);
  let n = 0;
  g.traverse(o => {
    if (!o.isMesh) return;
    n++;
    const pos = o.geometry?.attributes?.position;
    if (!pos || pos.count === 0) fail(`${d.id}: malla sin posiciones`);
    for (let i = 0; i < pos.array.length; i += 37) if (!Number.isFinite(pos.array[i])) fail(`${d.id}: posición no finita`);
  });
  if (n > 48) fail(`${d.id}: ${n} mallas tras fusionar (se esperan <= 48)`);
  const legs = g.userData.parts.horse?.userData.legs ?? g.userData.parts.legs;
  if (!legs || legs.length !== (d.caballo ? 4 : 2)) fail(`${d.id}: patas animadas no conservadas`);
  animateRacer(g, 1.3, 12); animateRacer(g, 2.1, 0);
  // Detalle alto (jugador/galería/podio): cara y piezas finas, <= 90 mallas
  const ga = buildRacer(d, { detalle: 'alto' });
  let na = 0; ga.traverse(o => { if (o.isMesh) na++; });
  if (na > 90) fail(`${d.id}: ${na} mallas en detalle alto (se esperan <= 90)`);
  if (na < n) fail(`${d.id}: el detalle alto tiene menos mallas que el bajo`);
}

// 2) StandFx con escena y carrera falsas.
const scene = { add() {} };
const racer = { def: { id: 'test' }, x: 5, z: 5, heading: 0, st: { id: 'd4c', efectos: [], def: { visual: { forma: 'humanoide', color: 0x3fa04a, aura: 0xb0ff80 } } } };
const modelo = new THREE.Object3D();
const S = { events: [], proyectiles: [] };
const race = { stands: S, racers: [racer], track: { length: 100, pointAt: (pt, P) => P.set(pt, 0, 0), tangentAt: (pt, T) => T.set(1, 0, 0) } };
const fx = new StandFx(scene, race, () => modelo);
if (fx.proj.length !== 24 || fx.aura.length !== 6) fail('pool de StandFx con tamaño inesperado');
S.events.push({ tipo: 'activar', racer });
fx.update(0.1);
const fig = Object.values(fx.figs)[0];
if (!fig || !fig.visible) fail('la figura del Stand no aparece al activarse');
if (!fx.aura.some(a => a.visible)) fail('el aura no aparece al activarse');
for (let i = 0; i < 50; i++) { S.events.push({ tipo: 'activar', racer }); fx.update(0.01); }
if (Object.keys(fx.figs).length !== 1) fail('la figura se duplica en vez de reutilizarse');
S.proyectiles.push({ pt: 10, owner: racer });
fx.update(0.01);
if (!fx.proj[0].visible || fx.proj[1].visible) fail('proyectiles: visibilidad incorrecta');
S.proyectiles = [];
fx.update(2); fx.update(0.01); // la figura se oculta en el frame siguiente a agotar t
if (fig.visible || fx.aura.some(a => a.visible) || fx.proj[0].visible) fail('los efectos no se ocultan al terminar');

// 2b) N00: Scary Monsters no saca figura fantasma: transforma al propio Diego (_dinoHasta) y deja el aura.
{ const dg = { def: { id: 'diego' }, x: 0, z: 0, heading: 0, st: { id: 'scary_monsters', efectos: [], def: { visual: { forma: 'dinosaurio', color: 0x3a98b8, aura: 0xa0f0ff } } } };
  const n0 = Object.keys(fx.figs).length; S.events.push({ tipo: 'activar', racer: dg }); fx.update(0.01);
  if (Object.keys(fx.figs).length !== n0) fail('Scary Monsters no debe sacar figura de Stand aparte');
  if (!(dg._dinoHasta > performance.now() / 1000)) fail('Scary Monsters debe transformar a Diego al activarse');
  fx.update(2); fx.update(0.01); }
// 2c) _anillo(): usa un anillo libre; si todos están ocupados, recicla el más antiguo (mayor t).
fx.aura.forEach((a, i) => { a.visible = true; a.userData.t = i * 0.1; });
if (fx._anillo() !== fx.aura[5]) fail('_anillo no recicla el anillo más antiguo');
fx.aura[2].visible = false;
if (fx._anillo() !== fx.aura[2]) fail('_anillo no prefiere un anillo libre');

// 2b) StandFx.dispose() retira de la escena todas las mallas creadas (pool, aura, figuras).
const live = new Set();
const scene2 = { add: o => live.add(o), remove: o => live.delete(o) };
const fx2 = new StandFx(scene2, race, () => modelo);
if (live.size === 0) fail('StandFx no añade mallas a la escena');
S.events.push({ tipo: 'activar', racer }); fx2.update(0.1);
fx2.dispose();
if (live.size !== 0) fail(`dispose deja ${live.size} mallas en la escena`);

// 2c) G11: técnica activa sin Stand (wrecking_ball) genera estela en pool fijo, expira y se libera en dispose.
{
  const live3 = new Set();
  const sc3 = { add: o => live3.add(o), remove: o => live3.delete(o) };
  const rw = { def: { id: 'wek', tecnica: 'wrecking_ball' }, x: 3, z: 3, heading: 0, st: { id: 'wrecking_ball', efectos: [], def: { tipo: 'activo', efecto: {} } } };
  const S3 = { events: [], proyectiles: [] };
  const fx3 = new StandFx(sc3, { stands: S3, racers: [rw], track: race.track }, () => modelo);
  S3.events.push({ tipo: 'activar', racer: rw }); fx3.update(0.1); fx3.update(0.1); // la estela arranca en el frame siguiente (update la procesa antes que los eventos)
  if (!fx3.estela || fx3.estela.length !== 30) fail('estela: pool de técnicas inesperado');
  if (!fx3.estela.some(p => p.m.visible)) fail('técnica sin Stand no genera estela');
  if (!fx3.estela.every(p => live3.has(p.m) || !p.m.visible)) fail('estela: mallas fuera de la escena');
  for (let i = 0; i < 100; i++) fx3.update(0.05); // 5 s: la técnica (2.5 s) y la estela (0.7 s) terminan
  if (fx3.estela.some(p => p.m.visible)) fail('la estela no termina');
  fx3.dispose();
  if (live3.size !== 0) fail(`dispose de técnica deja ${live3.size} mallas en la escena`);
  console.log('OK: estela de técnica sin Stand');
}

// 2d) J7: efectos de rol visibles (nube de carne, señuelo, fantasma, revelar) y liberados en dispose.
{
  const live4 = new Set(), sc4 = { add: o => live4.add(o), remove: o => live4.delete(o) };
  const dv = RACERS.find(d => d.id === 'valentine') || RACERS[0], dj = RACERS[0];
  const jug = { def: dj, x: 0, z: 0, heading: 0, fx: { revelar: true }, st: { id: 'x', efectos: [], def: {} } };
  const riv = { def: dv, ai: {}, x: 6, z: 6, heading: 0, fx: { fantasma: true }, st: { id: 'd4c', efectos: [], def: {} } };
  const S4 = { events: [], proyectiles: [], trampas: [{ x: 10, z: 0, r: 4, t: 5, owner: riv }], senuelos: [{ x: 3, z: 3, t: 3, owner: riv }] };
  const fx4 = new StandFx(sc4, { stands: S4, racers: [jug, riv], rejilla: { cerca: () => [{ x: 5, z: 20, r: 1 }] } }, () => modelo);
  fx4.update(0.1);
  if (!fx4.nubes?.[0]?.visible) fail('J7: la nube de carne no se ve');
  if (fx4.dobles?.size !== 1) fail('J7: el señuelo no se ve');
  if (!fx4.fantas?.[dv.id]?.visible) fail('J7: el fantasma no se ve');
  if (!fx4.marcas?.[0]?.visible) fail('J7: revelar no marca obstáculos');
  S4.trampas = []; S4.senuelos = []; riv.fx.fantasma = false; jug.fx.revelar = false; fx4.update(0.1);
  if (fx4.nubes[0].visible || fx4.dobles.size || fx4.fantas[dv.id].visible || fx4.marcas[0].visible) fail('J7: los efectos de rol no se ocultan');
  fx4.dispose(); if (live4.size !== 0) fail(`J7: dispose deja ${live4.size} mallas`);
  console.log('OK: J7 efectos de rol');
}

// 3) Almacenamiento: ida y vuelta sin sessionStorage (Node) y con sessionStorage que lanza.
store.set('k', 'v'); if (store.get('k') !== 'v') fail('store: ida y vuelta');
store.remove('k'); if (store.get('k') !== null) fail('store: remove');
globalThis.sessionStorage = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); }, removeItem() { throw new Error('bloqueado'); } };
store.set('k', '1'); if (store.get('k') !== '1') fail('store: respaldo en memoria si sessionStorage lanza');
console.log('OK: fusión de corredores, StandFx y almacenamiento');
// Minimapa: la proyección queda dentro del margen
{
  const { proyectar } = await import('../src/ui/minimap.js');
  const pr = proyectar([{ x: 0, z: 0 }, { x: 100, z: 50 }, { x: 40, z: 300 }], 160, 160, 10);
  if (!pr.every(([x, y]) => x >= 9.99 && x <= 150.01 && y >= 9.99 && y <= 150.01)) { console.error('FALLO proyectar'); process.exit(1); }
  console.log('OK: proyectar minimapa');
}
// 4) Cada Stand activo y wrecking_ball tiene efecto propio.
{
  const { FIGURAS } = await import('../src/render/standFx.js');
  const { STANDS } = await import('../src/data/stands.js');
  for (const [id, st] of Object.entries(STANDS)) if (st.tipo === 'activo' && !FIGURAS[id]) fail('sin figura para ' + id);
  console.log('OK: figuras de Stand por id');
}
// 5) Cuerda (pull), concha (invuln de 20th Century Boy) y variantes de proyectil, sin WebGL.
{
  const sc = { add() {}, remove() {} };
  const ro = { def: { id: 'mt' }, x: 1, z: 2, heading: 0, st: { id: 'oh_lonesome_me', efectos: [], def: { visual: { color: 0xc08a40, aura: 0xffe0a0 } } } };
  const rc = { def: { id: 'mg' }, x: 3, z: 4, heading: 0, st: { id: 'twentieth_century_boy', efectos: [], def: { visual: { color: 0x707a90, aura: 0x20d0d0 } } } };
  const rt = { def: { id: 'js' }, x: 0, z: 0, heading: 0, st: { id: 'tusk', efectos: [], def: { visual: { color: 0xd4af37, aura: 0xfff2a0 } } } };
  const Sx = { events: [], proyectiles: [] };
  const rx = { stands: Sx, racers: [ro, rc, rt], track: { length: 100, pointAt: (pt, P) => P.set(pt, 0, 0), tangentAt: (pt, T) => T.set(1, 0, 0) } };
  const fx2 = new StandFx(sc, rx);
  ro.st.efectos.push({ tipo: 'pull', restante: 1, target: { x: 9, z: 6 } });
  fx2.update(0.01);
  const cu = fx2.cuerdas[ro.def.id];
  if (!cu || !cu.visible) fail('la cuerda de Oh! Lonesome Me no aparece');
  const pa = cu.geometry.attributes.position;
  if (pa.getX(1) !== 9 || pa.getZ(1) !== 6 || pa.getX(0) !== 1) fail('la cuerda no une al corredor con su objetivo');
  ro.st.efectos.length = 0; fx2.update(0.01);
  if (cu.visible) fail('la cuerda sigue visible tras acabar el pull');
  rc.st.efectos.push({ tipo: 'invuln', restante: 1 }); fx2.update(0.01);
  const co = fx2.conchas[rc.def.id];
  if (!co || !co.visible) fail('la concha de 20th Century Boy no aparece con invulnerabilidad');
  rc.st.efectos.length = 0; fx2.update(0.01);
  if (co.visible) fail('la concha sigue visible sin invulnerabilidad');
  Sx.proyectiles.push({ owner: rt, pt: 10, target: ro });
  fx2.update(0.01);
  const kt = fx2.proj[0].userData.k;
  if (!fx2.proj[0].visible || !kt.disco.visible || kt.bola.visible) fail('el proyectil de Tusk debe ser un disco y no una bola');
  fx2.dispose();
  console.log('OK: cuerda, concha y variantes de proyectil');
}

// 4) Meta gigante: monumento por etapa (<= 30 mallas)
{
  const { buildMeta } = await import('../src/render/meta.js');
  for (const decor of ['playa', 'desierto', 'montana', 'llanura', 'ciudad']) {
    const m = buildMeta({ decor, cielo: 0xffffff }, { x: 100, z: 50 }, { x: 0, z: 1 }, 14);
    let n = 0; m.traverse(o => { if (o.isMesh) n++; });
    if (n === 0 || n > 30) fail(`meta ${decor}: ${n} mallas`);
    m.userData.update(1.2);
  }
  // El arco debe quedar perpendicular al trazado (eje X del monumento ⟂ tangente)
  const m2 = buildMeta({ decor: 'playa', cielo: 0xffffff }, { x: 0, z: 0 }, { x: 1, z: 0 }, 14);
  const eje = new THREE.Vector3(1, 0, 0).applyEuler(m2.rotation);
  if (Math.abs(eje.x) > 1e-6 || Math.abs(eje.z) < 0.99) fail('meta: el arco no es perpendicular a la tangente');
  console.log('OK: meta gigante (todas las etapas, orientación)');
}

// 5) Figuras de Stand: Tusk existe en actos 1-4 y fantasma() deja los materiales transparentes
{
  const { FIGURAS, fantasma } = await import('../src/render/standFiguras.js');
  const v = { color: 0x8040c0, aura: 0x40ffa0 };
  for (let act = 1; act <= 4; act++) {
    const g = FIGURAS.tusk(v, act);
    if (!g || !g.isObject3D) fail(`tusk acto ${act}: no devuelve un grupo`);
    let n = 0; g.traverse(o => { if (o.isMesh) n++; });
    if (n === 0) fail(`tusk acto ${act}: sin mallas`);
  }
  const f = fantasma(FIGURAS.tusk(v, 2), v.aura);
  let n = 0;
  f.traverse(o => {
    if (!o.isMesh) return;
    n++;
    if (!o.material.transparent || !(o.material.opacity < 1)) fail('fantasma: material opaco');
  });
  if (!f.userData.mats || f.userData.mats.length !== n) fail('fantasma: userData.mats incompleto');
  console.log('OK: figuras Tusk actos 1-4 y fantasma()');
}

// 6) Celebración en meta: pools y ciclo de vida
{
  const { Celebracion } = await import('../src/render/meta.js');
  const sc = { add() {}, remove() {} };
  const c = new Celebracion(sc, { x: 0, z: 0 }, { x: 0, z: 1 }, () => false);
  c.celebrar(true); if (!c.confeti.visible || !c.chispas.visible) fail('celebración no visible');
  for (let i = 0; i < 400; i++) c.update(0.01, i * 0.01);
  if (c.confeti.visible) fail('la celebración no termina');
  const c2 = new Celebracion(sc, { x: 0, z: 0 }, { x: 0, z: 1 }, () => true); c2.celebrar(true);
  if (c2.chispas.visible) fail('reducirDestellos debe ocultar fuegos');
  console.log('OK: celebración');
}

// 7) Diego-raptor: la transformación alterna jinete y dinosaurio
{
  const g = buildRacer(RACERS.find(d => d.id === 'diego'));
  const p = g.userData.parts; if (!p.dino) fail('Diego sin modelo dino');
  animateRacer(g, 1, 10, 0.5, 0, 20, { dino: true });
  if (!p.dino.visible || p.humano.some(o => o !== p.dino && o.visible)) fail('transformación a dino incorrecta');
  animateRacer(g, 1, 10, 0.5, 0, 20, { dino: false });
  if (p.dino.visible) fail('el dino no se oculta');
  console.log('OK: Diego-raptor');
}
{ // P3 (QA): combo y fallo se reenvían a onEvento (game.js los consume)
  const S2 = { events: [], proyectiles: [] };
  const race2 = { stands: S2, racers: [racer], track: race.track };
  const fx2 = new StandFx(scene, race2, () => modelo);
  const recibidos = [];
  fx2.onEvento = (t, r, e) => recibidos.push(t);
  S2.events.push({ tipo: 'combo', racer, n: 2 }, { tipo: 'fallo', racer });
  fx2.update(0.01);
  if (!recibidos.includes('combo') || !recibidos.includes('fallo')) fail('onEvento no recibe combo/fallo: ' + recibidos.join(','));
  console.log('OK: combo y fallo reenviados a onEvento');
}
{ // P12 (QA): 'activar' se reenvía una vez; el definitivo añade solo un 'definitivo' (sin duplicar avisos)
  const S3 = { events: [], proyectiles: [] };
  const race3 = { stands: S3, racers: [racer], track: race.track };
  const fx3 = new StandFx(scene, race3, () => modelo);
  const recibidos = [];
  fx3.onEvento = (t) => recibidos.push(t);
  S3.events.push({ tipo: 'activar', racer, slot: 0, definitivo: false }, { tipo: 'activar', racer, slot: 3, definitivo: true });
  fx3.update(0.01);
  const cuenta = t => recibidos.filter(x => x === t).length;
  if (cuenta('activar') !== 2 || cuenta('definitivo') !== 1 || recibidos.length !== 3) fail('eventos de activar/definitivo duplicados o perdidos: ' + recibidos.join(','));
  console.log('OK: activar y definitivo reenviados una vez cada uno');
}
// T7: obstáculos por trozos (frustum culling): todos los obstáculos se dibujan y cada trozo tiene esfera envolvente.
{
  const { buildObstacles, TROZO } = await import('../src/render/obstaclesFx.js');
  const obs = []; for (let i = 0; i < 400; i++) obs.push({ tipo: i % 2 ? 'roca' : 'cactus', x: (i * 37) % 900, z: (i * 53) % 900, r: 1 });
  const g = buildObstacles(obs);
  if (g.children.reduce((n, im) => n + im.count, 0) !== 400) { console.error('FALLO T7: se pierden obstáculos'); process.exit(1); }
  if (!(g.children.length > 2) || g.children.some(im => !im.boundingSphere)) { console.error('FALLO T7: trozos/esfera'); process.exit(1); }
  if (g.children.some(im => im.boundingSphere.radius > TROZO * 1.5)) { console.error('FALLO T7: trozo demasiado grande'); process.exit(1); }
  console.log('OK: obstáculos por trozos (' + g.children.length + ' mallas)');
}
// S10: el mapa grande usa el proyector del minimapa (módulo importable sin DOM)
{ const m = await import('../src/ui/mapaGrande.js'); if (typeof m.abrirMapa !== 'function') { console.error('FALLO S10: abrirMapa'); process.exit(1); } console.log('OK: mapa grande exportado'); }
// V9: polvo en cubitos: InstancedMesh, la vida reduce la escala, sin crear objetos por update, no se dibuja a < 3 u de la cámara
{
  const { Dust } = await import('../src/render/dust.js'); const sc = new THREE.Scene(), d = new Dust(sc, 0xffffff, 10), m = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  if (!d.pts.isInstancedMesh) { console.error('FALLO V9: no es InstancedMesh'); process.exit(1); }
  d.emit(100, 100, 0); d.update(0.01, { x: 0, z: 0 }); d.pts.getMatrixAt(0, m); m.decompose(v, q, s); const s0 = s.x;
  for (let i = 0; i < 20; i++) d.update(0.02, { x: 0, z: 0 }); d.pts.getMatrixAt(0, m); m.decompose(v, q, s);
  if (!(s0 > 0.1 && s0 < 0.4) || !(s.x < s0)) { console.error('FALLO V9: la vida no reduce la escala', s0, s.x); process.exit(1); }
  d.emit(1, 1, 0); d.update(0.01, { x: 0, z: 0 }); d.pts.getMatrixAt(1, m); m.decompose(v, q, s); if (s.x !== 0) { console.error('FALLO V9: partícula pegada a la cámara'); process.exit(1); }
  const n0 = sc.children.length; for (let i = 0; i < 50; i++) d.update(0.016, { x: 0, z: 0 }); if (sc.children.length !== n0) { console.error('FALLO V9: update crea objetos'); process.exit(1); }
  console.log('OK: polvo en cubitos');
}

// O23: rampas de bloques por etapa (base en y=0, sube hacia +Z, alto ≈ RAMPA.alto, ligeras)
{
  const { rampaGeo, RAMPA } = await import('../src/render/escenarioBloque.js');
  for (const d of ['playa', 'desierto', 'montana', 'llanura', 'pantano', 'invierno', 'ciudad']) {
    const g = rampaGeo(d); g.computeBoundingBox(); const b = g.boundingBox, tris = g.attributes.position.count / 3;
    if (!g.attributes.color) fail(`rampa ${d}: sin color por vértice`);
    if (b.min.y < -0.1 || b.max.y < RAMPA.alto || b.max.y > RAMPA.alto + 1.2) fail(`rampa ${d}: alto ${b.max.y}`);
    if (tris > 2000) fail(`rampa ${d}: ${tris} triángulos`);
  }
  console.log('OK: rampas de bloques (O23)');
}
