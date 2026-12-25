import * as THREE from 'three';
import { buildRacer, animateRacer } from '../render/characters.js';
import { getRacer } from '../data/racers.js';
import { STAGES } from '../data/stages.js';
import { varianteDe } from '../data/vestuario.js';
import { leerPerfil } from '../perfil.js';
import { opts } from '../options.js';
import { buildTrofeo } from '../render/trofeoBloque.js';
import { Atmosfera } from '../render/atmosfera.js';
import { GradasArena, uGente } from '../render/gradas.js';
import { materialSuelo, hornear } from '../render/escenarioBloque.js';
import { rascacieloGeo } from '../render/ciudadBloque.js';
import { Vfx } from '../render/vfx.js';
import { Acabado } from '../render/post.js';
import { cara } from './retratos.js';
import { nombreCorto } from './etiquetas.js';

// FINAL DEL CAMPEONATO: ceremonia en Nueva York al atardecer. Podio con alfombra, gradas llenas, rascacielos, trofeo y fuegos. Spec: docs/specs/campeon.md.
const css = `#campeon{position:fixed;inset:0;z-index:30;background:#1d1526;color:#fff;font:600 16px/1.25 var(--ui);overflow:hidden}#campeon canvas{position:absolute;inset:0;width:100%;height:100%}#campeon::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(#1d1526b0 0,#1d152600 26%,#1d152600 70%,#1d1526d0 100%)}#campeon>div{position:absolute;z-index:1}
#campeon .ti{left:0;right:0;top:20px;text-align:center;animation:cpT .7s .3s cubic-bezier(.15,1.4,.3,1) both}@keyframes cpT{0%{opacity:0;transform:scale(1.8)}100%{opacity:1;transform:none}}#campeon small{font:800 clamp(13px,1.6vw,18px)/1 var(--ui);letter-spacing:.16em;color:var(--hueso)}#campeon h1{margin:8px 0 2px;font:400 clamp(34px,6.4vw,84px)/1 var(--tit);color:var(--oro);text-shadow:0 6px 0 #1d1526,0 0 40px #ff9a2a90}#campeon h2{margin:0;font:italic 800 clamp(18px,2.5vw,32px)/1.2 var(--ui);text-shadow:0 3px 0 #1d1526}
#campeon .gc{right:26px;top:50%;transform:translateY(-44%);width:min(370px,31vw);animation:cpG .6s 1.6s ease-out both}@keyframes cpG{from{opacity:0;translate:60px 0}to{opacity:1;translate:0 0}}#campeon .gc div{display:grid;grid-template-columns:34px 30px 1fr auto;gap:9px;align-items:center;background:#1d1526c4;border-radius:10px;padding:5px 12px;margin-bottom:5px;font-size:16px}#campeon .gc b{font:italic 800 18px var(--ui);color:var(--oro)}#campeon .gc em{font:800 17px var(--ui)}#campeon .gc .yo{background:var(--oro);color:var(--tinta)}#campeon .gc .yo b{color:var(--tinta)}
#campeon .bo{left:0;right:0;bottom:22px;display:flex;justify-content:center;gap:12px;animation:cpG .5s 2.2s both}#campeon button{font:800 20px var(--ui);padding:13px 26px;border:0;border-radius:14px;cursor:pointer;background:var(--hueso);color:var(--tinta);box-shadow:0 5px 0 #0008}#campeon button.n{background:var(--rojo);color:#fff;box-shadow:0 5px 0 #7c1a10}#campeon .re{color:var(--oro);font-weight:800}
@media (max-height:500px){#campeon .ti{top:8px;right:36vw}#campeon .gc{width:33vw;top:52%}#campeon .gc div{padding:1px 10px;margin-bottom:3px;font-size:13px;grid-template-columns:28px 22px 1fr auto}#campeon .gc .cara{width:20px!important;height:20px!important}#campeon .bo{right:36vw;bottom:10px}#campeon button{font-size:16px;padding:9px 18px}}
@media (orientation:portrait){#campeon .ti{top:26px}#campeon .gc{right:14px;left:14px;width:auto;top:auto;bottom:92px;transform:none;max-height:37vh;overflow:auto}#campeon .gc div{padding:3px 12px;margin-bottom:4px}#campeon .bo{bottom:18px}#campeon button{padding:13px 18px;font-size:18px}}`;
export function showChampion(camp, playerId, nuevos, { onNuevo, onMenu, fanfare, apodos = {}, volver }) {
  if (!document.getElementById('cp-css')) { const s = document.createElement('style'); s.id = 'cp-css'; s.textContent = css; document.head.appendChild(s); }
  const gc = camp.general(), pos = gc.findIndex(g => g.id === playerId) + 1, el = document.createElement('div'), cv = document.createElement('canvas'), ui = document.createElement('div'); el.id = 'campeon'; ui.style.cssText = 'inset:0';
  ui.innerHTML = `<div class="ti" style="position:absolute"><small>DE SAN DIEGO A NUEVA YORK · 6000 KM</small><h1>${pos === 1 ? '¡CAMPEÓN!' : pos && pos <= 3 ? '¡AL PODIO!' : 'FIN DE LA CARRERA'}</h1><h2>${pos === 1 ? getRacer(playerId).nombre + ' gana la Steel Ball Run' : 'Gana ' + (apodos[gc[0].id] ? apodos[gc[0].id] + ' con ' : '') + getRacer(gc[0].id).nombre + (pos ? ' · Tú has quedado ' + pos + '.º' : '')}</h2>${nuevos.length ? `<div class="re">¡Récord nuevo! ${nuevos.join(' · ')}</div>` : ''}</div>
<div class="gc" style="position:absolute">${gc.map((g, i) => `<div class="${g.id === playerId ? 'yo' : ''}"><b>${i + 1}.º</b>${cara(g.id, 28)}<span>${apodos[g.id] ? apodos[g.id] + ' · ' : ''}${nombreCorto(getRacer(g.id))}</span><em>${g.puntos} pts</em></div>`).join('')}</div><div class="bo" style="position:absolute"><button class="n">${volver || 'Otro campeonato'}</button><button class="m">Menú</button></div>`;
  el.append(cv, ui); document.body.appendChild(el);
  const tactil = innerWidth < 900 || innerHeight < 500, renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true }), stage = STAGES[6], scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.3, 1200); scene.background = new THREE.Color(stage.cielo); scene.fog = new THREE.Fog(stage.cielo, 60, 330);
  const mide = () => { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tactil ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 58 : 42; if (cam.aspect < 1) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.13, innerWidth, innerHeight); else cam.setViewOffset(innerWidth, innerHeight, innerWidth * 0.1, 0, innerWidth, innerHeight); cam.updateProjectionMatrix(); }; mide(); addEventListener('resize', mide);
  const atm = new Atmosfera(scene, stage); atm.radio = 20; atm.sombras(renderer, tactil ? 1 : 2); const vc = new THREE.MeshLambertMaterial({ vertexColors: true }), pon = (g, x, y, z, s = 1, r = 0, sombra = true) => { const m = new THREE.Mesh(g, vc); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = r; m.castShadow = sombra; m.receiveShadow = true; scene.add(m); return m; };
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(170, 40).rotateX(-Math.PI / 2), materialSuelo(stage, 340)); suelo.receiveShadow = true; scene.add(suelo); const gr = new GradasArena(scene, stage, 21, { ligero: true }); gr.emo = 1;
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + 0.1, d = 78 + (i * 37 % 5) * 15; pon(rascacieloGeo([18, 27, 37][i % 3], [0x8a8a96, 0x9a8a78, 0x7a8492][i % 3]), Math.sin(a) * d, 0, Math.cos(a) * d, 1.5, a, false); }
  { // podio de tres escalones, alfombra roja y arco
    const O = 0xffc93c, R = 0xc8322a, p = [[4.6, 0.12, 22, R, 0, 0.06, 11], [0.3, 0.14, 22, O, 2.2, 0.07, 11], [0.3, 0.14, 22, O, -2.2, 0.07, 11], [17, 0.5, 8.5, 0xf6f0e2, 0, 0.25, 0], [17.4, 0.14, 8.9, O, 0, 0.5, 0]]; for (const [x, h, c, n] of [[0, 2.6, 0xffc93c, 1], [-5, 1.9, 0xd8dee8, 2], [5, 1.4, 0xe0924a, 3]]) { p.push([4.6, h, 5.4, c, x, 0.5 + h / 2, 0], [4.8, 0.16, 5.6, 0xfffaf0, x, 0.5 + h, 0], [2, 1.1, 0.12, 0x1d1526, x, 0.5 + h * 0.5, 2.74]); for (let q = 0; q < n; q++) p.push([0.22, 0.74, 0.12, 0xfffaf0, x + (q - (n - 1) / 2) * 0.46, 0.5 + h * 0.5, 2.82]); }
    for (const s of [-1, 1]) p.push([1.2, 13, 1.2, 0x2a3a6a, s * 11, 6.5, -5], [1.6, 0.6, 1.6, O, s * 11, 13, -5]); p.push([24, 2.6, 1, 0x2a3a6a, 0, 12, -5], [24.4, 0.3, 1.2, O, 0, 13.4, -5], [24.4, 0.3, 1.2, O, 0, 10.7, -5]); for (let i = 0; i < 9; i++) p.push({ g: new THREE.OctahedronGeometry(0.62, 0), c: i % 2 ? 0xfffaf0 : O, p: [-9.6 + i * 2.4, 12, -4.3], r: [0, 0, 0] }); const m = new THREE.Mesh(hornear(p), vc); m.castShadow = m.receiveShadow = true; scene.add(m); }
  const perfil = leerPerfil(), modelos = [[0, 0, 3.18], [1, -5, 2.48], [2, 5, 1.98]].filter(([k]) => gc[k]).map(([k, x, y]) => { const d = getRacer(gc[k].id), v = gc[k].id === playerId ? varianteDe(playerId, perfil.vestuario?.puesto?.[playerId]) : undefined, m = buildRacer(v ? { ...d, variante: v } : d, { detalle: 'alto' }); m.position.set(x, y, 0); m.traverse(o => { if (o.isMesh && o.material?.type !== 'MeshBasicMaterial') o.castShadow = true; }); scene.add(m); m.userData.x0 = x; return m; });
  const trofeo = buildTrofeo(); trofeo.material.userData.propio = true; trofeo.scale.setScalar(0.85); scene.add(trofeo);
  const vfx = new Vfx(scene, { ligero: tactil, reducir: () => !!opts.reducirDestellos }); let post = null; try { if (!tactil && opts.cine !== false && opts.calidad !== 'baja') { post = new Acabado(renderer, stage.decor, atm.dir, atm.A.sol); post.calidad(2); } } catch (e) { console.warn('campeón', e); }
  const C = [[0xff5a4a, 0xffe08a], [0x4ac8ff, 0xffffff], [0xffc93c, 0xfff6d0], [0x7ddc5a, 0xe0ffd0], [0xff7ad0, 0xffe0f4]], t0 = performance.now(); let last = t0, tf = 0.6, tc = 0.3;
  renderer.setAnimationLoop(t => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; const s = (t - t0) / 1000, e = Math.min(1, s / 4), q = 1 - (1 - e) ** 3, a = Math.sin(s * 0.16) * 0.62 * q - 0.5 * (1 - q), d = 40 - 21.5 * q, y = 12 - 7 * q; cam.position.set(Math.sin(a) * d, y, Math.cos(a) * d); cam.lookAt(0, 4.6, 0);
    atm.update(s, cam, 0, 0, 0, 0); gr.update(dt, 0, 0, { fin: true }); uGente.uEmo.value = 1; trofeo.position.set(0, 8.6 + Math.sin(s * 2) * 0.2, 0.2); trofeo.rotation.y = s * 1.1;
    modelos.forEach((m, i) => { m.rotation.y = Math.sin(s * 0.7 + i) * 0.35; animateRacer(m, s * 4, i ? 1.5 : 4, dt); });
    if ((tf -= dt) <= 0) { tf = opts.reducirDestellos ? 1.4 : 0.45; const c = C[Math.random() * C.length | 0], w = Math.random() * 1.8 - 0.9; vfx.fuego(Math.sin(w) * -60, 26 + Math.random() * 26, -Math.cos(w) * 60, c[0], c[1], 0.8 + Math.random() * 0.5); } if ((tc -= dt) <= 0) { tc = 0.55; for (const k of [-1, 1]) vfx.confeti(k * 12, 1, 5, 14, -k * 0.5, -0.1, 19); }
    vfx.subir(dt); if (post) { post.update(dt, 0); post.render(scene, cam); } else renderer.render(scene, cam);
  });
  const cerrar = () => {
    renderer.setAnimationLoop(null); removeEventListener('resize', mide);
    scene.traverse(o => { if (!o.geometry?.userData?.compartida) o.geometry?.dispose(); if (o.material?.map && !o.material.map.userData?.cacheada) o.material.map.dispose?.(); if (o.material?.userData?.propio) o.material.dispose?.(); });
    renderer.dispose(); renderer.forceContextLoss?.(); el.remove(); // QA-159
  };
  ui.querySelector('.n').onclick = () => { cerrar(); onNuevo(); }; ui.querySelector('.m').onclick = () => { cerrar(); onMenu(); };
  fanfare && fanfare();
}
