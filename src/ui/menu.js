import { MODELOS } from '../render/modelos.js';
import { retratoDe, coloresDe } from './retratos.js';
import { abrirRuta } from './ruta.js';
import { abrirModos, MODOS } from './modos.js';
import { totalEstrellas, TOPE } from '../estrellas.js';
import { nombreCorto } from './etiquetas.js';
import { Sfx } from '../audio.js';
import { store } from '../storage.js';
import { movimientosDe, qDe } from '../stands/standSystem.js';
import { Vfx, paletaDe } from '../render/vfx.js';
import { Acabado } from '../render/post.js';
import { dibujoDe, slotE } from './hudPoderes.js';
import { uGente } from '../render/gradas.js';
import { leerRecords, tablaRecords, mejorTiempo } from '../records.js';
import { opts } from '../options.js';
import { fechaHoy, desafioSemanal, diasHastaLunes, PREMIO_SEMANAL } from '../desafio.js';
import { TITULOS, desbloqueados, elegirTitulo, tituloDe } from '../data/titulos.js';
import { nivelPase, cobrarPase, limpiaPase, mesDe } from '../pase.js';
import { NIVELES, XP_ACUM, PREMIOS } from '../data/pase.js';
import { actualizarRacha, limpiaRacha, PREMIOS_RACHA } from '../racha.js';
import * as THREE from 'three';
import { RACERS } from '../data/racers.js';
import { contratosDelDia, limpiaContratos } from '../contratos.js';
import { COFRE } from '../data/contratos.js';
import { openOptions } from './optionsPanel.js';
import { openControles } from './ayuda.js';
import { STAGES } from '../data/stages.js';
import { Atmosfera } from '../render/atmosfera.js';
import { escaparate } from '../render/escaparate.js';
import { DIFICULTADES } from '../data/dificultad.js';
import { debeDibujar, TOPE_FPS } from '../calidad.js';
import { medallaDeTiempo, ESTRELLAS } from '../data/medallasTiempo.js';
import { sugerirDificultad, marcarSugerencia, limpiaPartidas } from '../dificultadSugerida.js';
import { aplicarPaletaRoles } from './accesible.js';
import { STANDS, TECNICAS, ROLES, EXPLICA } from '../data/stands.js';
import { RASGOS } from '../data/rasgos.js';
import { buildRacer, animateRacer } from '../render/characters.js';
import { EQUIPO, MAX_PUESTOS } from '../data/equipo.js';
import { LOGROS } from '../data/logros.js';
import { CABALLOS } from '../data/caballos.js';
import { caballoBloque, animarCaballoBloque, conPelaje, PELAJES } from '../render/caballoBloque.js';
import { varianteDe, VESTUARIO, PRECIOS, RANGO_DORADO, TRAJES, NOMBRE_TRAJE } from '../data/vestuario.js';
import { comprarTraje, ponerTraje, comprarCaballo, elegirCaballo, comprarEquipo, equipar, quitar, leerPerfil, guardarPerfil, rangoDe, MEJORAS, MAX_MEJORA, costeMejora, comprarMejora, BLOQUEO, desbloqueado, comprarPersonaje, MAESTRIAS, nivelMaestria, etapasCompletas, bonusAlbum, ETAPAS_ALBUM, PODERES_ALBUM, PREMIO_ALBUM, nivelStand, UMBRALES_STAND } from '../perfil.js';

const css = `#menu{position:fixed;inset:0;color:#fff;font:600 15px var(--ui);overflow:hidden;background:#3d86cf;text-shadow:0 2px 0 #0006}
#menu>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#menu::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(90deg,#1d1526e0 0,#1d152699 26%,#1d152600 40%,#1d152600 58%,#1d1526b0 74%,#1d1526e8 100%)}
#menu>*{z-index:2}#menu>canvas{z-index:0}
#menu .cabeza{position:absolute;left:28px;top:18px}#menu h1{margin:0;font:400 clamp(28px,3.4vw,46px)/1 var(--tit);color:var(--oro);text-shadow:0 4px 0 #0009}#menu h1 small{display:block;font:600 14px var(--ui);color:var(--hueso);letter-spacing:.5px;margin-top:4px;opacity:.85}
#menu .cab{position:absolute;right:28px;top:18px;display:flex;align-items:center;gap:12px;font:800 18px var(--ui);background:#1d1526b0;border-radius:12px;padding:8px 14px}#menu .cab b{color:var(--oro);font-size:22px}#menu .cab em{display:inline-block;width:96px;height:8px;border-radius:6px;background:#0009;overflow:hidden}#menu .cab em i{display:block;height:100%;background:linear-gradient(90deg,var(--oro2),var(--oro))}#menu .cab small{opacity:.85}
#menu .lista{position:absolute;left:28px;top:112px;bottom:84px;width:min(384px,31vw);display:grid;grid-template-columns:repeat(4,1fr);gap:11px 10px;align-content:start;overflow:auto;padding:6px 8px 8px 4px;scrollbar-width:none}
#menu button.r{font:800 15px/1.1 var(--ui);cursor:pointer;border:0;background:#fff6e21f;color:var(--hueso);border-radius:12px;padding:10px 12px;box-shadow:inset 0 0 0 2px #fff6e233;transition:transform .1s,background .12s}
#menu button.r:hover:not(:disabled){background:#fff6e23a;transform:translateY(-2px)}#menu button.r:active:not(:disabled){transform:translateY(2px)}#menu button.r.sel{background:var(--oro);color:var(--tinta);box-shadow:0 4px 0 #8a5a00;text-shadow:none}#menu button:disabled{opacity:.5;cursor:not-allowed}
#menu .lista button.r{position:relative;display:block;padding:0;border-radius:16px;background:#1d1526b0;box-shadow:0 0 0 3px #fff6e226,0 5px 12px #0006;overflow:hidden;font-size:15px;transition:transform .12s,box-shadow .12s}#menu .lista button.r .ret{display:block;aspect-ratio:1/1;background:radial-gradient(circle at 50% 28%,var(--c1),var(--c2) 85%);overflow:hidden}#menu .lista button.r .ret img{width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block;transition:transform .16s;filter:drop-shadow(0 3px 0 #0005)}#menu .lista button.r b{display:block;padding:3px 2px 5px;font:800 15px/1.1 var(--ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--hueso)}
#menu .lista button.r:hover .ret img{transform:scale(1.09) translateY(2px)}#menu .lista button.r.sel{background:var(--oro);box-shadow:0 0 0 4px var(--oro),0 0 22px #ffc93c88;transform:scale(1.05);z-index:1}#menu .lista button.r.sel b{color:var(--tinta);text-shadow:none}#menu .lista button.r i.rol{position:absolute;left:5px;top:5px;width:20px;height:20px;border-radius:7px;display:grid;place-items:center;font:normal 11px/1 sans-serif;color:#fff;box-shadow:0 2px 0 #0006}#menu #cont{grid-column:1/-1;background:var(--rojo)!important;color:#fff;border:0;border-radius:12px;font:800 17px var(--ui);padding:12px;cursor:pointer;box-shadow:0 4px 0 #0007}
#menu .info{position:absolute;right:28px;top:84px;bottom:84px;width:min(350px,30vw);display:flex;flex-direction:column;gap:9px;overflow:auto;padding:2px}
#menu .txt h2{font:400 30px/1 var(--tit)!important;color:var(--hueso);margin:0 0 6px!important}#menu .txt .sub{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}#menu .chip{background:#1d1526b8;border-radius:8px;padding:3px 9px;font-weight:800}#menu .txt p{margin:0 0 8px;font-size:15px;line-height:1.25;color:#fff6e2e8}
#menu .mov{display:grid;grid-template-columns:28px 1fr;gap:4px 8px;margin:0 0 9px;align-items:center}#menu .mov b{background:var(--hueso);color:var(--tinta);text-shadow:none;border-radius:7px;text-align:center;font:800 15px/24px var(--ui)}
#menu .st{display:grid;grid-template-columns:86px 1fr;align-items:center;margin:4px 0;font-weight:800}#menu .st span{height:11px;border-radius:7px;background:#0008;overflow:hidden}#menu .st i{display:block;height:100%;border-radius:7px;background:linear-gradient(90deg,#4fb84b,#9af07a)}
#menu .modos button.r{display:flex;align-items:center;gap:8px;text-align:left;min-height:46px;padding:7px 10px}#menu .modos button.r svg{flex:0 0 26px;width:26px;height:26px}#menu .modos button.r small{display:block;font:600 12px/1.1 var(--ui);opacity:.8}#menu .modos,#menu .dif{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:0!important}#menu .dif{grid-template-columns:repeat(3,1fr)}#menu .modos button,#menu .dif button{margin:0!important}#menu .rot{font:800 13px var(--ui);letter-spacing:.4px;color:var(--oro);margin-top:4px}
#menu #go{flex:none;margin-top:auto;font:400 30px var(--tit);padding:14px;cursor:pointer;background:var(--rojo);color:#fff;border:0;border-radius:16px;box-shadow:0 6px 0 #7c1a10,0 10px 24px #0007;text-shadow:0 3px 0 #0006;transition:transform .08s,box-shadow .08s;position:sticky;bottom:0;z-index:3}#menu #go:hover:not(:disabled){filter:brightness(1.12)}#menu #go:active:not(:disabled){transform:translateY(5px);box-shadow:0 1px 0 #7c1a10}#menu #unlock{background:var(--oro)!important;color:var(--tinta)!important;font-size:18px!important}
#menu select{font:800 16px var(--ui);padding:9px 10px;border-radius:12px;border:0;background:var(--hueso);color:var(--tinta);width:100%;margin:0!important}
#menu .pie{position:absolute;left:0;right:0;bottom:0;padding:12px 28px 16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}#menu .pie button{margin:0!important;background:#1d1526b8}
#menu>div[style*="inset"]{background:#1d1526f2!important;backdrop-filter:blur(6px);font-family:var(--ui)!important;z-index:9!important;padding:18px;box-sizing:border-box;overflow:auto}#menu>div[style*="inset"] h2{font:400 32px var(--tit)}
@media (max-width:900px) and (orientation:landscape),(max-height:560px){#menu .cabeza{left:14px;top:8px}#menu h1{font-size:22px}#menu h1 small{display:none}#menu .cab{right:14px;top:8px;padding:4px 10px;font-size:14px}#menu .cab b{font-size:16px}#menu .cab em{width:54px}#menu .lista{left:14px;top:44px;bottom:50px;gap:7px;width:33vw}#menu .lista button.r b{font-size:11px;padding:1px 1px 3px}#menu .lista button.r i.rol{width:15px;height:15px;font-size:9px;left:3px;top:3px}#menu .modos button.r{min-height:34px!important}#menu .modos button.r svg{flex-basis:18px;width:18px;height:18px}#menu .modos button.r small{display:none}#menu .info{right:14px;top:40px;bottom:8px;width:35vw;gap:4px}#menu .txt h2{font-size:18px!important}#menu .txt p:not(.pwt),#menu .mov,#menu .txt .sts,#menu .txt .sub{display:none}#menu .pw,#menu .pw.u{width:38px;height:38px}#menu .pws{margin-top:4px}#menu .pwt{font-size:13px!important;min-height:34px;margin:6px 0 0!important}#menu button.r{padding:7px 8px;font-size:13px}#menu #go{font-size:21px;padding:8px}#menu .pie{padding:6px 14px 8px;justify-content:flex-start;right:36vw;flex-wrap:nowrap;overflow:auto}#menu .st{margin:2px 0;font-size:13px}}
@media (orientation:portrait) and (max-width:900px){#menu{--alt:33%}#menu::before{background:linear-gradient(#1d1526c8 0,#1d152600 16%,#1d152600 34%,#1d1526e0 47%,#1d1526 100%)}#menu .cabeza{left:14px;right:14px;top:12px}#menu h1{font-size:27px}#menu h1 small{display:none}#menu .cab{left:14px;right:auto;top:48px;font-size:15px;padding:5px 10px;gap:8px}#menu .cab b{font-size:17px}#menu .cab em{width:60px}
#menu .lista{left:0;right:0;top:var(--alt,40%);bottom:auto;width:auto;display:flex;gap:8px;overflow-x:auto;overflow-y:hidden;padding:4px 14px 8px;scroll-snap-type:x proximity;scrollbar-width:none}#menu .lista button.r{flex:0 0 76px;scroll-snap-align:center}#menu .lista button.r b{font-size:13px}#menu #cont{flex:0 0 auto;max-width:130px;font-size:14px}#menu .modos button.r small{display:none}#menu .modos button.r{min-height:44px}
#menu .info{left:14px;right:14px;top:calc(var(--alt,40%) + 112px);bottom:56px;width:auto;gap:6px}#menu .txt{position:relative}#menu .txt h2{font-size:22px!important}#menu .txt p:not(.pwt),#menu .mov,#menu .txt .sts{display:none}#menu .txt .sub{display:none}#menu .pws{margin:6px 0 0;gap:14px}#menu .pw,#menu .pw.u{width:46px;height:46px}#menu .pw.ras{width:42px;height:42px}#menu .pwt{min-height:34px;margin:6px 0 0!important}#menu .st{display:block;font-size:13px}#menu .st span{display:block;margin-top:3px}#menu #go{font-size:27px;padding:12px}#menu .pie{padding:6px 14px 12px;flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;scrollbar-width:none}#menu .pie button{flex:none;padding:9px 13px}}
@media (orientation:portrait) and (max-width:900px) and (max-height:740px){#menu{--alt:27%}#menu .pwt{display:none}#menu .txt h2{font-size:18px!important}#menu .pw,#menu .pw.u{width:40px;height:40px}#menu .pws{gap:10px}#menu #go{font-size:23px;padding:9px}}`;

function disposeModel(m) {
  m.traverse(o => { if (o.geometry && !o.isSkinnedMesh && !o.geometry.userData?.compartida) o.geometry.dispose(); const mat = o.material; if (mat && mat.map) { if (!mat.map.userData?.cacheada) mat.map.dispose?.(); mat.dispose?.(); } else if (mat?.userData?.propio) mat.dispose(); });
}
// Menú principal: elige corredor y llama a onStart(id). Devuelve función para destruirlo.
export function showMenu(onStart, saved, onContinue) {
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  const el = document.createElement('div'); el.id = 'menu';
  el.innerHTML = `<canvas></canvas><div class="cabeza"><h1>STEEL BALL RUN<small>Fan game sin ánimo de lucro · De costa a costa a caballo</small></h1></div><div class="lista"></div><div class="info"><div class="txt"></div><div class="rot rm">MODO</div><div class="rot rd">DIFICULTAD</div><div class="dif"></div><button id="go">¡A CORRER!</button></div><nav class="pie"><button id="opc" class="r">Opciones</button></nav>`;
  document.body.appendChild(el);
  let perfil = leerPerfil(); const todos = /[?&]todos\b/.test(location.search);
  const cab = document.createElement('div'); cab.className = 'cab'; el.querySelector('.cabeza').after(cab);
  const pintaCab = () => { const r = rangoDe(perfil.xp), tt = tituloDe(perfil, mesDe(fechaHoy())); cab.innerHTML = '<b>$' + perfil.dolares.toLocaleString('es') + '</b><span>' + (tt ? '«' + tt + '»' : r.nombre) + '</span><em title="' + MAESTRIAS[nivelMaestria(perfil.spinXp || 0)] + '"><i style="width:' + Math.round(r.progreso * 100) + '%"></i></em>'; };
  pintaCab();
  { // U6: racha diaria (se cobra al abrir el menú, una vez al día)
    const rr = actualizarRacha(perfil, fechaHoy());
    if (rr.nuevo) { perfil = rr.perfil; guardarPerfil(perfil); pintaCab(); const av = document.createElement('div'); av.textContent = '🔥 Racha de ' + rr.dia + ' día' + (rr.dia > 1 ? 's' : '') + ': +$' + rr.premio + (rr.dia === 7 ? ' (¡COFRE!)' : ''); av.style.cssText = 'position:fixed;top:' + (innerHeight > innerWidth ? '92px' : '20px') + ';left:50%;transform:translateX(-50%);white-space:nowrap;background:#ffc93c;color:#1d1526;text-shadow:none;font:800 18px Barlow,sans-serif;padding:7px 18px;border-radius:12px;z-index:8;transition:opacity 1s;box-shadow:0 4px 0 #0006'; el.appendChild(av); setTimeout(() => { av.style.opacity = 0; }, 3500); setTimeout(() => av.remove(), 4600); }
  }
  if (MODELOS.incompleto) { const av = document.createElement('div'); av.textContent = 'Modelos simplificados'; av.style.cssText = 'position:absolute;top:8px;right:12px;font:12px sans-serif;opacity:.8;color:#f2d43a'; el.appendChild(av); setTimeout(() => av.remove(), 3000); }
  const cv = el.querySelector('canvas'), txt = el.querySelector('.txt'), lista = el.querySelector('.lista');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  // Escaparate a pantalla completa: el corredor en su caballo sobre un paisaje de una etapa (cambia cada día), con cielo, sombras y polvo
  const paisaje = STAGES[[1, 3, 0, 2, 5][fechaHoy() % 5]], scene = new THREE.Scene(); scene.background = new THREE.Color(paisaje.cielo); scene.fog = new THREE.Fog(paisaje.cielo, 45, 190); const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 2000);
  let atm = null; try { atm = new Atmosfera(scene, paisaje); atm.radio = 14; atm.sombras(renderer, 2); escaparate(scene, paisaje); } catch (e) { console.warn('escaparate', e); }
  const encuadra = () => { const W = innerWidth, H = innerHeight, vert = H > W; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = vert ? 40 : 34; if (vert) cam.setViewOffset(W, H, 0, H * 0.27, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }; encuadra(); addEventListener('resize', encuadra);
  let sel = RACERS.find(r => r.id === (() => { try { return localStorage.getItem('sbrUltimo'); } catch { return null; } })()) || RACERS[0], model = null, vfx = null, post = null; try { vfx = new Vfx(scene, { ligero: innerWidth < 900, reducir: () => !!opts.reducirDestellos }); if (atm && !(('ontouchstart' in window) || navigator.maxTouchPoints > 0) && opts.cine !== false && opts.calidad !== 'baja') { post = new Acabado(renderer, paisaje.decor, atm.dir, atm.A.sol); post.calidad(2); } } catch (e) { console.warn('efectos del menú', e); }
  // Muestra corta de un poder sobre el corredor del menú (mismos efectos que en carrera)
  const yo = { x: 0, z: 0, suelo: 0, y: 0 }; let estelas = null;
  function demo(i, P, ef) {
    if (!vfx) return; uGente.uEmo.value = i === 2 ? 1 : 0.7; const k = i === 2 ? 1.6 : 1; vfx.marca('sello', 0, 0, 3 * k, 1.1 * k, P[0]); vfx.marca('onda', 0, 0, 5.5 * k, 0.6, P[1]); vfx.marca('halo', 0, 0, 4.5 * k, 0.7, P[0], { alfa: 0.5 }); vfx.rafaga(0, 1.4, 0, 16 * k, 10 * k, { forma: 'chispa', tam: 0.7, vida: 0.6, freno: 2.2, g: 6 }, { arriba: 0.6, colores: P }); vfx.rafaga(0, 0.3, 0, 8 * k, 7, { forma: 'humo', color: 0xffffff, tam: 0.7, tam2: 1.9, vida: 0.6, freno: 4, suma: false, alfa: 0.85 }, { plano: true, arriba: 0.1, colores: [0xfffaf0, P[1]] });
    if (i === 2) { vfx.columna(0, 0, 2.6, 14, 0.8, P[0], { alfa: 0.5 }); vfx.marca('grietas', 0, 0, 6, 1.6, P[0]); } if (ef.tipo === 'invuln' || ef.orbita || ef.arrolla) vfx.escudo(yo, 2.7, 1.3, P[0]); if (ef.tipo === 'projectile' || ef.orbita || ef.tipo === 'speedMult' || ef.tipo === 'pull') estelas = { t: 1.3, P, n: ef.orbita?.n || ef.n || 2 };
    if (ef.tipo === 'staminaRestore') for (let q = 0; q < 14; q++) { const a = q / 14 * 6.283; vfx.soltar(Math.cos(a) * 1.8, 0.3, Math.sin(a) * 1.8, 0, 3 + Math.random() * 3, 0, { forma: q % 2 ? 'brillo' : 'estrella', color: q % 3 ? 0x7dff8a : P[1], tam: 0.8, vida: 1 }); }
  }
  // Música y clics del menú (el navegador solo deja sonar tras el primer toque)
  const sfx = new Sfx(); const suena = () => { sfx.start(); if (sfx.ctx && sfx.musica.tema !== 'menu') { sfx.musica.iniciar('menu'); } }; const clic = (f = 620) => { if (sfx.ctx) { sfx.tono(f, f * 1.25, 0.07, 0.07, 'triangle'); } }; el.addEventListener('pointerdown', suena); addEventListener('keydown', suena, { once: true }); el.addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('.lista')) clic(e.target.closest('#go,.g') ? 440 : 760); });
  const callar = () => { sfx.musica.parar(true); try { sfx.ctx?.close(); } catch {} removeEventListener('keydown', suena); };
  const libre = id => todos || desbloqueado(perfil, id);
  const refrescaBloqueo = () => { // H6: corredores bloqueados (rango o dólares)
    const go = el.querySelector('#go'), viejo = el.querySelector('#unlock'); if (viejo) viejo.remove();
    go.disabled = !libre(sel.id);
    if (go.disabled) { const b = BLOQUEO[sel.id], u = document.createElement('button'); u.id = 'unlock'; u.className = 'r'; u.textContent = 'Desbloquear $' + b.precio; u.disabled = perfil.dolares < b.precio; u.onclick = () => { const r = comprarPersonaje(perfil, sel.id); if (r.ok) { perfil = r.perfil; guardarPerfil(perfil); pintaCab(); lista.querySelectorAll('button.r').forEach(x => { if (x.dataset.id === sel.id) { const sp = x.querySelector('span'); sp.textContent = sp.textContent.replace('🔒 ', ''); } }); refrescaBloqueo(); } }; go.after(u); }
  };
  let refrescaSemanal = () => {}; // QA-61
  const pick = d => {
    sel = d; clic(); refrescaSemanal(); lista.querySelector(`[data-id="${d.id}"]`)?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'smooth' }); if (model) { scene.remove(model); disposeModel(model); } const vr = varianteDe(d.id, perfil.vestuario?.puesto?.[d.id]); model = buildRacer(vr ? { ...d, variante: vr } : d, { detalle: 'alto' }); scene.add(model);
    { const bb = new THREE.Box3().setFromObject(model), h = Math.max(bb.max.y - bb.min.y, 0.5), cy = (bb.max.y + bb.min.y) / 2, dist = h * 0.62 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); const k = innerHeight > innerWidth ? 2.75 : 1.95; cam.position.set(0, cy + 1.5, Math.max(4, dist) * k * (paisaje ? 1 : 1)); cam.lookAt(0, cy + 0.15, 0); } model.traverse(m => { if (m.isMesh && m.material?.type !== 'MeshBasicMaterial') m.castShadow = true; }); // X14: encuadra al jinete con su caballo (ocupa ~80 % del alto)
    const st = d.stand ? STANDS[d.stand] : null, hab = st || TECNICAS[d.tecnica], rol = ROLES[hab?.rol], bar = (n, v) => `<div class="st">${n}<span><i style="width:${Math.round(v * 100)}%"></i></span></div>`;
    const idP = d.stand || d.tecnica, mvs = movimientosDe(hab), s0 = slotE(hab), slots = [s0, qDe(hab) === s0 ? 2 : qDe(hab), 3], pal = paletaDe(idP), hx = c => '#' + c.toString(16).padStart(6, '0');
    const FRASE = { distancia: 'Dispara de lejos: apunta sola al rival más cercano.', melee: 'Pégate al rival y golpéale: lo frenas y ganas velocidad.', defensivo: 'Aguanta los ataques y devuelve el golpe.', apoyo: 'No ataca: te da suerte, ánimos y ventajas.', control: 'Cambia de sitio con los rivales y les corta el paso.' };
    const movs = slots.map((s, i) => (mvs[s] ? `<button type="button" class="pw${i === 2 ? ' u' : ''}" data-i="${i}" aria-label="${mvs[s].nombre}" style="--c1:${hx(pal[0])};--c2:${hx(pal[2])}">${dibujoDe(idP, s)}<kbd>${'EQF'[i]}</kbd></button>` : '')).join('') + (RASGOS[d.id] ? `<button type="button" class="pw ras" data-i="3" aria-label="Rasgo: ${RASGOS[d.id][0]}"><svg viewBox="0 0 32 32"><path d="M16 3l3.9 8.3 9.1 1.1-6.7 6.2 1.8 9L16 23.1l-8.1 4.5 1.8-9L3 12.4l9.1-1.1z" fill="#fff"/></svg></button>` : '');
    const mUsos = (perfil.maestria || {})[d.stand || d.tecnica] || 0, mNv = nivelStand(mUsos); // Y8: maestría del Stand
    txt.innerHTML = `<h2>${d.nombre}</h2><div class="sub"><span class="chip">${st ? st.nombre : hab?.nombre || ''}</span>${rol ? `<span class="chip" style="background:${rol.color}">${rol.icono} ${rol.nombre}</span>` : ''}<span class="chip" title="${mUsos} usos">Maestría ${mNv}/3</span></div>${movs ? `<div class="pws">${movs}</div><p class="pwt"></p>` : `<p>${FRASE[hab?.rol] || ''}</p>`}<div class="sts">${bar('Velocidad', d.stats.velocidad)}${bar('Resistencia', d.stats.resistencia)}${bar('Manejo', d.stats.manejo)}</div>`;
    { // poderes: tocar uno lo explica y lo enseña sobre el corredor
      const ver = (i, fx = true) => { const t = txt.querySelector('.pwt'); if (!t) return; txt.querySelectorAll('.pw').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); if (i === 3) { t.innerHTML = `<b>★ ${RASGOS[d.id][0]}</b> ${RASGOS[d.id][1]}`; if (fx) demo(0, pal, mvs[slots[0]]?.efecto || {}); return; } t.innerHTML = `<b>${mvs[slots[i]]?.nombre || ''}${i === 2 ? ' · definitivo' : ''}</b> ${EXPLICA[idP]?.[i] || ''}`; if (fx) demo(i, pal, mvs[slots[i]]?.efecto || {}); };
      txt.querySelectorAll('.pw').forEach(b => { b.onclick = () => ver(+b.dataset.i); }); ver(RASGOS[d.id] ? 3 : 0, !!vfx); }
    lista.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.id === d.id));
    refrescaBloqueo();
  };
  if (saved && onContinue) { const b = document.createElement('button'); b.id = 'cont'; b.textContent = `▶ Seguir campeonato · etapa ${saved.camp.etapaActual + 1}`; b.onclick = () => { callar(); renderer.setAnimationLoop(null); onContinue(saved); }; lista.appendChild(b); }
  RACERS.forEach(d => { const b = document.createElement('button'); b.className = 'r'; b.dataset.id = d.id; { const rl = ROLES[(STANDS[d.stand] || TECNICAS[d.tecnica])?.rol]; const [c1, c2] = coloresDe(d.id); b.style.setProperty('--c1', c1); b.style.setProperty('--c2', c2); b.setAttribute('aria-label', d.nombre); b.innerHTML = `<span class="ret"><img alt="" loading="eager" src="${retratoDe(d.id)}"></span><b>${nombreCorto(d)}</b><i class="rol" style="background:${rl?.color || '#777'}">${rl?.icono || ''}</i>`; } b.title = libre(d.id) ? '' : 'Rango ' + ['Novato', 'Jinete', 'Veterano', 'As del galope', 'Campeón'][BLOQUEO[d.id].rango] + ' o $' + BLOQUEO[d.id].precio; b.onclick = () => pick(d); lista.appendChild(b); });
  const sug0 = sugerirDificultad(perfil, 'normal'); let dif = sug0 === 'facil' && limpiaPartidas(perfil.partidas).n === 0 ? 'facil' : (DIFICULTADES[store.get('sbrDif')] ? store.get('sbrDif') : 'normal'); const difEl = el.querySelector('.dif'); // BB6: perfil nuevo = Fácil por defecto; QA-195: recuerda la última dificultad (así «¿Listo para Normal?» sale tras un podio en Fácil)
  Object.entries(DIFICULTADES).forEach(([k, v]) => { const b = document.createElement('button'); b.className = 'r'; b.style.margin = '0 4px'; b.textContent = v.nombre; b.onclick = () => { dif = k; [...difEl.children].forEach(c => c.classList.toggle('sel', c === b)); }; if (k === dif) b.classList.add('sel'); difEl.appendChild(b); });
  { // BB6: sugerencia de dificultad (una sola vez por carrera nueva; un clic la aplica)
    const s = sugerirDificultad(perfil, dif); if (s && limpiaPartidas(perfil.partidas).n > 0) { const sb = document.createElement('button'); sb.className = 'r pre'; sb.style.cssText = 'display:block;margin:6px auto;font-size:14px;border-color:#ffd34a'; sb.textContent = s === 'normal' ? '¿Listo para Normal?' : '¿Probamos Fácil?'; sb.onclick = () => { dif = s; [...difEl.children].forEach(c => c.classList.toggle('sel', c.textContent === DIFICULTADES[s].nombre)); sb.remove(); }; difEl.parentNode.insertBefore(sb, difEl); perfil = marcarSugerencia(perfil, s); guardarPerfil(perfil); }
  }
  el.querySelector('#opc').onclick = () => openOptions(el, () => { // QA-13: las opciones visuales se aplican también en el menú
    document.body.classList.toggle('hud-grande', opts.hudGrande); document.body.classList.toggle('daltonico', !!opts.daltonico); aplicarPaletaRoles(ROLES, !!opts.daltonico); document.body.style.setProperty('--hud-escala', (opts.hudEscala ?? 1) * (opts.hudGrande ? 1.3 : 1));
  });
  { // H5: establo de mejoras de caballo
    const bc = document.createElement('button'); bc.className = 'r'; bc.textContent = 'Controles'; bc.style.marginLeft = '8px'; bc.onclick = () => openControles(el); el.querySelector('#opc').after(bc);
    const bl = document.createElement('button'); bl.className = 'r'; bl.textContent = 'Logros'; bl.style.marginLeft = '8px'; el.querySelector('#opc').after(bl);
    bl.onclick = () => { // S6: panel de logros
      const dlg = document.createElement('div'); dlg.style.cssText = 'position:absolute;inset:0;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:16px;z-index:5;overflow:auto';
      dlg.innerHTML = '<h2 style="margin:0;color:#ffd34a">Logros ' + Object.keys(perfil.logros || {}).length + '/' + LOGROS.length + '</h2>' + LOGROS.map(l => { const ok = !!(perfil.logros || {})[l.id]; return '<div style="opacity:' + (ok ? 1 : 0.45) + '">' + (ok ? '🏆 ' : '🔒 ') + '<b>' + l.nombre + '</b> · ' + l.desc + ' · $' + l.premio + '</div>'; }).join('') + '<button class="r cerrar">Cerrar</button>';
      dlg.querySelector('.cerrar').onclick = () => dlg.remove(); el.appendChild(dlg);
    };
    const ba = document.createElement('button'); ba.className = 'r'; ba.textContent = 'Álbum'; ba.style.marginLeft = '8px'; el.querySelector('#opc').after(ba);
    ba.onclick = () => { // W4: Álbum del Cadáver Santo (7 etapas × ojos/brazo/corazón)
      const dlg = document.createElement('div'); dlg.style.cssText = 'position:absolute;inset:0;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-size:15px;z-index:5';
      const casilla = (e, w) => perfil.album?.[e + '-' + w] ? '<span style="display:inline-block;width:70px;padding:6px;margin:2px;border:2px solid #ffd34a;border-radius:6px;color:#ffd34a">◆ ' + w + '</span>' : '<span style="display:inline-block;width:70px;padding:6px;margin:2px;border:2px solid #555;border-radius:6px;color:#666">◇ ???</span>';
      dlg.innerHTML = '<h2 style="margin:0;color:#ffd34a">Álbum del Cadáver Santo · ' + etapasCompletas(perfil) + '/' + ETAPAS_ALBUM + ' etapas</h2><small>Spin inicial +' + Math.round(bonusAlbum(perfil) * 100) + '% · completa las 21 partes: título «Guardián del Cadáver» y $' + PREMIO_ALBUM + '</small>' + STAGES.slice(0, ETAPAS_ALBUM).map(st => '<div>' + st.nombre.replace(/^Etapa \d+: /, '').padEnd(0) + '<br>' + PODERES_ALBUM.map(w => casilla(st.id, w)).join('') + '</div>').join('') + '<button class="r cerrar">Cerrar</button>';
      dlg.querySelector('.cerrar').onclick = () => dlg.remove(); el.appendChild(dlg);
    };
    const bRec = document.createElement('button'); bRec.className = 'r'; bRec.textContent = 'Récords'; bRec.style.marginLeft = '8px'; el.querySelector('#opc').after(bRec);
    bRec.onclick = () => { // W9: tabla de récords con pestañas por modo (dificultad actual)
      const dlg = document.createElement('div'); dlg.style.cssText = 'position:absolute;inset:0;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:15px;z-index:5;overflow:auto';
      const dif = store.get('sbrDif') || 'normal', MODOS = [['campeonato', 'Campeonato'], ['contrarreloj', 'Contrarreloj'], ['eliminatoria', 'Eliminatoria'], ['jefes', 'Jefes']], fmt = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(2).padStart(5, '0');
      const pinta = k => { const filas = tablaRecords(leerRecords(), k, dif).map(f => '<div style="min-width:280px;display:flex;justify-content:space-between;gap:16px"><span>' + (k === 'jefes' ? 'Carrera de jefes' : STAGES[f.etapa - 1]?.nombre.replace(/^Etapa \d+: /, '') || 'Etapa ' + f.etapa) + '</span><b style="color:' + (f.t === null ? '#666' : '#ffd34a') + '">' + (f.t === null ? '—' : fmt(f.t) + (f.id ? ' · ' + (RACERS.find(x => x.id === f.id)?.nombre || f.id) : '')) + '</b></div>').join('');
        dlg.innerHTML = '<h2 style="margin:0;color:#ffd34a">Récords · ' + dif + '</h2><div>' + MODOS.map(([m, n]) => '<button class="r' + (m === k ? ' sel' : '') + '" data-m="' + m + '" style="margin:0 3px">' + n + '</button>').join('') + '</div>' + filas + '<button class="r cerrar">Cerrar</button>';
        dlg.querySelectorAll('button[data-m]').forEach(b => { b.onclick = () => pinta(b.dataset.m); }); dlg.querySelector('.cerrar').onclick = () => dlg.remove(); };
      pinta('campeonato'); el.appendChild(dlg);
    };
    const bp = document.createElement('button'); bp.className = 'r'; bp.textContent = 'Pase'; bp.style.marginLeft = '8px'; el.querySelector('#opc').after(bp);
    bp.onclick = () => { // V2: pase de temporada
      const mes = mesDe(fechaHoy()), dlg = document.createElement('div'); dlg.style.cssText = 'position:absolute;inset:0;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-size:15px;z-index:5';
      const pinta = () => {
        const niv = nivelPase(perfil, mes), pa = limpiaPase(perfil.pase, mes), sig = XP_ACUM[niv] ?? null;
        dlg.innerHTML = '<h2 style="margin:0;color:#ffd34a">Pase de temporada ' + mes + ' · Nivel ' + niv + '/' + NIVELES + '</h2><small>' + (sig ? pa.xp + '/' + sig + ' XP' : 'completado') + '</small><div style="width:80%;max-width:900px;overflow-x:auto;display:flex;gap:6px;padding:6px">' + PREMIOS.map((pr, i) => { const n = i + 1, ok = n <= niv, co = pa.cobrados.includes(n); return '<div style="flex:0 0 96px;text-align:center;padding:6px;border:3px solid ' + (n === niv ? '#ffd34a' : '#fff4') + ';border-radius:8px;background:' + (ok ? '#ffd34a22' : '#0006') + '">' + (ok ? '' : '🔒 ') + 'Nv ' + n + '<br><small>' + pr.texto + '</small><br>' + (ok && !co ? '<button class="r" data-n="' + n + '">Cobrar</button>' : co ? '✅' : '') + '</div>'; }).join('') + '</div><button class="r cerrar">Cerrar</button>';
        dlg.querySelectorAll('button[data-n]').forEach(b => { b.onclick = () => { const r = cobrarPase(perfil, mes, +b.dataset.n); if (r.ok) { perfil = r.perfil; guardarPerfil(perfil); pintaCab(); pinta(); } }; });
        dlg.querySelector('.cerrar').onclick = () => dlg.remove();
      };
      pinta(); el.appendChild(dlg);
    };
    const br = document.createElement('button'); br.className = 'r'; br.textContent = 'Racha'; br.style.marginLeft = '8px'; el.querySelector('#opc').after(br);
    br.onclick = () => { // U6: panel de los 7 días
      const dia = limpiaRacha(perfil.racha)?.n || 0, dlg = document.createElement('div'); dlg.style.cssText = 'position:absolute;inset:0;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-size:16px;z-index:5';
      dlg.innerHTML = '<h2 style="margin:0;color:#ffd34a">Racha diaria</h2><div style="display:flex;gap:8px">' + PREMIOS_RACHA.map((p, i) => '<div style="width:80px;padding:8px;text-align:center;border:3px solid ' + (i + 1 === dia ? '#ffd34a' : '#fff4') + ';background:' + (i + 1 <= dia ? '#ffd34a33' : '#0006') + ';border-radius:8px">Día ' + (i + 1) + '<br><b>' + (i === 6 ? '🎁 ' : '') + '$' + p + '</b></div>').join('') + '</div><small>Entra cada día para no perder la racha.</small><button class="r cerrar">Cerrar</button>';
      dlg.querySelector('.cerrar').onclick = () => dlg.remove(); el.appendChild(dlg);
    };
    const bk = document.createElement('button'); bk.className = 'r'; bk.textContent = 'Contratos'; bk.style.marginLeft = '8px'; el.querySelector('#opc').after(bk);
    bk.onclick = () => { // T3: contratos de hoy
      const est = limpiaContratos(perfil.contratos, fechaHoy()), hoy = contratosDelDia(fechaHoy());
      const dlg = document.createElement('div'); dlg.style.cssText = 'position:absolute;inset:0;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-size:16px;z-index:5;overflow:auto';
      dlg.innerHTML = '<h2 style="margin:0;color:#ffd34a">Contratos de hoy</h2>' + hoy.map(c => { const n = est.progreso[c.id] || 0, ok = est.cobrados.includes(c.id); return '<div style="width:320px;opacity:' + (ok ? 0.6 : 1) + '">' + (ok ? '✅ ' : '📜 ') + '<b>' + c.texto + '</b> · $' + c.premio + ' +' + c.xp + 'XP<div style="height:8px;background:#fff3;border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(n / c.objetivo * 100) + '%;background:#ffd34a"></i></div><small>' + n + '/' + c.objetivo + '</small></div>'; }).join('') + '<div>' + (est.cobrados.includes('cofre') ? '🎁 Cofre diario cobrado' : '🎁 Completa los 3: cofre de $' + COFRE.dolares) + '</div><button class="r cerrar">Cerrar</button>';
      dlg.querySelector('.cerrar').onclick = () => dlg.remove(); el.appendChild(dlg);
    };
    const bt = document.createElement('button'); bt.className = 'r'; bt.textContent = 'Establo'; bt.style.marginLeft = '8px'; el.querySelector('#opc').after(bt);
    bt.onclick = () => {
      const dlg = document.createElement('div'); dlg.style.cssText = 'position:absolute;inset:0;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-size:18px;z-index:5';
      let vistaId = null, vista = null;
      let rendCab = null; // QA-57: un único renderer por Establo
      const liberarVista = (final = true) => { if (vista) { cancelAnimationFrame(vista.raf); vista.cab?.traverse(o => { if (o.geometry && !o.geometry.userData?.compartida) o.geometry.dispose(); [].concat(o.material || []).forEach(m => { if (!m.userData?.compartida && !m.userData?.cacheada) m.dispose?.(); }); }); vista = null; } if (final && rendCab) { rendCab.dispose(); rendCab.forceContextLoss(); rendCab = null; } };
      const mostrarCaballo = (dlg, id) => { // U8: vista 3D del caballo de bloques con su capa
        liberarVista(false); const cont = dlg.querySelector('#vista-cab'); if (!cont) return;
        const h = CABALLOS[id], base = sel.caballo || { color: 0xb07a3a, crin: 0xf2e2c0 };
        const rend = rendCab || (rendCab = new THREE.WebGLRenderer({ antialias: false, alpha: true })); rend.setSize(240, 130); cont.innerHTML = ''; cont.appendChild(rend.domElement);
        const sc = new THREE.Scene(), cm = new THREE.PerspectiveCamera(35, 240 / 130, 0.1, 50); cm.position.set(0, 1.8, 6); cm.lookAt(0, 1, 0);
        sc.add(new THREE.HemisphereLight(0xffffff, 0x886644, 1.4)); const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(3, 6, 4); sc.add(sun);
        const cab = caballoBloque(PELAJES[h.pelaje] ? conPelaje(base, h.pelaje) : base); sc.add(cab);
        const t0 = performance.now(); let tp = t0, raf = 0;
        const bucle = t => { cab.rotation.y = (t - t0) / 1500; animarCaballoBloque(cab, 0, (t - tp) / 1000, null); tp = t; if (!cont.isConnected) { liberarVista(); return; } rend.render(sc, cm); vista.raf = requestAnimationFrame(bucle); }; // QA-58
        vista = { rend, raf, cab }; vista.raf = requestAnimationFrame(bucle);
      };
      let pest = 0;
      const pinta = () => {
        dlg.innerHTML = '<h2 style="margin:0;color:#ffd34a">Establo · $' + perfil.dolares + '</h2>' + Object.entries(MEJORAS).map(([k, n]) => {
          const nv = perfil.mejoras[k], max = nv >= MAX_MEJORA, c = costeMejora(nv);
          return '<div>' + n + ' ' + '●'.repeat(nv) + '○'.repeat(MAX_MEJORA - nv) + ' <button class="r" data-k="' + k + '"' + (max || perfil.dolares < c ? ' disabled' : '') + '>' + (max ? 'MAX' : 'Mejorar $' + c) + '</button></div>';
        }).join('') + '<h3 style="margin:6px 0 0;color:#ffd34a">Equipo (' + perfil.equipo.puestos.length + '/' + MAX_PUESTOS + ')</h3>' + Object.entries(EQUIPO).map(([id, e]) => {
          const tengo = perfil.equipo.comprados.includes(id), pu = perfil.equipo.puestos.includes(id);
          return '<div style="font-size:15px">' + e.nombre + ' · ' + e.efecto + ' <button class="r" data-e="' + id + '"' + ((!tengo && perfil.dolares < e.precio) || (tengo && !pu && perfil.equipo.puestos.length >= MAX_PUESTOS) ? ' disabled' : '') + '>' + (!tengo ? 'Comprar $' + e.precio : pu ? 'Quitar' : 'Equipar') + '</button></div>';
        }).join('') + '<h3 style="margin:6px 0 0;color:#ffd34a">Título</h3><select id="sel-tit" style="padding:4px;font-size:15px"><option value="">Sin título</option>' + desbloqueados(perfil, mesDe(fechaHoy())).map(id => '<option value="' + id + '"' + (perfil.titulo === id ? ' selected' : '') + '>' + TITULOS.find(t => t.id === id).texto + '</option>').join('') + '</select>' + '<h3 style="margin:6px 0 0;color:#ffd34a">Cuadra</h3><div id="vista-cab" style="width:240px;height:130px"></div>' + Object.values(CABALLOS).map(h => {
          const tengo = perfil.cuadra.comprados.includes(h.id), pu = perfil.cuadra.puesto === h.id, m = h.mods, bar = v => { const n = Math.max(0, Math.min(5, Math.round(3 + ((v || 1) - 1) * 15))); return '<b style="display:inline-block;width:40px;height:7px;background:#fff3;vertical-align:middle"><i style="display:block;height:100%;width:' + n * 20 + '%;background:#ffd34a"></i></b>'; };
          const ok = tengo || (perfil.dolares >= h.precio && rangoDe(perfil.xp).nivel >= h.rango);
          return '<div style="font-size:14px"><span data-v="' + h.id + '" style="cursor:pointer;text-decoration:underline">' + (pu ? '⭐ ' : '') + h.nombre + '</span> · Vel ' + bar(m.vel) + ' Ace ' + bar(m.acel) + ' Res ' + bar(m.resist) + ' Sal ' + bar(m.salto) + ' Gir ' + bar(m.giro) + ' <button class="r" data-h="' + h.id + '"' + (pu || !ok ? ' disabled' : '') + '>' + (pu ? 'Elegido' : tengo ? 'Elegir' : 'Comprar $' + h.precio + (h.rango ? ' (rango ' + h.rango + ')' : '')) + '</button></div>';
        }).join('') + '<h3 style="margin:6px 0 0;color:#ffd34a">Vestuario · ' + sel.nombre + '</h3>' + TRAJES.map(tr => {
          const k = sel.id + ':' + tr, tengo = tr === 'clasico' || perfil.vestuario.comprados.includes(k), pu = (perfil.vestuario.puesto[sel.id] || 'clasico') === tr, v = tr === 'clasico' ? { camisa: sel.look.ropa, pantalon: 0x4a4a5a } : VESTUARIO[sel.id][tr];
          const cu = c => '<i style="display:inline-block;width:14px;height:14px;border:1px solid #fff;background:#' + c.toString(16).padStart(6, '0') + '"></i>';
          const bloq = tr === 'dorado' && !tengo && rangoDe(perfil.xp).nivel < RANGO_DORADO, ok = tengo || (!bloq && perfil.dolares >= PRECIOS[tr]);
          return '<div style="font-size:14px">' + cu(v.camisa) + cu(v.pantalon) + ' ' + NOMBRE_TRAJE[tr] + (bloq ? ' 🔒 rango ' + RANGO_DORADO : '') + ' <button class="r" data-t="' + tr + '"' + (pu || !ok ? ' disabled' : '') + '>' + (pu ? 'Puesto' : tengo ? 'Poner' : 'Comprar $' + PRECIOS[tr]) + '</button></div>';
        }).join('') + '<button class="r cerrar">Cerrar</button>';
        { // AA9: pestañas en el mismo panel (Mejoras / Equipo / Caballos y título / Vestuario) con el saldo siempre arriba
          const kids = [...dlg.children], cerrar = kids.pop(), cab = kids.shift(), grupos = [{ n: 'Mejoras', els: [] }]; // cab = h2 con el saldo
          for (const k of kids) { if (k.tagName === 'H3') grupos.push({ n: /^Equipo/.test(k.textContent) ? 'Equipo' : /^Vestuario/.test(k.textContent) ? 'Vestuario' : /^Título/.test(k.textContent) ? 'Título' : 'Cuadra', els: [] }); grupos[grupos.length - 1].els.push(k); }
          const barra = document.createElement('div'); barra.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;justify-content:center';
          grupos.forEach((g, i) => { const bt2 = document.createElement('button'); bt2.className = 'r'; bt2.textContent = g.n; bt2.style.opacity = i === pest ? 1 : 0.6; bt2.onclick = () => { pest = i; pinta(); }; barra.appendChild(bt2); g.els.forEach(e => { e.style.display = i === pest ? '' : 'none'; }); });
          cab.after(barra);
        }
        { const st = dlg.querySelector('#sel-tit'); if (st) st.onchange = () => { const r = elegirTitulo(perfil, st.value, mesDe(fechaHoy())); if (r.ok) { perfil = r.perfil; guardarPerfil(perfil); pintaCab(); } }; }
        mostrarCaballo(dlg, vistaId || perfil.cuadra.puesto);
        dlg.querySelectorAll('span[data-v]').forEach(sp => { sp.onclick = () => { vistaId = sp.dataset.v; mostrarCaballo(dlg, vistaId); }; });
        dlg.querySelectorAll('button[data-t]').forEach(b => { b.onclick = () => { const tr = b.dataset.t, tengo = tr === 'clasico' || perfil.vestuario.comprados.includes(sel.id + ':' + tr), r = tengo ? ponerTraje(perfil, sel.id, tr) : comprarTraje(perfil, sel.id, tr); if (r.ok) { perfil = r.perfil; if (!tengo) { const q = ponerTraje(perfil, sel.id, tr); if (q.ok) perfil = q.perfil; } guardarPerfil(perfil); pintaCab(); pick(sel); pinta(); } }; });
        dlg.querySelectorAll('button[data-h]').forEach(b => { b.onclick = () => { const id = b.dataset.h, r = perfil.cuadra.comprados.includes(id) ? elegirCaballo(perfil, id) : comprarCaballo(perfil, id); if (r.ok) { perfil = r.perfil; guardarPerfil(perfil); pintaCab(); pinta(); } }; });
        dlg.querySelectorAll('button[data-e]').forEach(b => { b.onclick = () => { const id = b.dataset.e, eq = perfil.equipo; const r = !eq.comprados.includes(id) ? comprarEquipo(perfil, id) : eq.puestos.includes(id) ? quitar(perfil, id) : equipar(perfil, id); if (r.ok) { perfil = r.perfil; guardarPerfil(perfil); pintaCab(); pinta(); } }; });
        dlg.querySelectorAll('button[data-k]').forEach(b => { b.onclick = () => { const r = comprarMejora(perfil, b.dataset.k); if (r.ok) { perfil = r.perfil; guardarPerfil(perfil); pintaCab(); pinta(); } }; });
        dlg.querySelector('.cerrar').onclick = () => { liberarVista(); dlg.remove(); };
      };
      pinta(); el.appendChild(dlg);
    };
  }
  pick(sel);
  let ultMenu = 0; const tactilMenu = ('ontouchstart' in window) || navigator.maxTouchPoints > 0; // DD7: el menú 3D a 20 FPS en táctil (ahorro de batería)
  renderer.setAnimationLoop(t => { if (tactilMenu && opts.ahorro !== false && !debeDibujar(ultMenu, t, TOPE_FPS.menu)) return; ultMenu = t; model.rotation.y = -0.62 + Math.sin(t / 3400) * 0.42; animateRacer(model, t / 150, 12); atm?.update(t / 1000, cam, 0, 0, 0, 0); const dt = Math.min(0.05, (t - (demo.t || t)) / 1000); demo.t = t; uGente.uT.value = t / 1000; uGente.uEmo.value = Math.max(0.2, uGente.uEmo.value - dt * 0.35); uGente.uFoco.value.set(0, 60); if (vfx) { if (estelas && (estelas.t -= dt) > 0) for (let q = 0; q < estelas.n; q++) { const a = t / 170 + q / estelas.n * 6.283; vfx.cintas.estela('m' + q, Math.cos(a) * 2.3, 1.7 + Math.sin(a * 0.7) * 0.6, Math.sin(a) * 2.3, estelas.P[q % 3], 0.13, 0.75); } vfx.subir(dt); } if (post) { post.update(dt, 0); post.render(scene, cam); } else renderer.render(scene, cam); });
  // H11: modos extra
  let modo = limpiaPartidas(perfil.partidas).n === 0 ? 'rapida' : 'campeonato', etapaSel = 0; const mEl = document.createElement('div'); mEl.style.cssText = 'margin-top:10px'; mEl.className = 'modos'; el.querySelector('.rm').after(mEl);
  const eEl = document.createElement('select'); eEl.style.cssText = 'margin:6px 4px;padding:4px;display:none'; STAGES.forEach((st, i) => { const t = mejorTiempo(leerRecords(), 'contrarreloj', dif, st.id)?.t, md = t ? medallaDeTiempo(st.id, t) : null; eEl.add(new Option(st.nombre + (md ? ' ' + ESTRELLAS[md] : ''), i)); }); eEl.onchange = () => { etapaSel = +eEl.value; }; mEl.after(eEl); // CC7: medalla del mejor tiempo en Contrarreloj (el selector estaba dentro del comentario: no se podía elegir etapa)
  const retoEtiqueta = () => { const r = perfil.retoDia; return r && r.fecha === fechaHoy() && r.mejor ? ' · ' + Math.floor(r.mejor / 60) + ':' + String(Math.round(r.mejor % 60)).padStart(2, '0') + (r.medalla ? ' ' + ESTRELLAS[r.medalla] : '') : ''; }; // DD1: mejor marca de hoy en el botón
  const pintaModo = (b, k) => { const M = MODOS[k]; b.innerHTML = M.svg + '<span>' + M.nombre + '<small>' + (k === 'campeonato' ? '★ ' + totalEstrellas(perfil.estrellas) + '/' + TOPE : k === 'reto' && retoEtiqueta() ? retoEtiqueta().slice(3) : M.corto) + '</small></span>'; };
  const eligeModo = k => { modo = k; for (const c of mEl.children) c.remove === undefined || c.classList.toggle('sel', c.dataset.modo === k); eEl.style.display = MODOS[k].etapa ? 'block' : 'none'; pintaModos(); refrescaSemanal(); };
  const pintaModos = () => { const l = ['rapida', 'campeonato', 'reto']; if (!l.includes(modo)) l[2] = modo; mEl.innerHTML = ''; for (const k of l) { const b = document.createElement('button'); b.className = 'r' + (k === modo ? ' sel' : ''); b.dataset.modo = k; pintaModo(b, k); b.onclick = () => eligeModo(k); mEl.appendChild(b); } const mas = document.createElement('button'); mas.className = 'r'; mas.id = 'mas-modos'; mas.innerHTML = MODOS.mas.svg + '<span>Más modos<small>' + (Object.keys(MODOS).length - 1) + ' formas de jugar</small></span>'; mas.onclick = () => abrirModos(el, modo, eligeModo); mEl.appendChild(mas); };
  pintaModos(); difEl.after(el.querySelector('#go')); // el botón de correr queda al final (fijo abajo), con modos y dificultad justo encima
  { // U3: tarjeta del desafío semanal (regla en grande y cuenta atrás hasta el lunes)
    const card = document.createElement('div'); card.className = 'pre'; card.style.cssText = 'margin:6px 4px;padding:6px 10px;border:2px solid #ffd34a;border-radius:8px;background:#0007;font-size:14px;display:none'; mEl.after(card);
    refrescaSemanal = () => { if (modo !== 'semanal') { card.style.display = 'none'; return; } const d = desafioSemanal(fechaHoy(), sel.id), dl = diasHastaLunes(fechaHoy()); card.style.display = 'block'; card.innerHTML = '<b style="font-size:18px;color:#ffd34a">' + d.regla.nombre + '</b><br>' + d.regla.texto + '<br>' + STAGES[d.etapa].nombre + ' · Podio = $' + PREMIO_SEMANAL.dolares + ' + ' + PREMIO_SEMANAL.xp + ' XP · cambia en ' + dl + ' día' + (dl > 1 ? 's' : ''); };
  }
  const arrancar = () => { callar(); try { localStorage.setItem('sbrUltimo', sel.id); } catch {} try { sessionStorage.removeItem('sbrSemRapida'); if (modo === 'reto') sessionStorage.setItem('sbrReto', '1'); else sessionStorage.removeItem('sbrReto'); } catch {} const mj = modo === 'reto' ? 'rapida' : modo; renderer.setAnimationLoop(null); renderer.dispose(); removeEventListener('resize', encuadra); el.remove(); onStart(sel.id, dif, mj, mj === 'campeonato' ? 0 : modo === 'etapa' ? etapaSel : mj === 'rapida' ? (!perfil.tutorialHecho && !perfil.partidas?.n ? 0 : Math.floor(Math.random() * STAGES.length)) /* la primera carrera de todas, en la playa */ : etapaSel); }; // DD1: el reto del día es la rápida con la semilla de la fecha
  const ruta = () => { clic(440); const enCurso = saved && onContinue ? saved.camp.etapaActual : null; abrirRuta(el, { estrellas: perfil.estrellas, quien: enCurso !== null ? saved.player : sel.id, actual: enCurso ?? 0, marca: enCurso ?? 0, titulo: 'Campeonato · de costa a costa', cerrar: () => {}, botones: [...(enCurso !== null ? [{ txt: 'Seguir en la etapa ' + (enCurso + 1), g: 1, fn: () => { callar(); renderer.setAnimationLoop(null); onContinue(saved); } }] : []), { txt: enCurso !== null ? 'Empezar de cero' : '¡Empezar campeonato!', g: enCurso === null ? 1 : 0, fn: empezar }, { txt: 'Correr solo esta', fn: e => { modo = 'etapa'; etapaSel = e; arrancar(); } }] }); };
  el.querySelector('#go').onclick = () => (modo === 'campeonato' ? ruta() : arrancar());
  const empezar = () => {
    if (!saved || !onContinue) return arrancar();
    const dlg = document.createElement('div'); dlg.style.cssText = 'position:absolute;inset:0;background:#000c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-size:22px;text-align:center;z-index:50!important';
    dlg.innerHTML = `<div>Se borrará tu campeonato en curso (etapa ${saved.camp.etapaActual + 1}).<br>¿Continuar?</div><div><button class="r si" style="font-size:20px;margin:6px 12px;padding:8px 24px">Sí</button><button class="r no" style="font-size:20px;margin:6px 12px;padding:8px 24px">No</button></div>`;
    el.appendChild(dlg); dlg.querySelector('.si').onclick = arrancar; dlg.querySelector('.no').onclick = () => dlg.remove();
  };
}
