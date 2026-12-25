// CINE: presentación del definitivo (retrato, franja y nombre), derribos encadenados y premio de la ruleta. Solo DOM encima del juego.
import * as THREE from 'three';
import { buildRacer } from '../render/characters.js';
const hex = c => '#' + c.toString(16).padStart(6, '0');
// Retrato del corredor (el mismo modelo del juego, de tres cuartos y desde abajo). Se dibuja una vez y se guarda como imagen.
export function retrato(def, luz = 0xffffff, w = 760, h = 520) {
  try {
    const cv = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, alpha: true }); r.setSize(w, h, false); r.setClearColor(0, 0); const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, w / h, 0.1, 60);
    s.add(new THREE.HemisphereLight(0xffffff, 0x6a5a7a, 1.15)); const k = new THREE.DirectionalLight(0xfff2d8, 1.5), b = new THREE.DirectionalLight(luz, 2.4); k.position.set(5, 6, 6); b.position.set(-6, 4, -5); s.add(k, b);
    const m = buildRacer(def, { detalle: 'alto' }); s.add(m); m.updateMatrixWorld(true); const cab = cabeza(m); c.position.set(cab.x + 3.7, cab.y - 0.25, cab.z + 3.3); c.lookAt(cab.x - 0.1, cab.y - 0.3, cab.z); r.render(s, c); const u = cv.toDataURL('image/png');
    s.traverse(o => { if (!o.geometry?.userData?.compartida) o.geometry?.dispose(); if (o.material?.map && !o.material.map.userData?.cacheada) o.material.map.dispose?.(); }); r.dispose(); r.forceContextLoss?.(); return u;
  } catch { return null; }
}
function cabeza(m) { let y = 0; const b = new THREE.Box3(), t = new THREE.Box3(); m.traverse(o => { if (o.isMesh && o.visible) { t.setFromObject(o); if (t.max.y > y) { y = t.max.y; b.copy(t); } } }); const c = b.getCenter(new THREE.Vector3()); c.y = y - 0.55; return c; }
const css = `#consejo kbd{display:inline-block;margin:0 3px;padding:1px 9px 2px;border-radius:7px;background:#fff6e2;color:#1d1526;font:800 .95em/1.25 var(--ui);box-shadow:0 3px 0 #b9a88a}#cine{position:fixed;inset:0;z-index:7;pointer-events:none;overflow:hidden;font-family:var(--ui);display:none}#cine.on{display:block}
#cine .b{position:absolute;left:0;right:0;height:9vh;background:#0b0710;animation:ciB 1.05s ease both}#cine .b.t{top:0}#cine .b.p{bottom:0;animation-name:ciP}@keyframes ciB{0%,100%{transform:translateY(-100%)}14%,84%{transform:none}}@keyframes ciP{0%,100%{transform:translateY(100%)}14%,84%{transform:none}}
#cine .f{position:absolute;left:-12%;right:-12%;top:50%;height:min(46vh,430px);margin-top:calc(min(46vh,430px)/-2);transform:rotate(-7deg);overflow:hidden;background:linear-gradient(100deg,var(--c2),var(--c1) 55%,var(--c3));border-block:6px solid #fff;box-shadow:0 0 0 6px #0b0710,0 0 60px var(--c1);animation:ciF 1.05s cubic-bezier(.2,.9,.2,1) both}@keyframes ciF{0%{clip-path:inset(50% 0 50% 0)}16%,80%{clip-path:inset(-30px 0 -30px 0)}100%{clip-path:inset(50% 0 50% 0)}}
#cine .r{position:absolute;inset:-10% -60%;background:repeating-linear-gradient(90deg,#fff0 0 34px,#ffffff38 34px 40px,#fff0 40px 96px,#ffffff22 96px 99px);animation:ciR .5s linear infinite}@keyframes ciR{to{transform:translateX(-198px)}}
#cine img{position:absolute;left:9%;bottom:-4%;height:128%;transform:rotate(7deg);filter:drop-shadow(10px 0 0 #0b0710a0) drop-shadow(0 0 22px #fff8);animation:ciI 1.05s cubic-bezier(.15,.9,.25,1) both}@keyframes ciI{0%{translate:-70% 0}20%{translate:3% 0}78%{translate:7% 0}100%{translate:90% 0}}
#cine .n{position:absolute;right:15%;top:50%;transform:translateY(-50%);text-align:right;color:#fff;max-width:52%;animation:ciN 1.05s cubic-bezier(.15,.9,.25,1) both}@keyframes ciN{0%,8%{translate:80% 0;opacity:0}26%{translate:0 0;opacity:1}78%{translate:-4% 0;opacity:1}100%{translate:-90% 0;opacity:0}}
#cine .n b{display:block;font:400 clamp(30px,6.4vw,92px)/1 var(--tit);text-shadow:0 5px 0 #0b0710,0 0 26px #0b0710aa}#cine .n i{display:inline-block;margin-bottom:10px;padding:3px 14px;font:italic 800 clamp(15px,2vw,26px)/1.2 var(--ui);background:#0b0710;color:var(--c4);letter-spacing:.14em}
@media (orientation:portrait){#cine .f{height:34vh;margin-top:-17vh}#cine img{left:-9%;height:118%}#cine .n{right:13.5%;top:73%;max-width:74%}#cine .n b{font-size:clamp(28px,10vw,58px)}}
#cine-d{position:fixed;left:0;right:0;top:21%;z-index:4;pointer-events:none;text-align:center;font:400 clamp(28px,5vw,62px)/1 var(--tit);color:#fff;opacity:0;text-shadow:0 4px 0 #0b0710,0 0 20px var(--c,#ff9a2a)}#cine-d.on{animation:ciD 1s cubic-bezier(.15,.9,.25,1)}#cine-d small{display:block;font:italic 800 .42em/1.3 var(--ui);color:var(--oro)}@keyframes ciD{0%{opacity:0;transform:scale(2.3) rotate(-7deg)}16%{opacity:1;transform:scale(1) rotate(-3deg)}72%{opacity:1;transform:scale(1.03) rotate(-3deg)}100%{opacity:0;transform:scale(.94) translateY(-16px)}}
@media (orientation:portrait){#cine-d{top:30%}}
#cine-m{position:fixed;inset:0;z-index:4;pointer-events:none;display:none;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:12vh;box-sizing:border-box;color:#fff;text-align:center}#cine-m.on{display:flex}#cine-m b{font:400 clamp(54px,13vw,170px)/.95 var(--tit);color:var(--cm,#fff);text-shadow:0 7px 0 #0b0710,0 0 44px #0b0710b0;animation:ciM .5s cubic-bezier(.15,1.4,.3,1) both}#cine-m i{font:italic 800 clamp(20px,3.4vw,42px)/1.2 var(--ui);text-shadow:0 3px 0 #0b0710,0 0 14px #0b0710;animation:ciM .5s .18s cubic-bezier(.15,1.4,.3,1) both}@keyframes ciM{0%{opacity:0;transform:scale(2.6)}100%{opacity:1;transform:none}}
#cine-e{position:fixed;left:0;bottom:15vh;z-index:7;pointer-events:none;display:none;padding:16px 60px 18px 34px;color:#fff;background:linear-gradient(90deg,#1d1526f2 60%,#1d152600);border-left:10px solid var(--oro);max-width:92vw;box-sizing:border-box;animation:ciE .5s cubic-bezier(.15,.9,.25,1) both}#cine-e.on{display:block}#cine-e small{display:block;font:italic 800 clamp(15px,2vw,22px)/1.2 var(--ui);color:var(--oro);letter-spacing:.08em}#cine-e b{display:block;font:400 clamp(30px,5.4vw,68px)/1.08 var(--tit);text-shadow:0 4px 0 #0b0710}#cine-e span{display:block;margin-top:6px;font:600 clamp(14px,1.8vw,20px)/1.3 var(--ui);opacity:.9}@keyframes ciE{from{transform:translateX(-100%)}to{transform:none}}`;
export const DUR_CINE = 1.05;
export class Cine {
  constructor(img, P) {
    if (!document.getElementById('cine-css')) { const s = document.createElement('style'); s.id = 'cine-css'; s.textContent = css; document.head.appendChild(s); }
    this.el = document.createElement('div'); this.el.id = 'cine'; this.el.innerHTML = `<div class="b t"></div><div class="f"><div class="r"></div>${img ? `<img alt="" src="${img}">` : ''}<div class="n"><i>DEFINITIVO</i><b></b></div></div><div class="b p"></div>`; ['--c1', '--c4', '--c2'].forEach((k, i) => this.el.style.setProperty(k, hex(P[i]))); this.el.style.setProperty('--c3', hex(P[2])); this.d = document.createElement('div'); this.d.id = 'cine-d'; this.d.style.setProperty('--c', hex(P[0])); this.m = document.createElement('div'); this.m.id = 'cine-m'; this.e = document.createElement('div'); this.e.id = 'cine-e'; document.body.append(this.el, this.d, this.m, this.e); this.t = 0;
  }
  get activo() { return this.t > 0; }
  lanzar(nombre) { this.el.querySelector('b').textContent = nombre; this.el.classList.remove('on'); void this.el.offsetWidth; this.el.classList.add('on'); this.t = DUR_CINE; }
  // factor de tiempo del juego: casi parado mientras dura la franja y vuelve con un tirón
  paso(dt) { if (this.t <= 0) return 1; this.t -= dt; if (this.t <= 0) { this.t = 0; this.el.classList.remove('on'); } return this.t > 0.2 ? 0.12 : 0.12 + 0.88 * (1 - this.t / 0.2); }
  cortar() { this.t = 0; this.el.classList.remove('on'); this.d.classList.remove('on'); this.m.classList.remove('on'); }
  // Llegada a meta: puesto en grande. null = quitar
  llegada(puesto, sub = '') { if (!puesto) { this.m.classList.remove('on'); return; } this.m.style.setProperty('--cm', ['#fff', '#ffc93c', '#dfe6f2', '#f0a060'][puesto] || '#fff'); this.m.innerHTML = `<b>${puesto === 1 ? '¡VICTORIA!' : puesto + '.º'}</b><i>${sub}</i>`; this.m.classList.add('on'); }
  // Tarjeta de presentación de la etapa durante el vuelo de cámara. null = quitar
  etapa(num, nombre, datos) { if (!num) { this.e.classList.remove('on'); return; } this.e.innerHTML = `<small>${num}</small><b>${nombre}</b><span>${datos}</span>`; this.e.classList.add('on'); }
  get ocupado() { return performance.now() < (this.hastaL || 0); }
  letrero(txt, sub = '') { this.hastaL = performance.now() + 1050; this.d.innerHTML = txt + (sub ? `<small>${sub}</small>` : ''); this.d.classList.remove('on'); void this.d.offsetWidth; this.d.classList.add('on'); }
}
