// Modelos 3D CC0 (.glb, Quaternius) para caballos y jinetes. Ver public/models/README.md y CREDITS.md.
// Se precargan una vez (precargarModelos) antes de construir escenas; si algo falla, characters.js usa
// el modelo procedural de respaldo. En Node (tests) no se carga nada.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkel } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { toonMat } from './toon.js';

const RUTAS = { caballo: 'models/caballos/caballo.glb', hombre: 'models/jinetes/hombre.glb', mujer: 'models/jinetes/mujer.glb', raptor: 'models/stands/raptor.glb' };
export const MODELOS = {};
let promesa = null;

export function precargarModelos(timeout = 10000, onProgreso) {
  if (promesa) return promesa;
  if (typeof window === 'undefined' || new URLSearchParams(location.search).has('procedural')) return (promesa = Promise.resolve(MODELOS));
  const base = import.meta.env?.BASE_URL ?? './', loader = new GLTFLoader();
  const total = Object.keys(RUTAS).length; let hechos = 0, fallos = 0;
  const avance = () => { hechos++; onProgreso?.(hechos, total); };
  const todo = Promise.all(Object.entries(RUTAS).map(([k, r]) => loader.loadAsync(base + r)
    .then(g => { g.scene.traverse(o => { if (o.geometry) o.geometry.userData.compartida = true; }); MODELOS[k] = g; })
    .catch(e => { fallos++; console.warn('Modelo no cargado (se usa respaldo):', r, e?.message); })
    .then(avance)));
  return (promesa = Promise.race([todo, new Promise(res => setTimeout(res, timeout))]).then(() => { MODELOS.incompleto = fallos > 0 || hechos < total; return MODELOS; }));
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
  const h = new THREE.Group(); m.scale.setScalar(ESC_CABALLO); h.add(m);
  const mixer = new THREE.AnimationMixer(m), acts = {};
  for (const n of ['Idle', 'Walk', 'Gallop', 'Gallop_Jump', 'Idle_HitReact_Left', 'Idle_Headlow']) {
    const clip = g.animations.find(a => a.name.endsWith('|' + n) || a.name === n);
    if (clip) { const a = mixer.clipAction(clip); a.play(); a.setEffectiveWeight(n === 'Idle' ? 1 : 0); acts[n] = a; }
  }
  const huesos = {}; m.traverse(o => { if (o.isBone) huesos[o.name] = o; });
  h.userData.legs = ['FrontUpperLegL', 'FrontUpperLegR', 'BackUpperLegL', 'BackUpperLegR'].map(n => huesos[n]).filter(Boolean);
  h.userData.glb = { mixer, acts, w: { Idle: 1 }, huesos };
  return h;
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
// Devuelve { modelo, cabeza (soporte alineado con el modelo en el centro de la cabeza, en unidades procedurales), manos }.
export function jineteGLB(d, montado) {
  const tipo = d.look.modelo === 'mujer' ? 'mujer' : 'hombre', g = MODELOS[tipo]; if (!g) return null;
  const m = cloneSkel(g.scene);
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
  const piernas = ['UpperLegL', 'UpperLegR'].filter(n => H[n]).map(n => ({ hueso: H[n], q0: H[n].quaternion.clone(), pq: H[n].parent.getWorldQuaternion(new THREE.Quaternion()) }));
  return { modelo: m, cabeza, manos, huesos: H, piernas };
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
