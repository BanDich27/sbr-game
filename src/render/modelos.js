// Modelos 3D CC0 (.glb, Quaternius) para caballos y jinetes. Ver public/models/README.md y CREDITS.md.
// Se precargan una vez (precargarModelos) antes de construir escenas; si algo falla, characters.js usa
// el modelo procedural de respaldo. En Node (tests) no se carga nada.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkel } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { toonMat } from './toon.js';

const RUTAS = { caballo: 'models/caballos/caballo.glb', hombre: 'models/jinetes/hombre.glb', mujer: 'models/jinetes/mujer.glb', raptor: 'models/stands/raptor.glb', caballero: 'models/stands/caballero.glb',
  bisonte: 'models/caballos/bisonte.glb', carro: 'models/decorado/carro.glb',
  ob_cactus: 'models/obstaculos/cactus.glb', ob_roca: 'models/obstaculos/roca.glb', ob_pino: 'models/obstaculos/pino.glb', ob_tronco: 'models/obstaculos/tronco.glb', ob_valla: 'models/obstaculos/valla.glb' };
export const MODELOS = {};
let promesa = null;

export function precargarModelos(timeout = 10000, onProgreso) {
  if (promesa) return promesa;
  if (typeof window === 'undefined' || new URLSearchParams(location.search).has('procedural')) return (promesa = Promise.resolve(MODELOS));
  const base = import.meta.env?.BASE_URL ?? './', loader = new GLTFLoader();
  const total = Object.keys(RUTAS).length; let hechos = 0, fallos = 0;
  const avance = () => { hechos++; onProgreso?.(hechos, total); };
  let tm;
  const todo = Promise.all(Object.entries(RUTAS).map(([k, r]) => loader.loadAsync(base + r)
    .then(g => { g.scene.traverse(o => { if (o.geometry) o.geometry.userData.compartida = true; }); MODELOS[k] = g; })
    .catch(e => { fallos++; console.warn('Modelo no cargado (se usa respaldo):', r, e?.message); })
    .then(avance))).then(() => { clearTimeout(tm); MODELOS.incompleto = fallos > 0; });
  return (promesa = Promise.race([todo, new Promise(res => { tm = setTimeout(res, timeout); })]).then(() => { MODELOS.incompleto = fallos > 0 || hechos < total; return MODELOS; }));
}

const col = c => new THREE.Color(c);
const mezcla = (c, otro, f) => col(c).lerp(col(otro), f).getHex();
// Sustituye materiales por toon compartidos según su nombre (mapa nombre -> color); el resto conserva su color.
function recolorear(root, mapa) {
  root.traverse(o => {
    if (!o.isMesh) return;
    o.frustumCulled = false; // el bounding box de una malla con esqueleto no sigue a la animación
    const f = m => toonMat(mapa[m.name] ?? m.color.getHex());
    o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material);
  });
}
// Gira un hueso con una rotación expresada en el espacio del modelo (raíz sin padre).
const _pq = new THREE.Quaternion(), _q = new THREE.Quaternion(), EJE = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
function rotar(hueso, eje, ang) {
  if (!hueso) return;
  hueso.parent.updateWorldMatrix(true, false); hueso.parent.getWorldQuaternion(_pq);
  _q.setFromAxisAngle(EJE[eje], ang);
  hueso.quaternion.premultiply(_pq).premultiply(_q).premultiply(_pq.invert());
  hueso.updateWorldMatrix(false, true);
}

// Zancada: gira la pierna `ang` rad sobre el eje X del modelo desde su pose de reposo.
export function zancada(pr, ang) {
  _q.setFromAxisAngle(EJE.x, ang);
  pr.hueso.quaternion.copy(pr.q0).premultiply(pr.pq).premultiply(_q).premultiply(_pq.copy(pr.pq).invert());
}

// Grupo hijo de `hueso` cuyo sistema local coincide con el de `marco` (antecesor) en la pose actual:
// lo que se añada con coordenadas de `marco` sigue después al hueso (inclinación, cabeceo, animación).
export function anclar(hueso, marco) {
  const a = new THREE.Group();
  marco.updateWorldMatrix(true, true);
  const rel = new THREE.Matrix4().copy(marco.matrixWorld).invert().multiply(hueso.matrixWorld).invert();
  rel.decompose(a.position, a.quaternion, a.scale);
  hueso.add(a); return a;
}

// ---- Pelaje por color de vértice (O2): appaloosa, pío, lucero y calcetines sobre la malla `Main` del caballo.
// Coordenadas del modelo sin escalar: X lateral ±1, Y 0..5 (alto), Z -2 (cola)..3 (cabeza). Cacheado por aspecto.
const _pelajes = new Map();
let _matPelaje = null;
const hash3 = (x, y, z) => { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };
function manchaAp(X, Y, Z, r) { // motas: un punto aleatorio por celda de 0.38 u
  const c = 0.5, ix = Math.floor(X / c), iy = Math.floor(Y / c), iz = Math.floor(Z / c);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) {
    const cx = ix + a, cy = iy + b, cz = iz + d;
    const px = (cx + hash3(cx, cy, cz)) * c, py = (cy + hash3(cy, cz, cx)) * c, pz = (cz + hash3(cz, cx, cy)) * c;
    if ((X - px) ** 2 + (Y - py) ** 2 + (Z - pz) ** 2 < r * r) return true;
  }
  return false;
}
export function colorPelaje(cb, X, Y, Z, nx, ny, nz) {
  const blanco = 0xf4f0e8;
  if (cb.calcetines && Y < (Z > 0 ? 1.05 : 0.95)) return blanco;
  if (cb.lucero && Z > 2.55 && Y > 3.4 && Math.abs(X) < 0.13 && nz + ny > 0.3) return blanco;
  if (cb.patron === 'appaloosa') {
    const manta = Z < -0.15 + (Y - 2.4) * 0.6 && Y > 2.05 + Math.max(0, -Z - 1.2) * 0.4;
    if (manta) return manchaAp(X, Y, Z, 0.2) ? 0x3a2414 : 0xf4ece0;
    if (Z < 0.5 && Y > 1.6 && manchaAp(X + 5, Y, Z, 0.12)) return 0xf4ece0;
  }
  if (cb.patron === 'pio' && Y > 1.2 && Z < 2.2) {
    const f = Math.sin(X * 1.1 + Z * 1.9 + 0.7) + Math.sin(Y * 2.3 - Z * 1.2 + 1.3) + 0.8 * Math.sin(Z * 2.9 + X * 0.6);
    if (f > 0.9) return blanco;
  }
  return null;
}
function geoPelaje(geo, cb) {
  const k = [cb.color, cb.patron, cb.lucero, cb.calcetines].join('|');
  if (_pelajes.has(k)) return _pelajes.get(k);
  // Sin índices: cada triángulo toma el color de su centro (manchas nítidas, estilo low-poly).
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), P = g.attributes.position, N = g.attributes.normal, n = P.count;
  const c = new Float32Array(n * 3), base = col(cb.color), tmp = new THREE.Color();
  for (let i = 0; i < n; i += 3) {
    let x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0;
    for (let j = i; j < i + 3; j++) { x += P.getX(j); y += P.getY(j); z += P.getZ(j); nx += N.getX(j); ny += N.getY(j); nz += N.getZ(j); }
    // Malla girada -90° en X y escalada ×100: (x, y, z) local -> (x, z, -y) del modelo.
    const v = colorPelaje(cb, x * 33.33, z * 33.33, -y * 33.33, nx / 3, nz / 3, -ny / 3);
    (v == null ? base : tmp.set(v)).toArray(c, i * 3); c.copyWithin(i * 3 + 3, i * 3, i * 3 + 3); c.copyWithin(i * 3 + 6, i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.userData.compartida = true; _pelajes.set(k, g);
  return g;
}

// O5: gira un hueso preparado (`{hueso, q0, pq}`) desde su reposo con ángulos de Euler en el espacio del modelo.
const _e = new THREE.Euler();
export function girar(pr, x = 0, y = 0, z = 0) {
  if (!pr) return;
  _q.setFromEuler(_e.set(x, y, z));
  pr.hueso.quaternion.copy(pr.q0).premultiply(pr.pq).premultiply(_q).premultiply(_pq.copy(pr.pq).invert());
}
// Poses de Stand (deltas sobre la pose montada): [brazoD x,y,z, antebrazoD x, brazoI x,y,z, antebrazoI x, pecho x,y].
// Brazo derecho del personaje = lado -X del modelo. Montado, el brazo apunta al frente: x negativo lo sube (y lo lleva atrás).
export const POSES = {
  brazo: [-0.75, 0.25, 0, 0.75, 0, 0, 0, 0, -0.1, -0.25],   // Johnny: apunta el dedo (Tusk) al frente
  esfera: [-2.3, 0, 0, -0.8, 0, 0, 0, 0, 0, 0.45],      // Gyro: echa atrás el brazo para lanzar la esfera
  felina: [-0.7, 0, 0, 0.5, -0.7, 0, 0, 0.5, 0.35, 0],    // Diego: garras al frente, encorvado
  generica: [-1.8, 0, 0, 0.3, 0, 0, 0, 0, 0, 0],           // brazo en alto
  lazo: [-2.5, 0, 0.35, 0.5, 0, 0, 0, 0, -0.1, -0.2],      // Mountain Tim: voltea el lazo por encima de la cabeza
  spray: [-0.35, -0.35, 0, 0.1, 0, 0, 0, 0, 0.05, -0.35],   // Hot Pants: brazo estirado al frente con el spray
  bola: [-1.4, 0.7, 0, -0.2, 0, 0, 0, 0, 0.05, 0.55],      // Wekapipo: lanzamiento lateral de la bola de acero
  guardia: [-0.5, 0.5, 0, 1.4, -0.5, -0.5, 0, 1.4, 0.4, 0], // Magent: brazos cruzados, encogido dentro de la armadura
  alegre: [-2.6, 0, 0.4, 0.2, -2.6, 0, -0.4, 0.2, -0.2, 0], // Pocoloco: celebra con los dos brazos en alto
  sereno: [0, 0, 0, 0, -0.6, -0.25, 0, 0.9, -0.15, 0.15],   // Norisuke: mano en alto, calmado y erguido
  presidente: [-0.4, 0.9, 0, 1.6, 0, 0, 0, 0, -0.2, 0],     // Valentine: mano al pecho, pecho fuera
  arena: [0.7, 0, 0, -0.6, 0.7, 0, 0, -0.6, 0.45, 0],       // Sandman: brazos atrás, se lanza hacia delante
};

// ---- Caballo (Quaternius, Ultimate Animated Animal Pack). Mira a +Z; 5.7 u de largo -> escala 0.5.
export const ESC_CABALLO = 0.5;
export function caballoGLB(cb) {
  const g = MODELOS.caballo; if (!g) return null;
  const m = cloneSkel(g.scene);
  recolorear(m, {
    Main: cb.color, Main_Light: mezcla(cb.color, 0xffffff, 0.25), Main_Dark: mezcla(cb.color, 0x000000, 0.3),
    Hair: cb.crin, Muzzle: cb.lucero ? 0xf4f0e8 : mezcla(cb.color, 0x000000, 0.45), Hooves: 0x1e1a18,
    Eye_Black: 0x111111, Eye_White: 0xffffff,
  });
  if (cb.patron || cb.lucero || cb.calcetines) m.traverse(o => {
    if (!o.isMesh || o.material.color?.getHex() !== col(cb.color).getHex()) return;
    o.geometry = geoPelaje(o.geometry, cb);
    o.material = _matPelaje ||= new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true, gradientMap: toonMat(0).gradientMap });
  });
  const h = new THREE.Group(); m.scale.setScalar(ESC_CABALLO); h.add(m);
  const mixer = new THREE.AnimationMixer(m), acts = {};
  for (const n of ['Idle', 'Walk', 'Gallop', 'Gallop_Jump', 'Idle_HitReact_Left', 'Idle_Headlow']) {
    const clip = g.animations.find(a => a.name.endsWith('|' + n) || a.name === n);
    if (clip) { const a = mixer.clipAction(clip); a.play(); a.setEffectiveWeight(n === 'Idle' ? 1 : 0); acts[n] = a; }
  }
  const huesos = {}; m.traverse(o => { if (o.isBone) huesos[o.name] = o; });
  if (cb.crinEstilo) crinExtra(m, huesos, cb);
  // O5: puntos de la boca (para las riendas), colgados del hueso Head: siguen el cabeceo del galope.
  if (huesos.Head) { const a = anclar(huesos.Head, m); h.userData.bocas = [-1, 1].map(sd => { const o = new THREE.Object3D(); o.position.set(sd * 0.14, 3.55, 3.25); a.add(o); return o; }); }
  h.userData.legs = ['FrontUpperLegL', 'FrontUpperLegR', 'BackUpperLegL', 'BackUpperLegR'].map(n => huesos[n]).filter(Boolean);
  h.userData.glb = { mixer, acts, w: { Idle: 1 }, huesos };
  return h;
}
// Crin larga (mechones que caen por el lado derecho del cuello) o trenzada (bolas en fila), en los huesos del cuello.
const _gCrin = {};
function crinExtra(m, H, cb) {
  const larga = cb.crinEstilo === 'larga', mat = toonMat(cb.crin);
  const geo = larga ? (_gCrin.l ||= new THREE.BoxGeometry(0.16, 0.95, 0.3).translate(0, -0.42, 0)) : (_gCrin.t ||= new THREE.IcosahedronGeometry(0.17, 0));
  geo.userData.compartida = true;
  // Puntos (modelo sin escalar) sobre la línea superior del cuello, de la cruz a la nuca.
  const pts = [[1.22, 3.11], [1.49, 3.43], [1.86, 3.9], [2.05, 4.15], [2.25, 4.4]];
  const v = new THREE.Vector3();
  pts.forEach(([z, y], i) => {
    // hueso más cercano del cuello/cabeza en la pose actual
    let mejor = null, d0 = 1e9; m.updateWorldMatrix(true, true);
    for (const n of ['Neck1', 'Neck2', 'Neck3', 'Head']) { const b = H[n]; if (!b) continue; b.getWorldPosition(v); m.worldToLocal(v); const d = (v.y - y) ** 2 + (v.z - z) ** 2; if (d < d0) { d0 = d; mejor = b; } }
    if (!mejor) return;
    const a = anclar(mejor, m), p = new THREE.Mesh(geo, mat);
    if (larga) { p.position.set(0.14, y + 0.1, z - 0.05); p.rotation.set(-0.5, 0, -0.35 - (i % 2) * 0.15); }
    else p.position.set(0, y + 0.12, z - 0.02);
    a.add(p);
  });
}
// Mezcla de animaciones del caballo según velocidad relativa y estado (E4).
export function animarCaballoGLB(h, rel, dt, est) {
  const G = h.userData.glb, w = G.w;
  let obj = rel < 0.04 ? 'Idle' : rel < 0.5 ? 'Walk' : 'Gallop';
  if (obj === 'Idle' && est?.agotado) obj = 'Idle_Headlow';
  if (est?.stun) obj = 'Idle_HitReact_Left';
  if (est?.aire) obj = 'Gallop_Jump';
  const k = Math.min(1, dt * 8);
  for (const n in G.acts) { w[n] = (w[n] || 0) + ((n === obj ? 1 : 0) - (w[n] || 0)) * k; G.acts[n].setEffectiveWeight(w[n]); }
  if (G.acts.Walk) G.acts.Walk.timeScale = 0.6 + rel * 2.4;
  if (G.acts.Gallop) G.acts.Gallop.timeScale = (0.55 + rel * 0.6) * (est?.agotado ? 0.8 : 1);
  G.mixer.update(dt);
}

// ---- Jinete (Quaternius, Ultimate Modular Men/Women). Mira a +Z, 1.86 u de alto; caderas a 0.89.
export const ESC_JINETE = 1.15, CADERA = 0.89, CABEZA = 1.68;
const PALETA = {
  hombre: l => ({ Suit: l.ropa, Tie: l.acento, White: 0xf0eee8, Skin: l.piel, Hair: l.pelo, Eyebrows: mezcla(l.pelo, 0x000000, 0.5), Eye: 0x1a1010, Black: 0x2a2018 }),
  mujer: l => ({ Green: l.ropa, LightGreen: mezcla(l.ropa, 0xffffff, 0.2), Gold: l.acento, White: 0xf0eee8, Skin: l.piel, Hair_Brown: l.pelo, Brown: mezcla(l.pelo, 0x000000, 0.6), Brown_02: 0x5a3a20, Brown2: 0x3a2414 }),
};
// La Adventurer trae una mochila a la espalda que no pega con Hot Pants: se quitan sus triángulos
// (centro detrás del torso: Z < -0.125, |X| < 0.14, Y 1.15..1.5 en el modelo) y la manta enrollada encima
// (materiales Green/LightGreen, Y 1.44..1.6, Z < -0.035). Geometría cacheada y compartida.
const _sinMochila = new WeakMap();
function sinMochila(geo, manta) {
  if (_sinMochila.has(geo)) return _sinMochila.get(geo);
  const P = geo.attributes.position, idx = geo.index ? Array.from(geo.index.array) : [...Array(P.count).keys()], keep = [];
  for (let i = 0; i < idx.length; i += 3) {
    let x = 0, y = 0, z = 0;
    for (let j = 0; j < 3; j++) { x += P.getX(idx[i + j]); y += P.getY(idx[i + j]); z += P.getZ(idx[i + j]); }
    // Malla girada -90° en X y escalada ×100: (x, y, z) local -> (x, z, -y) del modelo.
    const X = x * 33.33, Y = z * 33.33, Z = -y * 33.33;
    if (!(Z < -0.125 && Math.abs(X) < 0.14 && Y > 1.15 && Y < 1.5) && !(manta && (Z < -0.035 || Math.abs(X) > 0.17) && Y > 1.44 && Y < 1.6)) keep.push(idx[i], idx[i + 1], idx[i + 2]);
  }
  const g = geo.clone(); g.setIndex(keep); g.userData.compartida = true;
  _sinMochila.set(geo, g); return g;
}
// Devuelve { modelo, cabeza (soporte alineado con el modelo en el centro de la cabeza, en unidades procedurales), manos }.
export function jineteGLB(d, montado) {
  const tipo = d.look.modelo === 'mujer' ? 'mujer' : 'hombre', g = MODELOS[tipo]; if (!g) return null;
  const m = cloneSkel(g.scene);
  if (tipo === 'mujer') m.traverse(o => { if (o.isMesh && o.name.startsWith('Adventurer_Body')) o.geometry = sinMochila(o.geometry, /Green/.test(o.material.name)); });
  recolorear(m, PALETA[tipo](d.look));
  const H = {}; m.traverse(o => { if (o.isBone) H[o.name] = o; });
  m.updateWorldMatrix(true, true);
  // Pose: brazos abajo (desde la T) y hacia delante; montado: piernas abiertas y flexionadas.
  rotar(H['UpperArmL'], 'z', -1.25); rotar(H['UpperArmR'], 'z', 1.25);
  rotar(H['UpperArmL'], 'x', montado ? -0.9 : -0.2); rotar(H['UpperArmR'], 'x', montado ? -0.9 : -0.2);
  if (montado) { rotar(H['UpperArmL'], 'y', -0.35); rotar(H['UpperArmR'], 'y', 0.35); }
  rotar(H['LowerArmL'], 'x', montado ? -0.7 : -0.3); rotar(H['LowerArmR'], 'x', montado ? -0.7 : -0.3);
  if (montado) {
    rotar(H['UpperLegL'], 'x', -1.35); rotar(H['UpperLegR'], 'x', -1.35);
    rotar(H['UpperLegL'], 'z', 0.45); rotar(H['UpperLegR'], 'z', -0.45);
    rotar(H['LowerLegL'], 'x', 1.5); rotar(H['LowerLegR'], 'x', 1.5);
  }
  m.updateWorldMatrix(true, true);
  // Soporte de cabeza: hijo del hueso Head con la orientación del modelo; 1 u procedural = 0.36 u del modelo.
  const cabeza = new THREE.Group(), hb = H.Head;
  if (hb) {
    const qh = new THREE.Quaternion(), sh = new THREE.Vector3(), ph = new THREE.Vector3();
    hb.matrixWorld.decompose(ph, qh, sh);
    const qi = qh.clone().invert();
    cabeza.quaternion.copy(qi); cabeza.scale.setScalar(0.36 / sh.x);
    cabeza.position.copy(new THREE.Vector3(0, CABEZA - ph.y, 0.03).applyQuaternion(qi).divideScalar(sh.x));
    hb.add(cabeza);
  }
  const manos = ['HandL', 'HandR'].map(n => H[n] ? H[n].getWorldPosition(new THREE.Vector3()) : new THREE.Vector3());
  // Piernas para correr a pie: cuaternión de reposo y orientación (en el modelo) del padre.
  const prep = n => H[n] && ({ hueso: H[n], q0: H[n].quaternion.clone(), pq: H[n].parent.getWorldQuaternion(new THREE.Quaternion()) });
  const piernas = ['UpperLegL', 'UpperLegR'].map(prep).filter(Boolean);
  // O5: huesos que se animan cada fotograma (reposo = la pose de arriba).
  const rig = {}; for (const n of ['UpperArmL', 'UpperArmR', 'LowerArmL', 'LowerArmR', 'Chest', 'Head']) rig[n] = prep(n);
  return { modelo: m, cabeza, manos, huesos: H, piernas, rig };
}

// ---- Scary Monsters (O3a): Diego convertido en velociraptor (Quaternius, Animated Dinosaur Pack), escamas verdes.
export function raptorGLB(montado) {
  const g = MODELOS.raptor; if (!g) return null;
  const m = cloneSkel(g.scene);
  recolorear(m, { LightBrown: 0x8fdc6a, Brown: 0x3fa04a, Black: 0x14200f });
  m.scale.setScalar(0.26); m.position.set(0, montado ? -0.55 : -1.3, 0.2);
  const r = new THREE.Group(); r.add(m);
  const mixer = new THREE.AnimationMixer(m), clip = g.animations.find(a => /\|?Velociraptor_(Idle)$/.test(a.name)) || g.animations[0];
  if (clip) mixer.clipAction(clip).play();
  r.userData.mixer = mixer; r.visible = false;
  return r;
}

// ---- O9: LOD intermedio. Agrupamiento de vértices en rejilla (celda = alto/celdas en unidades del modelo): cada vértice
// se sustituye por el primero de su celda (conserva sus pesos de esqueleto y colores) y se quitan los triángulos degenerados.
// Cada malla con esqueleto pasa a un THREE.LOD [completa, reducida desde `dist` u] que comparte esqueleto y material;
// el renderer elige el nivel por distancia a la cámara. Geometría reducida cacheada y compartida.
const _reducidas = new WeakMap();
export function reducirGeo(geo, celda) {
  const k = Math.round(celda * 1e6), c = _reducidas.get(geo); if (c?.k === k) return c.g;
  const P = geo.attributes.position, rep = new Map(), map = new Uint32Array(P.count);
  for (let i = 0; i < P.count; i++) {
    const key = Math.floor(P.getX(i) / celda) + ',' + Math.floor(P.getY(i) / celda) + ',' + Math.floor(P.getZ(i) / celda);
    let r = rep.get(key); if (r === undefined) rep.set(key, r = i); map[i] = r;
  }
  const idx = geo.index ? geo.index.array : Array.from({ length: P.count }, (_, i) => i), out = [];
  for (let i = 0; i < idx.length; i += 3) { const a = map[idx[i]], b = map[idx[i + 1]], d = map[idx[i + 2]]; if (a !== b && b !== d && a !== d) out.push(a, b, d); }
  const g = geo.clone(); g.setIndex(out); g.clearGroups(); g.userData.compartida = true;
  _reducidas.set(geo, { k, g }); return g;
}
const _ws = new THREE.Vector3();
export function conLOD(root, alto, celdas = 40, dist = 14) {
  root.updateWorldMatrix(true, true);
  const rs = root.getWorldScale(new THREE.Vector3()).x, mallas = [];
  root.traverse(o => { if (o.isSkinnedMesh && !o.geometry.groups.length) mallas.push(o); });
  for (const o of mallas) {
    const red = o.clone(); red.geometry = reducirGeo(o.geometry, alto / celdas / (o.getWorldScale(_ws).x / rs));
    const lod = new THREE.LOD(); lod.name = o.name + '_LOD';
    lod.position.copy(o.position); lod.quaternion.copy(o.quaternion); lod.scale.copy(o.scale);
    o.parent.add(lod); o.parent.remove(o);
    for (const m of [o, red]) { m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1); }
    lod.addLevel(o, 0); lod.addLevel(red, dist, 0.05);
  }
  return root;
}

// ---- Figuras de Stand (O4): humanoide CC0 de un color como base fantasmal (Suit = esbelto; Knight = acorazado).
// Devuelve un grupo con origen en el suelo mirando a +Z, de altura `alto`; `userData.cabeza`/`pecho` son anclajes
// en unidades del modelo (cabeza del Suit en y≈1.59; del Knight en y≈4.1) para añadir piezas propias.
const ALTO_FIG = { hombre: 1.86, caballero: 6.0 };
const POSES_FIG = {
  cruzados: H => { for (const [n, sd] of [['L', 1], ['R', -1]]) { rotar(H['UpperArm' + n], 'x', -1.3); rotar(H['LowerArm' + n], 'y', -sd * 1.45); } },
  apunta: H => { rotar(H.UpperArmR, 'x', -1.5); rotar(H.UpperArmR, 'y', -0.2); rotar(H.UpperArmL, 'x', -0.3); },
  guardia: H => { for (const n of ['L', 'R']) { rotar(H['UpperArm' + n], 'x', -0.5); rotar(H['LowerArm' + n], 'x', -1.0); } },
};
export function figuraGLB(tipo, mapa, pose, alto) {
  const g = MODELOS[tipo]; if (!g) return null;
  const m = cloneSkel(g.scene);
  recolorear(m, mapa);
  const H = {}; m.traverse(o => { if (o.isBone) H[o.name] = o; });
  const idle = g.animations.find(a => /Idle$/.test(a.name));
  if (idle) { const mx = new THREE.AnimationMixer(m); mx.clipAction(idle).play(); mx.update(0.4); } // postura de reposo fija
  else { rotar(H.UpperArmL, 'z', -1.25); rotar(H.UpperArmR, 'z', 1.25); } // Suit: de la T a brazos abajo
  m.updateWorldMatrix(true, true);
  POSES_FIG[pose]?.(H);
  m.updateWorldMatrix(true, true);
  const mano = H.HandR || H.PalmR, manoPos = mano ? mano.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(); // en coords. del modelo
  const r = new THREE.Group(); m.scale.setScalar(alto / ALTO_FIG[tipo]); r.add(m); r.userData.manoPos = manoPos;
  r.userData.cabeza = H.Head ? anclar(H.Head, m) : m;
  r.userData.pecho = H.Chest || H.Torso ? anclar(H.Chest || H.Torso, m) : m;
  r.userData.manoD = mano ? anclar(mano, m) : m;
  return r;
}

// Modelo estático recoloreado y escalado (con la postura `Idle` fija si la trae). Para figuras y decorados animales.
export function estaticoGLB(tipo, mapa, escala, clip = 'Idle') {
  const g = MODELOS[tipo]; if (!g) return null;
  const m = cloneSkel(g.scene); recolorear(m, mapa);
  const a = g.animations.find(x => x.name.endsWith(clip));
  if (a) { const mx = new THREE.AnimationMixer(m); mx.clipAction(a).play(); mx.update(0.4); }
  const r = new THREE.Group(); m.scale.setScalar(escala); r.add(m); return r;
}

// ---- O6: móviles de F6b (bisontes y carruajes) horneados a UNA geometría estática con color por vértice, para
// `InstancedMesh` (1 draw call por tipo). Pose fija tomada de un clip (galope). Material: `MATERIAL_MOVIL`.
// Origen en el suelo, mirando a +Z. Devuelve null si el modelo no cargó (el render usa su respaldo procedural).
const _v3 = new THREE.Vector3();
function hornear(root, mapa, matriz) {
  root.updateMatrixWorld(true);
  const gs = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    const I = o.geometry.index, P = o.geometry.attributes.position, n = I ? I.count : P.count; // sin índices: 3 vértices por triángulo
    const pos = new Float32Array(n * 3), colA = new Float32Array(n * 3), c = new THREE.Color(mapa[o.material.name] ?? o.material.color.getHex());
    for (let i = 0; i < n; i++) {
      const k = I ? I.getX(i) : i;
      _v3.fromBufferAttribute(P, k);
      if (o.isSkinnedMesh) o.applyBoneTransform(k, _v3); // posa el vértice con el esqueleto
      _v3.applyMatrix4(o.matrixWorld).applyMatrix4(matriz).toArray(pos, i * 3); c.toArray(colA, i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(colA, 3));
    gs.push(g);
  });
  const m = gs.length ? mergeGeometries(gs) : null; if (!m) return null;
  m.computeVertexNormals(); m.userData.compartida = true; // sin índices: normales planas (low-poly)
  return m;
}
function posado(tipo, clip, t) {
  const g = MODELOS[tipo]; if (!g) return null;
  const m = cloneSkel(g.scene), a = g.animations.find(x => x.name.endsWith('|' + clip));
  if (a) { const mx = new THREE.AnimationMixer(m); mx.clipAction(a).play(); mx.update(t); }
  return m;
}
const _moviles = {};
export const MATERIAL_MOVIL = new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true, gradientMap: toonMat(0).gradientMap });
export function geoMovil(tipo) {
  if (tipo in _moviles) return _moviles[tipo];
  let geo = null;
  if (tipo === 'bisonte') { // Quaternius Bull recoloreado de bisonte (pelaje pardo oscuro, cabeza y joroba más oscuras); ~3.4 u de largo
    const m = posado('bisonte', 'Gallop', 0.25);
    if (m) geo = hornear(m, { Main: 0x5a3a22, Main_Light: 0x3a2414, Muzzle: 0x2a1a10, Hooves: 0x1a1410, Horns: 0x1e1a16, Eye_Black: 0x111111, Eye_White: 0xffffff }, new THREE.Matrix4().makeScale(0.42, 0.42, 0.42));
  } else if (tipo === 'carruaje') { // carro de Medieval Village (×2.8, pintado de negro) tirado por un caballo al galope
    const carro = MODELOS.carro?.scene.clone(), cab = posado('caballo', 'Gallop', 0.3);
    if (carro && cab) {
      const a = hornear(carro, { Wood: 0x1e1a1a, DarkWood: 0x2a1c14, Red: 0x8a1a1a, Beige: 0xd8c8a0, Stone_Dark: 0x3a3a3a }, new THREE.Matrix4().makeScale(2.8, 2.8, 2.8).premultiply(new THREE.Matrix4().makeTranslation(0, 0, -1.2)));
      const b = hornear(cab, { Main: 0x2a2020, Main_Light: 0x3a3030, Main_Dark: 0x1a1414, Hair: 0x111111, Muzzle: 0x1a1414, Hooves: 0x111111 }, new THREE.Matrix4().makeScale(0.45, 0.45, 0.45).premultiply(new THREE.Matrix4().makeTranslation(0, 0, 1.6)));
      geo = a && b ? mergeGeometries([a, b]) : a || b; if (geo) geo.userData.compartida = true;
    }
  }
  return (_moviles[tipo] = geo);
}

// ---- O10: obstáculos con modelos CC0 (Quaternius Ultimate Nature / Medieval Village) horneados a una geometría
// estática con color por vértice (1 InstancedMesh por tipo, `MATERIAL_MOVIL`). Se normalizan: base en y=0, centrados
// en XZ y escalados para que su medida `eje` valga `medida` (igual que las primitivas de respaldo, para r = 1).
// Devuelve null si el modelo no cargó (obstaclesFx usa entonces la primitiva).
const OBST = {
  cactus: ['ob_cactus', 'y', 3.2, { Green: 0x3f8f3a, LightOrange: 0xe0a040 }],
  roca: ['ob_roca', 'xz', 2.2, { Rock: 0x8a8a90 }, 1.5], // [modelo, eje, medida, colores, alto máx. (aplasta en Y)]
  roca_grande: ['ob_roca', 'xz', 2.3, { Rock: 0x70707a }, 2.1],
  arbol: ['ob_pino', 'y', 4.6, { Wood: 0x6a4a2a, Green: 0x2f7a3a }],
  tronco: ['ob_tronco', 'xz', 2.8, { Wood: 0x6a4a2a, Mushroom_Top: 0xb04030, Mushroom_Bottom: 0xe8d8c0 }],
  valla: ['ob_valla', 'xz', 3.2, { Wood: 0xb88a50 }],
  carro: ['carro', 'xz', 3.6, { Wood: 0x7a3a2a, DarkWood: 0x4a2a1a, Red: 0x9a2a2a, Beige: 0xd8c8a0, Stone_Dark: 0x3a3a3a }],
};
const _obst = {};
export function geoObstaculo(tipo) {
  if (tipo in _obst) return _obst[tipo];
  const d = OBST[tipo], g = d && MODELOS[d[0]];
  let geo = g ? hornear(g.scene.clone(), d[3], new THREE.Matrix4()) : null;
  if (geo) {
    geo.computeBoundingBox();
    const b = geo.boundingBox, sx = b.max.x - b.min.x, sy = b.max.y - b.min.y, sz = b.max.z - b.min.z;
    if (d[1] === 'xz' && sz > sx) geo.rotateY(Math.PI / 2); // eje largo sobre X, como el tronco/valla de respaldo
    geo.computeBoundingBox();
    const c = new THREE.Vector3(); geo.boundingBox.getCenter(c);
    geo.translate(-c.x, -geo.boundingBox.min.y, -c.z);
    const s = d[2] / (d[1] === 'y' ? sy : Math.max(sx, sz));
    const sy2 = d[4] ? Math.min(s, d[4] / sy) : s; // las rocas del pack son lajas altas: se aplastan
    geo.scale(s, sy2, s); if (sy2 !== s) geo.computeVertexNormals(); geo.userData.compartida = true;
    if (tipo === 'arbol') geo = reducirGeo(geo, 0.22); // pino: 2.2k -> ~1k triángulos (hay decenas por etapa); el carro se rompe al reducir
  }
  return (_obst[tipo] = geo);
}
