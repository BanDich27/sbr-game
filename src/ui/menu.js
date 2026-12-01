import { MODELOS } from '../render/modelos.js';
import { store } from '../storage.js';
import { movimientosJugables } from '../stands/standSystem.js';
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
import { DIFICULTADES } from '../data/dificultad.js';
import { debeDibujar, TOPE_FPS } from '../calidad.js';
import { medallaDeTiempo, ESTRELLAS } from '../data/medallasTiempo.js';
import { sugerirDificultad, marcarSugerencia, limpiaPartidas } from '../dificultadSugerida.js';
import { aplicarPaletaRoles } from './accesible.js';
import { STANDS, TECNICAS, ROLES } from '../data/stands.js';
import { buildRacer, animateRacer } from '../render/characters.js';
import { EQUIPO, MAX_PUESTOS } from '../data/equipo.js';
import { LOGROS } from '../data/logros.js';
import { CABALLOS } from '../data/caballos.js';
import { caballoBloque, animarCaballoBloque, conPelaje, PELAJES } from '../render/caballoBloque.js';
import { varianteDe, VESTUARIO, PRECIOS, RANGO_DORADO, TRAJES, NOMBRE_TRAJE } from '../data/vestuario.js';
import { comprarTraje, ponerTraje, comprarCaballo, elegirCaballo, comprarEquipo, equipar, quitar, leerPerfil, guardarPerfil, rangoDe, MEJORAS, MAX_MEJORA, costeMejora, comprarMejora, BLOQUEO, desbloqueado, comprarPersonaje, MAESTRIAS, nivelMaestria, etapasCompletas, bonusAlbum, ETAPAS_ALBUM, PODERES_ALBUM, PREMIO_ALBUM, nivelStand, UMBRALES_STAND } from '../perfil.js';

const css = `#menu{position:fixed;inset:0;background:linear-gradient(#1a2a5a,#c0482a);color:#fff;font-family:sans-serif;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;align-content:flex-start;gap:16px 24px;padding:12px 16px;overflow:auto}
#menu h1{width:100%;text-align:center;margin:0;font-size:30px;text-shadow:3px 3px #000}
#menu .lista{display:grid;grid-template-columns:repeat(2,170px);gap:6px}
#menu button.r{padding:8px;font:bold 14px sans-serif;cursor:pointer;border:2px solid #fff;background:#0007;color:#fff;border-radius:6px}
#menu button.r.sel{background:#f2d43a;color:#000}
#menu .info{width:300px}#menu canvas{display:block;border-radius:8px;background:#bfe3ff}
#menu .st{margin:4px 0}#menu .st i{display:inline-block;height:10px;background:#3c3;vertical-align:middle}
#menu button{transition:transform .15s,box-shadow .15s}#menu button:hover:not(:disabled){transform:scale(1.06);box-shadow:0 0 12px #ffd34a}#menu button:disabled{opacity:.5;cursor:not-allowed}#menu .cab{width:100%;text-align:center;font-size:18px;color:#ffd34a;text-shadow:2px 2px #000}#menu .cab em{display:inline-block;width:120px;height:8px;border:1px solid #fff;vertical-align:middle;margin-left:8px;background:#0007}#menu .cab em i{display:block;height:100%;background:#ffd34a}
#menu .modos{display:grid;grid-template-columns:1fr 1fr;gap:4px}#menu .modos button{margin:0!important;padding:6px 4px!important;font-size:13px!important}@media (max-height:760px){#menu canvas{width:208px;height:180px}#menu .st{margin:1px 0}#menu .info{width:300px}}@media (max-width:700px){#menu .lista{grid-template-columns:repeat(2,minmax(0,1fr));width:100%}#menu .info{width:100%}#menu canvas{margin:0 auto}#menu #go{position:sticky;bottom:6px;width:100%}}
@media (max-width:600px){#menu .info{padding-bottom:72px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 0}#menu .info>*{order:1}#menu .info>canvas{order:-3;width:208px;height:150px;margin:0 auto}#menu .info>.modos,#menu .info>.dif,#menu .info>.pre,#menu .info>select{order:-2;width:100%;margin-top:4px!important}#menu .info>#go{order:-1}#menu .info>.txt{width:100%}#menu h1{font-size:22px}#menu .lista{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}#menu .lista button.r{padding:5px 2px;font-size:12px}#menu .st{margin:1px 0}}#menu #go{margin-top:10px;position:sticky;bottom:6px;z-index:3;box-shadow:0 0 0 8px #000a,0 -10px 16px 6px #000a;font:bold 22px sans-serif;padding:10px 30px;cursor:pointer;background:#c0182a;color:#fff;border:3px solid #fff;border-radius:8px}`;

function disposeModel(m) {
  m.traverse(o => { if (o.geometry && !o.isSkinnedMesh && !o.geometry.userData?.compartida) o.geometry.dispose(); const mat = o.material; if (mat && mat.map) { if (!mat.map.userData?.cacheada) mat.map.dispose?.(); mat.dispose?.(); } else if (mat?.userData?.propio) mat.dispose(); });
}
// Menú principal: elige corredor y llama a onStart(id). Devuelve función para destruirlo.
export function showMenu(onStart, saved, onContinue) {
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  const el = document.createElement('div'); el.id = 'menu';
  el.innerHTML = `<h1>STEEL BALL RUN · Fan Game</h1><div class="lista"></div><div class="info"><canvas width="300" height="260"></canvas><div class="txt"></div><button id="go">¡A CORRER!</button><div class="dif" style="margin-top:10px"></div><button id="opc" class="r" style="margin-top:10px">Opciones</button></div>`;
  document.body.appendChild(el);
  let perfil = leerPerfil(); const todos = /[?&]todos\b/.test(location.search);
  const cab = document.createElement('div'); cab.className = 'cab'; el.querySelector('h1').after(cab);
  const pintaCab = () => { const r = rangoDe(perfil.xp), tt = tituloDe(perfil, mesDe(fechaHoy())); cab.innerHTML = '$' + perfil.dolares.toLocaleString('es') + ' · ' + r.nombre + (tt ? ' · «' + tt + '»' : '') + ' · ' + MAESTRIAS[nivelMaestria(perfil.spinXp || 0)] + '<em><i style="width:' + Math.round(r.progreso * 100) + '%"></i></em>'; };
  pintaCab();
  { // U6: racha diaria (se cobra al abrir el menú, una vez al día)
    const rr = actualizarRacha(perfil, fechaHoy());
    if (rr.nuevo) { perfil = rr.perfil; guardarPerfil(perfil); pintaCab(); const av = document.createElement('div'); av.textContent = '🔥 Racha de ' + rr.dia + ' día' + (rr.dia > 1 ? 's' : '') + ': +$' + rr.premio + (rr.dia === 7 ? ' (¡COFRE!)' : ''); av.style.cssText = (innerWidth < 700 ? 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);white-space:nowrap;' : 'position:absolute;top:8px;right:12px;') + 'background:#ffd34a;color:#000;font:bold 18px sans-serif;padding:6px 18px;border-radius:20px;z-index:4;transition:opacity 1s'; el.appendChild(av); setTimeout(() => { av.style.opacity = 0; }, 3500); setTimeout(() => av.remove(), 4600); }
  }
  if (MODELOS.incompleto) { const av = document.createElement('div'); av.textContent = 'Modelos simplificados'; av.style.cssText = 'position:absolute;top:8px;right:12px;font:12px sans-serif;opacity:.8;color:#f2d43a'; el.appendChild(av); setTimeout(() => av.remove(), 3000); }
  const cv = el.querySelector('canvas'), txt = el.querySelector('.txt'), lista = el.querySelector('.lista');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xbfe3ff); const cam = new THREE.PerspectiveCamera(40, 300 / 260, 0.1, 50);
  cam.position.set(0, 3, 9); cam.lookAt(0, 2, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x886644, 1.3));
  const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(5, 10, 8); scene.add(sun);
  let sel = RACERS[0], model = null;
  const libre = id => todos || desbloqueado(perfil, id);
  const refrescaBloqueo = () => { // H6: corredores bloqueados (rango o dólares)
    const go = el.querySelector('#go'), viejo = el.querySelector('#unlock'); if (viejo) viejo.remove();
    go.disabled = !libre(sel.id);
    if (go.disabled) { const b = BLOQUEO[sel.id], u = document.createElement('button'); u.id = 'unlock'; u.className = 'r'; u.textContent = 'Desbloquear $' + b.precio; u.disabled = perfil.dolares < b.precio; u.onclick = () => { const r = comprarPersonaje(perfil, sel.id); if (r.ok) { perfil = r.perfil; guardarPerfil(perfil); pintaCab(); lista.querySelectorAll('button.r').forEach(x => { if (x.dataset.id === sel.id) x.textContent = x.textContent.replace('🔒 ', ''); }); refrescaBloqueo(); } }; go.after(u); }
  };
  let refrescaSemanal = () => {}; // QA-61
  const pick = d => {
    sel = d; refrescaSemanal(); if (model) { scene.remove(model); disposeModel(model); } const vr = varianteDe(d.id, perfil.vestuario?.puesto?.[d.id]); model = buildRacer(vr ? { ...d, variante: vr } : d, { detalle: 'alto' }); scene.add(model);
    { const bb = new THREE.Box3().setFromObject(model), h = Math.max(bb.max.y - bb.min.y, 0.5), cy = (bb.max.y + bb.min.y) / 2, dist = h * 0.62 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); cam.position.set(0, cy + 0.3, Math.max(4, dist)); cam.lookAt(0, cy, 0); } // X14: encuadra al jinete con su caballo (ocupa ~80 % del alto)
    const st = d.stand ? STANDS[d.stand] : null, bar = v => `<i style="width:${Math.round(v * 100)}px"></i>`;
    const FRASE = { distancia: 'Dispara de lejos: pulsa E y apunta sola al rival más cercano.', melee: 'Pégate al rival: golpea de cerca para frenarlo y ganar velocidad.', defensivo: 'Protégete: usa la E cuando te ataquen, bloquea y devuelve el golpe.', apoyo: 'No ataca: te da suerte, ánimos y ventajas.', control: 'Engaña y controla: cambia de sitio, rebobina o corta el paso.' };
    let ayudaMov = ''; try { const rol0 = (st || TECNICAS[d.tecnica])?.rol, ms = st ? movimientosJugables(st) : []; ayudaMov = (FRASE[rol0] || '') + (ms[0] ? '<br><b>E</b> ' + ms[0].nombre + (ms[1] ? ' · <b>Q</b> ' + ms[1].nombre : '') + (ms[2] ? ' · <b>F</b> ' + ms[2].nombre : '') : ''); /* R10: E/Q/F reales (JS1), sin la G vieja */ } catch (e) { ayudaMov = ''; console.error('ayuda de rol:', e.message); } // AA8: ayuda por rol
    const mUsos = (perfil.maestria || {})[d.stand || d.tecnica] || 0, mNv = nivelStand(mUsos), mSig = UMBRALES_STAND[mNv + 1]; // Y8: maestría del Stand
    txt.innerHTML = `<h2 style="margin:8px 0 2px">${d.nombre}</h2><div style="font-size:12px;color:#ffd34a">Maestría ${mNv}/3 · ${mUsos}${mSig ? '/' + mSig : ''} usos</div><div>${st ? 'Stand: ' + st.nombre : 'Técnica: ' + String(d.tecnica).replace(/_/g, ' ')}</div>${ROLES[(st || TECNICAS[d.tecnica])?.rol] ? '<div><span style="display:inline-block;width:18px;height:18px;border-radius:50%;text-align:center;font:bold 12px/18px sans-serif;background:' + ROLES[(st || TECNICAS[d.tecnica]).rol].color + '">' + ROLES[(st || TECNICAS[d.tecnica]).rol].icono + '</span> Rol: ' + ROLES[(st || TECNICAS[d.tecnica]).rol].nombre + '</div>' : ''}
<div style="font-size:12px;max-width:300px;opacity:.92;margin:2px 0">${ayudaMov}</div><div class="st">Velocidad ${bar(d.stats.velocidad)}</div><div class="st">Resistencia ${bar(d.stats.resistencia)}</div><div class="st">Manejo ${bar(d.stats.manejo)}</div>`;
    lista.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.id === d.id));
    refrescaBloqueo();
  };
  if (saved && onContinue) { const b = document.createElement('button'); b.id = 'cont'; b.style.cssText = 'grid-column:1/3;font-size:16px;padding:8px'; b.textContent = `Continuar campeonato (etapa ${saved.camp.etapaActual + 1})`; b.onclick = () => { renderer.setAnimationLoop(null); onContinue(saved); }; lista.appendChild(b); }
  RACERS.forEach(d => { const b = document.createElement('button'); b.className = 'r'; b.dataset.id = d.id; b.textContent = (libre(d.id) ? '' : '🔒 ') + d.nombre; b.title = libre(d.id) ? '' : 'Rango ' + ['Novato', 'Jinete', 'Veterano', 'As del galope', 'Campeón'][BLOQUEO[d.id].rango] + ' o $' + BLOQUEO[d.id].precio; b.onclick = () => pick(d); lista.appendChild(b); });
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
          for (const k of kids) { if (k.tagName === 'H3') grupos.push({ n: /^Equipo/.test(k.textContent) ? 'Equipo' : /^Vestuario/.test(k.textContent) ? 'Vestuario' : 'Cuadra', els: [] }); grupos[grupos.length - 1].els.push(k); }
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
  renderer.setAnimationLoop(t => { if (tactilMenu && opts.ahorro !== false && !debeDibujar(ultMenu, t, TOPE_FPS.menu)) return; ultMenu = t; model.rotation.y = t / 1200; animateRacer(model, t / 150, 12); renderer.render(scene, cam); });
  // H11: modos extra
  let modo = limpiaPartidas(perfil.partidas).n === 0 ? 'rapida' : 'campeonato', etapaSel = 0; const mEl = document.createElement('div'); mEl.style.cssText = 'margin-top:10px'; mEl.className = 'modos'; difEl.before(mEl);
  const eEl = document.createElement('select'); eEl.style.cssText = 'margin:6px 4px;padding:4px;display:none'; STAGES.forEach((st, i) => { const t = mejorTiempo(leerRecords(), 'contrarreloj', dif, st.id)?.t, md = t ? medallaDeTiempo(st.id, t) : null; eEl.add(new Option(st.nombre + (md ? ' ' + ESTRELLAS[md] : ''), i)); }); // CC7: medalla del mejor tiempo en Contrarreloj eEl.onchange = () => { etapaSel = +eEl.value; }; mEl.after(eEl);
  const retoEtiqueta = () => { const r = perfil.retoDia; return r && r.fecha === fechaHoy() && r.mejor ? ' · ' + Math.floor(r.mejor / 60) + ':' + String(Math.round(r.mejor % 60)).padStart(2, '0') + (r.medalla ? ' ' + ESTRELLAS[r.medalla] : '') : ''; }; // DD1: mejor marca de hoy en el botón
  [['rapida', 'Carrera rápida (90 s)'], ['campeonato', 'Campeonato'], ['contrarreloj', 'Contrarreloj'], ['exploracion', 'Exploración'], ['reto', 'Reto del día (90 s)'], ['jefes', 'Carrera de jefes'], ['eliminatoria', 'Eliminatoria'], ['relevos', 'Relevos por equipos'], ['semanal', 'Desafío semanal'], ['arena', 'Arena de Stands']].forEach(([k, n]) => { const b = document.createElement('button'); b.className = 'r' + (k === modo ? ' sel' : ''); b.style.margin = '0 4px'; b.textContent = n + (k === 'reto' ? retoEtiqueta() : ''); b.dataset.modo = k; b.onclick = () => { modo = k; [...mEl.children].forEach(c => c.classList.toggle('sel', c === b)); eEl.style.display = k === 'rapida' || k === 'reto' || k === 'campeonato' || k === 'desafio' || k === 'jefes' || k === 'semanal' ? 'none' : 'inline-block'; }; mEl.appendChild(b); });
  { // BB3: a la vista solo Campeonato, Contrarreloj y Desafío del día; el resto tras «Más modos ▸» (recordado)
    const BAS = ['rapida', 'campeonato', 'reto']; let exp = false; try { exp = localStorage.getItem('sbrMasModos') === '1'; } catch {}
    const mas = document.createElement('button'); mas.className = 'r'; mas.id = 'mas-modos'; mas.style.margin = '0 4px'; mEl.appendChild(mas);
    const pinta = () => { [...mEl.children].forEach(c => { if (c !== mas) c.style.display = exp || BAS.includes(c.dataset.modo) || c.dataset.modo === modo ? '' : 'none'; }); mas.textContent = exp ? 'Menos modos ◂' : 'Más modos ▸'; };
    mas.onclick = e => { e.stopPropagation(); exp = !exp; try { localStorage.setItem('sbrMasModos', exp ? '1' : '0'); } catch {} pinta(); }; mEl.addEventListener('click', pinta); pinta(); difEl.after(el.querySelector('#go')); // el botón de correr queda al final (fijo abajo), con modos y dificultad justo encima
  }
  { // U3: tarjeta del desafío semanal (regla en grande y cuenta atrás hasta el lunes)
    const card = document.createElement('div'); card.className = 'pre'; card.style.cssText = 'margin:6px 4px;padding:6px 10px;border:2px solid #ffd34a;border-radius:8px;background:#0007;font-size:14px;display:none'; mEl.after(card);
    refrescaSemanal = () => { if (modo !== 'semanal') { card.style.display = 'none'; return; } const d = desafioSemanal(fechaHoy(), sel.id), dl = diasHastaLunes(fechaHoy()); card.style.display = 'block'; card.innerHTML = '<b style="font-size:18px;color:#ffd34a">' + d.regla.nombre + '</b><br>' + d.regla.texto + '<br>' + STAGES[d.etapa].nombre + ' · Podio = $' + PREMIO_SEMANAL.dolares + ' + ' + PREMIO_SEMANAL.xp + ' XP · cambia en ' + dl + ' día' + (dl > 1 ? 's' : ''); };
    mEl.addEventListener('click', () => refrescaSemanal());
  }
  const arrancar = () => { try { sessionStorage.removeItem('sbrSemRapida'); if (modo === 'reto') sessionStorage.setItem('sbrReto', '1'); else sessionStorage.removeItem('sbrReto'); } catch {} const mj = modo === 'reto' ? 'rapida' : modo; renderer.setAnimationLoop(null); renderer.dispose(); el.remove(); onStart(sel.id, dif, mj, mj === 'campeonato' ? 0 : mj === 'rapida' ? Math.floor(Math.random() * STAGES.length) : etapaSel); }; // DD1: el reto del día es la rápida con la semilla de la fecha
  el.querySelector('#go').onclick = () => {
    if (!saved || !onContinue) return arrancar();
    const dlg = document.createElement('div'); dlg.style.cssText = 'position:absolute;inset:0;background:#000c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-size:22px;text-align:center';
    dlg.innerHTML = `<div>Se borrará tu campeonato en curso (etapa ${saved.camp.etapaActual + 1}).<br>¿Continuar?</div><div><button class="r si" style="font-size:20px;margin:6px 12px;padding:8px 24px">Sí</button><button class="r no" style="font-size:20px;margin:6px 12px;padding:8px 24px">No</button></div>`;
    el.appendChild(dlg); dlg.querySelector('.si').onclick = arrancar; dlg.querySelector('.no').onclick = () => dlg.remove();
  };
}
