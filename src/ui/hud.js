import { anilloTactil } from './touch.js';
import { registrarPartida } from '../dificultadSugerida.js';
import { premioRapido } from '../race/rapida.js';
import { actualizarReto } from '../desafio.js';
const esRetoDia = () => { try { return sessionStorage.getItem('sbrReto') === '1'; } catch { return false; } };
import { medallaDeTiempo, MEDALLAS_TIEMPO, ESTRELLAS } from '../data/medallasTiempo.js';
import { STAGES } from '../data/stages.js';
import { ULTIMA_ETAPA_CAMPEONATO } from '../race/stageRun.js';
import { ROLES } from '../data/stands.js';
import { puntosEquipo, BANDOS, bandoDe } from '../data/bandos.js';
import { premioRacha, NOMBRES as NOMBRES_RACHA } from '../race/rachaAdelantos.js';
import { opts, nombreTecla } from '../options.js';
import { qDe } from '../stands/standSystem.js';
// P9: escribe estilo/texto solo si cambia (evita reflows por frame)
const est = (el, k, v) => { const c = (el._c ||= {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } };
const txt = (el, v) => { if (el._t !== v) { el._t = v; el.textContent = v; } };
import { desafioDe, fechaHoy, cumple, semanaDe, PREMIO_SEMANAL } from '../desafio.js';
import { RACERS } from '../data/racers.js';
import { leerPerfil, guardarPerfil, aplicarRecompensa, rangoDe, recompensaEtapa, nivelStand, sumarMaestria, desbloqueado, siguienteDesbloqueo } from '../perfil.js';
import { comprobarLogros } from '../data/logros.js';
import { COFRE } from '../data/contratos.js';
import { tituloDe } from '../data/titulos.js';
import { sumarXpPase, mesDe } from '../pase.js';
import { abrev } from './etiquetas.js';
import { registrarTramo, estadoJefes } from '../race/carreraJefes.js';
import { progresar } from '../contratos.js';
import { estadoNemesis, registrarFinal, nemesisDe } from '../race/nemesis.js';
import { objetivoDe, cumple as cumpleObjetivo, PREMIO_OBJETIVO } from '../race/objetivos.js';
import { medallaDePuesto, registrarTiempoModo, actualizarRecords, leerRecords, guardarRecords } from '../records.js';
import { showChampion } from './champion.js';
import { store, save } from '../storage.js';
import { Minimap } from './minimap.js';
import { podioImagen } from './podio.js';
import { cara } from './retratos.js';
import { abrirRuta } from './ruta.js';
import { registrarEstrellas, estrellasDe } from '../estrellas.js';
import { nombreCorto } from './etiquetas.js';
import { fmt } from '../race/race.js';
const css = `#hud{z-index:1;position:fixed;inset:0;pointer-events:none;color:#fff;font:bold 18px sans-serif;text-shadow:0 0 4px #000}
#hud>div{position:absolute}#h-st{top:10px;left:12px}@media (max-width:600px){#h-st{font-size:12px;max-width:52vw;line-height:1.15}#h-t{font-size:20px}}#h-t{top:10px;right:12px;font-size:26px}
#h-pos{top:44px;right:12px;font-size:30px}#h-vel{bottom:44px;right:14px;font-size:28px}
#h-bar{bottom:16px;left:12px;width:240px;height:16px;border:2px solid #fff;background:#0006}
#h-bar i{display:block;height:100%;background:#3c3;transition:background .2s}
#h-st2{bottom:49px;left:12px;width:56px;height:56px;border-radius:50%;border:3px solid #fff;overflow:hidden;text-align:center;line-height:50px;font-size:14px}
#h-spin.llena i{animation:spinpulso .6s infinite alternate}@keyframes spinpulso{from{filter:brightness(1)}to{filter:brightness(1.6)}}#h-st2 b{position:absolute;left:0;right:0;bottom:0;background:#000a}@keyframes shoutzoom{from{transform:scale(2.6);opacity:0}to{transform:scale(1);opacity:1}}#h-shout{top:22%;left:0;right:0;text-align:center;font-size:64px;font-style:italic;color:#ffd800;-webkit-text-stroke:2px #000}
#h-meta{top:10px;left:0;right:0;text-align:center;font-size:20px}#h-meta span{display:inline-block;font-size:30px;transition:transform .1s}
#h-mira{left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid #ccc;border-radius:50%;opacity:.8}#h-mira.on{border-color:#f33;opacity:1}#h-fijo{display:none;color:#f33;font-size:16px;transform:translate(-50%,-100%)}
#h-cnt{top:35%;left:0;right:0;text-align:center;font-size:90px}
#h-res{inset:0;display:none;pointer-events:auto}
@media (max-height:500px){.h-mini{width:84px!important;height:84px!important}}@keyframes aparece{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}#hud.arena #h-meta,#hud.arena #h-pos,#hud.arena #h-tabla{display:none!important}#hud.fin>*:not(#h-res){display:none!important}body.fin-carrera [data-touch]{display:none!important}body.tactil #h-st2,body.tactil .h-mov,body.tactil .h-lab{display:none !important}@media (orientation:portrait){#h-shout{top:max(27%,200px);font-size:min(48px,11vw);white-space:nowrap;overflow:hidden}#h-meta{top:36px;font-size:16px}#h-meta span{font-size:22px}#h-pos{font-size:22px}#h-vel{font-size:22px}}`; // R7a: HUD vertical
export class Hud {
  constructor(stageName, onRepeat, camp, track) {
    this.camp = camp;
    if (!document.getElementById('hud-css')) { const s = document.createElement('style'); s.id = 'hud-css'; s.textContent = css; document.head.appendChild(s); } // QA-94
    const old = document.getElementById('hud'); if (old) old.remove();
    this.el = document.createElement('div'); this.el.id = 'hud'; if (store.get('sbrModo') === 'arena') this.el.classList.add('arena'); // X3: sin meta/posición/clasificación en la Arena
    this.el.innerHTML = `<div id="h-st">${innerHeight > innerWidth ? stageName.split(' · ')[0].replace(/^Etapa \d+: /, '') : stageName}</div><div id="h-t"></div><div id="h-pos"></div>
<div id="h-vel"></div><div id="h-bar"><i></i></div><div id="h-meta"><span>▲</span> <em></em></div><div id="h-mira"></div><div id="h-fijo">◆<br><small></small></div><div id="h-cnt"></div><div id="h-st2"><span></span><b></b></div><div id="h-shout"></div>
<div id="h-res"><header><div class="pu"></div><div class="ti"><h1>Resultados</h1><small></small></div><div class="es"></div></header><section class="iz"><img id="h-podio" alt="" style="display:none"><div class="tbl"><table></table></div></section><section class="de"><div id="h-gc"></div></section><div id="h-btns"><button id="h-rep">Repetir</button><button id="h-next">Siguiente etapa</button><button id="h-menu">Menú</button></div></div>`;
    document.body.appendChild(this.el);
    this.map = track ? new Minimap(track, this.el) : null;
    const q = id => this.el.querySelector(id);
    this.t = q('#h-t'); this.pos = q('#h-pos'); this.vel = q('#h-vel'); this.bar = q('#h-bar i');
    this.metaF = q('#h-meta span'); this.metaT = q('#h-meta em'); this.mira = q('#h-mira'); this.fijo = q('#h-fijo'); this.cnt = q('#h-cnt'); this.ico = q('#h-st2'); this.spin = (() => { const d = document.createElement('div'); d.id = 'h-spin'; d.style.cssText = 'position:absolute;bottom:2px;left:12px;width:240px;height:10px;border:2px solid #fff;background:#0007;font:bold 9px sans-serif;color:#fff;line-height:10px;text-align:center;overflow:hidden'; d.innerHTML = '<i style="position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#b8860b,#ffd700,#fff6b0)"></i><span style="position:relative;text-shadow:0 0 2px #000">SPIN</span>'; this.el.appendChild(d); return d; })(); this.poderes = (() => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;bottom:-26px;left:12px;font:bold 18px sans-serif;display:none'; d.innerHTML = '<span title="Ojos del Santo">◉</span> <span title="Brazo del Santo">✋</span> <span title="Corazón del Santo">♥</span>'; this.el.appendChild(d); return d; })(); this.movs = [1, 2, 3].map(i => { const d = document.createElement('div'); d.className = 'h-mov m' + i; d.style.cssText = `position:absolute;bottom:49px;left:${12 + i * 66}px;width:56px;height:56px;border-radius:50%;border:3px solid #fff;overflow:hidden;text-align:center;line-height:50px;font-size:14px;background:#888;display:none;transition:transform .15s`; d.innerHTML = '<span></span><b style="position:absolute;left:0;right:0;bottom:0;background:#000a"></b><small style="position:absolute;left:0;right:0;bottom:-2px;font-size:9px;line-height:11px;text-shadow:0 0 3px #000"></small>'; this.el.appendChild(d); const l = document.createElement('div'); l.className = 'h-lab'; l.style.cssText = `position:absolute;bottom:37px;left:${12 + i * 66 - 4}px;width:64px /* revisión visual: etiqueta entre el círculo y la barra, sin pisarla */;text-align:center;font:bold 11px sans-serif;color:#fff;text-shadow:-1px -1px 0 #000,1px -1px 0 #000,-1px 1px 0 #000,1px 1px 0 #000;display:none;pointer-events:none`; this.el.appendChild(l); d.lab = l; return d; }); this.shout = q('#h-shout'); this.res = q('#h-res'); this.table = q('table'); this.shown = false; this.premiado = false;
    this.gc = q('#h-gc'); this.next = q('#h-next'); q('#h-rep').onclick = onRepeat;
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) { // en táctil, los botones ocupan la esquina inferior: se sube el HUD de habilidades
      const st = document.createElement('style'); st.textContent = '#h-vel{bottom:auto !important;top:calc(170px / var(--hud-escala,1)) !important;left:12px !important;right:auto !important}#h-st2,.h-mov{bottom:calc(214px / var(--hud-escala,1)) !important;width:44px !important;height:44px !important;line-height:36px !important;font-size:12px !important}#h-st2{left:8px !important}#h-rol{bottom:calc(262px / var(--hud-escala,1)) !important;left:8px !important}#h-bar{bottom:calc(192px / var(--hud-escala,1)) !important;left:8px !important;width:200px !important}@media (orientation:portrait){#h-vel{top:auto !important;bottom:calc(192px / var(--hud-escala,1)) !important;left:216px !important;font-size:22px !important}}@media (max-height:500px){#h-vel{top:auto !important;bottom:calc(188px / var(--hud-escala,1)) !important;left:216px !important}}'; this.el.appendChild(st);
      this.movs.forEach((d, i) => { d.style.left = 8 + (i + 1) * 50 + 'px'; d.lab.style.left = 8 + (i + 1) * 50 - 10 + 'px'; d.lab.style.width = '64px'; d.lab.style.bottom = 'calc(260px / var(--hud-escala,1))'; /* QA-65: encima del círculo para no tapar la barra de vida */ });
      this.spin.style.bottom = 'calc(176px / var(--hud-escala,1))'; this.spin.style.left = '8px'; this.spin.style.width = '200px';
    }
    this.modo = store.get('sbrModo') || 'campeonato';
    addEventListener('keydown', e => { if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat && getComputedStyle(this.el.querySelector('#h-res')).display !== 'none' && document.activeElement?.tagName !== 'BUTTON' && !document.querySelector('[data-modal]')) { e.preventDefault(); (document.querySelector('#ruta .g') || this.next).click(); } }); // JS8: «Siguiente» con Enter/Espacio
    this.next.onclick = () => {
      if (this.red) { this.red.siguiente(this.lastRes); return; } // partida con amigos
      if (this.modo === 'rapida' && esRetoDia()) { location.reload(); return; } // DD1: Reintentar el reto (misma semilla)
      if (this.modo === 'rapida') { try { sessionStorage.removeItem('sbrSemRapida'); } catch {} store.set('sbrEtapa', String(Math.floor(Math.random() * 7))); location.reload(); return; } // CC1: «Otra»: misma configuración, etapa y rivales nuevos
      if (this.modo === 'arena') { location.reload(); return; } // otro rival al azar
      if (this.modo === 'etapa') { store.set('sbrEtapa', String((camp.etapaActual + 1) % 7)); location.reload(); return; } // Etapa suelta: sigue con la de al lado
      if (this.modo !== 'campeonato') { // H11: contrarreloj / exploración: guarda el récord y vuelve al menú
        const id0 = store.get('sbrPlayer'), mi0 = this.lastRes.find(r => r.id === id0);
        if (mi0 && mi0.finished && (this.modo === 'contrarreloj' || this.modo === 'eliminatoria')) guardarRecords(registrarTiempoModo(leerRecords(), this.modo, store.get('sbrDif'), camp.etapaActual + 1, mi0.time, id0).records);
        if (this.modo === 'jefes') { // T8: encadena los 4 jefes; al final guarda el récord `jefes|dificultad|0`
          let st; try { st = JSON.parse(store.get('sbrJefes')); } catch { st = null; }
          if (mi0 && mi0.finished && this.jefeHecho) { // QA-41: sin derrotar al jefe el tramo no cuenta (la carrera de jefes se da por fallida y vuelve al menú)
            const r = registrarTramo(st, mi0.time);
            if (!r.terminado) { store.set('sbrJefes', JSON.stringify(r.estado)); location.reload(); return; }
            guardarRecords(registrarTiempoModo(leerRecords(), 'jefes', store.get('sbrDif'), 0, r.total, id0).records);
          }
          store.remove('sbrJefes');
        }
        store.remove('sbrPlayer'); store.remove('sbrCamp'); location.reload(); return;
      }
      const ultima = camp.etapaActual >= ULTIMA_ETAPA_CAMPEONATO, id = store.get('sbrPlayer'), tiempos = {}, mi = this.lastRes.find(r => r.id === id);
      if (mi && mi.finished) { tiempos[camp.etapaActual + 1] = mi.time; guardarRecords(registrarTiempoModo(leerRecords(), 'campeonato', store.get('sbrDif'), camp.etapaActual + 1, mi.time, id).records); }
      const med = {}; if (mi && mi.finished) { const puesto = 1 + this.lastRes.filter(r => r.finished && r.time < mi.time).length; med[camp.etapaActual + 1] = medallaDePuesto(puesto); }
      if (ultima) {
        camp.registrar(this.lastRes, store.get('sbrPlayer'));
        const { records, nuevos } = actualizarRecords(leerRecords(), camp, id, tiempos, med); guardarRecords(records);
        save.clear(); store.remove('sbrCamp');
        this.el.remove(); this.onFin && this.onFin();
        showChampion(camp, id, nuevos, { onNuevo: () => location.reload(), onMenu: () => { store.remove('sbrPlayer'); location.reload(); }, fanfare: this.fanfare });
        return;
      }
      guardarRecords(actualizarRecords(leerRecords(), null, id, tiempos, med).records);
      camp.registrar(this.lastRes, store.get('sbrPlayer')); store.set('sbrCamp', JSON.stringify(camp.toJSON())); if (camp.terminado) { store.remove('sbrPlayer'); store.remove('sbrCamp'); save.clear(); } else save.set(store.get('sbrPlayer'), camp.toJSON()); if (camp.terminado) { location.reload(); return; } const de = camp.etapaActual - 1; abrirRuta(document.body, { estrellas: leerPerfil().estrellas, quien: id, actual: camp.etapaActual, fija: true, titulo: 'Siguiente parada', avance: [Math.max(0, de), camp.etapaActual], botones: [{ txt: '¡A por ella!', g: 1, fn: () => location.reload() }] }); }; q('#h-menu').onclick = () => { if (this.red) { this.red.salir(); return; } store.remove('sbrPlayer'); location.reload(); };
  }
  // Retícula: roja si hay rival a tiro en el cono de apuntado; rombo y distancia sobre el rival fijado.
  actualizarMira(race, player, camera) {
    const ef = player.st?.def?.efecto, apunta = !!ef && ['projectile', 'pull', 'swap'].includes(ef.tipo) && race.state !== 'resultados';
    let o = null;
    if (apunta) o = race.stands.enConoMejor(player, ef.tipo === 'swap' ? 0.52 : ef.tipo === 'pull' ? 0.7 : 0.35, (ef.alcance || (ef.porAct && player.st.act === 4 ? 400 : 80)) * (player.mods?.catalejo ?? 1), ef.tipo === 'swap');
    this.mira.style.display = apunta && race.state !== 'cuenta' && (o || player.apuntando) ? 'block' : 'none'; // W2: solo al apuntar (E mantenida) o con objetivo en el cono
    this.mira.classList.toggle('on', !!o);
    if (o && camera) {
      const v = this.pv ||= { x: 0, y: 0, z: 0 }; v.x = o.x; v.y = 4.5; v.z = o.z;
      const k = camera.position, dx = v.x - k.x, dy = v.y - k.y, dz = v.z - k.z, f = camera.getWorldDirection(this.pd ||= new (camera.position.constructor)());
      if (dx * f.x + dy * f.y + dz * f.z > 0) {
        const p = new (camera.position.constructor)(v.x, v.y, v.z).project(camera);
        this.fijo.style.display = 'block'; this.fijo.style.left = `${(p.x * 0.5 + 0.5) * innerWidth}px`; this.fijo.style.top = `${(-p.y * 0.5 + 0.5) * innerHeight}px`;
        this.fijo.lastChild.textContent = `${Math.round(Math.hypot(o.x - player.x, o.z - player.z))} m`; return;
      }
    }
    this.fijo.style.display = 'none';
  }
  update(race, player, dt = 0.016, camera = null) {
    this.actualizarMira(race, player, camera);
    if (this.map) { this.map.show(race.state !== 'resultados'); this.map.update(race, player, dt); }
    const mx = race.track.meta.x - player.x, mz = race.track.meta.z - player.z;
    this.metaF.style.transform = `rotate(${Math.atan2(Math.sin(player.heading) * mz - Math.cos(player.heading) * mx, Math.cos(player.heading) * mz + Math.sin(player.heading) * mx)}rad)`;
    this.metaT.textContent = `${Math.round(Math.hypot(mx, mz)).toLocaleString('es')} m`;
    { // X8b: rombo dorado en la brújula con la distancia a la parte libre más cercana (< 150 u)
      let m = null, md = 150; for (const pa of race.partes || []) if (!pa.dueño) { const dd = Math.hypot(pa.x - player.x, pa.z - player.z); if (dd < md) { md = dd; m = pa; } }
      if (m) { const ang = Math.atan2(Math.sin(player.heading) * (m.z - player.z) - Math.cos(player.heading) * (m.x - player.x), Math.cos(player.heading) * (m.z - player.z) + Math.sin(player.heading) * (m.x - player.x)); this.metaT.textContent += ` · 🦴 ${['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][Math.round(((ang % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / (Math.PI / 4)) % 8]} ${Math.round(md)} m`; this.metaT.style.color = ''; }
    }
    this.t.textContent = fmt(race.time);
    { const po = race.state === 'cuenta' ? race.racers.length : race.position(player), n = race.racers.filter(r => !r.eliminado).length; if (po !== this._po || n !== this._n) { const a = this._po; this._po = po; this._n = n; this.pos.innerHTML = `${po}<sup>º</sup><small>/${n}</small>`; this.pos.classList.toggle('p1', po === 1); if (a && race.state === 'carrera') { this.pos.classList.remove('sube', 'baja'); void this.pos.offsetWidth; this.pos.classList.add(po < a ? 'sube' : 'baja'); } } }
    if (this.modo === 'relevos') { // W8b: clasificación por equipos en vivo (3 chips arriba al centro)
      if (!this.eqEl) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;top:44px;left:50%;transform:translateX(-50%);display:flex;gap:6px;white-space:nowrap;font:800 14px var(--ui);text-shadow:0 0 3px #000'; this.el.appendChild(d); this.eqEl = d; }
      const orden = race.racers.slice().sort((x, y) => (y.finished - x.finished) || (x.finished ? x.time - y.time : y.t - x.t)), eq = puntosEquipo(orden.map(r => ({ id: r.def.id })));
      const mio = bandoDe(player.def.id), txt = eq.map(e => `<span style="padding:2px 8px;border-radius:10px;background:#0008;border:2px solid ${BANDOS[e.bando].color};${e.bando === mio ? 'color:#fff' : 'color:#ccc'}">${BANDOS[e.bando].nombre} ${e.puntos}</span>`).join('');
      if (this.eqTxt !== txt) { this.eqTxt = txt; this.eqEl.innerHTML = txt; }
    }
    { const v = Math.round(Math.max(0, player.speed) * 3.6); if (v !== this._v) { this._v = v; this.vel.innerHTML = v + '<small>km/h</small>'; } }
    this.bar.style.width = `${player.stamina * 100}%`;
    this.bar.style.background = opts.daltonico ? (player.exhausted ? 'repeating-linear-gradient(45deg,#8a2be2,#8a2be2 6px,#2b1450 6px,#2b1450 12px)' : player.sprinting ? '#ff9a00' : '#1e88e5') : player.exhausted ? '#c33' : player.sprinting ? '#fc3' : '#3c3'; // S9: azul / naranja / morado rayado
    if (this.cnt.textContent !== race.label) { this.cnt.textContent = race.label; this.cnt.classList.remove('n'); this.cnt.classList.toggle('ya', race.label.length > 2); if (race.label) { void this.cnt.offsetWidth; this.cnt.classList.add('n'); } }
    const st = player.st, ab = st?.def;
    this.ico.style.display = ab && ab.tipo === 'activo' ? 'block' : 'none';
    if (!this.rolEl) { const d = document.createElement('div'); d.id = 'h-rol'; d.style.cssText = 'position:absolute;bottom:108px;left:12px;width:22px;height:22px;border-radius:50%;border:2px solid #fff;text-align:center;font:bold 13px/18px sans-serif;color:#fff;text-shadow:0 0 2px #000'; this.el.appendChild(d); this.rolEl = d; } // J5: icono de rol
    const rl = ab?.rol && ab.tipo === 'activo' ? ROLES[ab.rol] : null; this.rolEl.style.display = rl ? 'block' : 'none'; if (rl && this.rolEl.title !== rl.nombre) { this.rolEl.title = rl.nombre; this.rolEl.textContent = rl.icono; this.rolEl.style.background = rl.color; }
    this.ico.style.borderColor = ab?.efecto?.opciones && race.stands.pulsoHeyYa(race.clock || 0).verde ? '#3f3' : '#fff'; // Hey Ya!: verde = momento óptimo
    if (ab) {
      const col = ab.visual ? '#' + ab.visual.color.toString(16).padStart(6, '0') : '#888';
      this.ico.style.background = col; txt(this.ico.firstChild, nombreTecla(opts.teclas?.stand || 'KeyE'));
      this.ico.lastChild.style.height = `${Math.min(100, st.cd / (ab.cooldown || 1) * 100)}%`; anilloTactil('tq-e', st.cd / (ab.cooldown || 1)); // BB2
    }
    { // H8: poderes de las partes del Cadáver que tiene el jugador
      const tiene = ['ojos', 'brazo', 'corazon'].map(k => !!race.partes?.some(p => p.dueño === player && p.poder === k));
      [...this.poderes.children].forEach((sp, i) => { sp.style.opacity = tiene[i] ? 1 : 0.25; sp.style.color = tiene[i] ? '#ffd34a' : '#fff'; });
      this.poderes.style.display = race.partes?.length && opts.hudCompleto ? 'block' : 'none'; // JS7: HUD mínimo salvo «HUD completo»
    }
    { // H2: barra de Spin; llena brilla y avisa del definitivo (G)
      const sp = player.spin || 0, llena = sp >= 1 && !!ab?.definitivo;
      this.spin.firstChild.style.width = sp * 100 + '%'; this.spin.lastChild.textContent = llena ? nombreTecla(opts.teclas?.ult || 'KeyF') + ': DEFINITIVO' : 'SPIN';
      this.spin.classList.toggle('llena', llena && !opts.reducirDestellos); const tg = document.getElementById('tq-ult'); if (tg) tg.style.visibility = sp >= 1 ? 'visible' : 'hidden';
      est(this.spin, 'boxShadow', llena ? '0 0 10px 2px #ffd700' : 'none'); est(this.spin.firstChild, 'background', (player.maestria || 0) >= 3 ? '#ffd700' : 'linear-gradient(90deg,#b8860b,#ffd700,#fff6b0)'); // Golden Spin: barra dorada pura
      est(this.spin, 'display', ab ? 'block' : 'none');
    }
    [1, 2, 3].forEach(sl => { // H1/H3/JS1: casillas Q (la elegida del Stand) y F (definitiva, barra de Spin); la casilla 2 ya no se usa
      const d = this.movs[sl - 1], qs = qDe(ab), mv = sl === 3 ? ab?.definitivo : sl === 1 ? ab?.extra?.[qs - 1] : null, slot = sl === 1 ? qs : sl;
      est(d, 'display', mv ? 'block' : 'none'); est(d.lab, 'display', mv ? 'block' : 'none'); if (sl === 3) { d.style.left = this.movs[1].style.left; d.lab.style.left = this.movs[1].lab.style.left; } /* JS1: la F ocupa el hueco de la casilla 2 */ if (!mv) return; txt(d.lab, abrev(mv.nombre, 9)); // V10: subetiqueta fuera del círculo
      const cd = sl === 3 ? 1 - Math.min(1, player.spin || 0) : st.cds[slot], antes = d.dataset.cd > 0; d.dataset.cd = cd; est(d, 'borderColor', sl === 3 ? '#ffd700' : '#fff');
      est(d, 'background', ab.visual ? '#' + ab.visual.color.toString(16).padStart(6, '0') : '#888');
      txt(d.children[0], ['', nombreTecla(opts.teclas?.mov2 || 'KeyQ'), '', nombreTecla(opts.teclas?.ult || 'KeyF')][sl]); est(d.children[1], 'height', sl === 3 ? `${Math.round(cd * 100)}%` : `${Math.round(Math.min(100, cd / (mv.cooldown || 1) * 100))}%`); txt(d.children[2], '');
      est(d, 'transform', antes && cd <= 0 ? 'scale(1.15)' : 'scale(1)'); if (sl === 1) anilloTactil('tq-q', cd / (mv.cooldown || 1)); // BB2
    });
    { // H9: letrero gigante con zoom-in y color del Stand
      const sh = race.stands.shout, letrero = sh && !this.cnt.textContent && (!this.sinLetrero || (sh.def && opts.reducirDestellos)) ? sh.texto : ''; /* el nombre sale en la ficha del poder y el definitivo tiene su presentación (ui/cine.js) */ // X1: el grito del Stand espera a que termine «¡YA!»
      if (letrero !== this.shout.textContent) {
        this.shout.textContent = letrero;
        if (letrero) { this.shout.style.color = ab?.visual ? '#' + ab.visual.aura.toString(16).padStart(6, '0') : '#ffd800'; this.shout.style.animation = 'none'; void this.shout.offsetWidth; this.shout.style.animation = opts.reducirDestellos ? 'none' : sh.def ? 'shoutzoom .5s ease-out' : 'shoutzoom .3s ease-out'; }
      }
    }
    if (race.state === 'resultados' && !this.shown && !(this.espera > 0)) { // `espera`: segundos de celebración antes de la tabla (los pone game.js)
      this.shown = true; this.res.style.display = 'block'; { const im = this.res.querySelector('#h-podio'), top = race.results().filter(r => !r.eliminado).slice(0, 3).map(r => r.def.id); if (im && top.length >= 3 && !opts.reducirDestellos) { const u = podioImagen(top); if (u) { im.src = u; im.style.display = 'block'; } } } this.el.classList.add('fin'); document.body.classList.add('fin-carrera'); // X5: resultados sin barra de habilidades ni controles táctiles
      const tituloJ = tituloDe(leerPerfil(), mesDe(fechaHoy()));
      this.table.innerHTML = race.results().map((r, i, arr) =>
        `<tr${r.def.id === store.get('sbrPlayer') ? ' class="yo"' : ''}><td>${r.finished ? 1 + arr.filter(o => o.finished && o.time < r.time).length : i + 1}º</td><td>${cara(r.def.id, 28)}</td><td>${r.apodo ? '<b' + (r === player ? '' : ' style="color:#ffc93c"') + '>' + r.apodo + '</b> · ' + nombreCorto(r.def) : r.def.nombre}${r.maestroRacha ? " ★" : ""}${r.def.id === store.get('sbrPlayer') && tituloJ ? '<br><small style="color:#ffd34a">«' + tituloJ + '»</small>' : ''}${r.def.id === store.get('sbrPlayer') && r.finished ? ' ' + ({ oro: '🥇', plata: '🥈', bronce: '🥉' }[medallaDePuesto(1 + arr.filter(o => o.finished && o.time < r.time).length)] || '') : ''}</td><td>${r.eliminado ? 'ELIMINADO' : r.finished ? fmt(r.time) : r.estimado ? '≈' + fmt(r.time) : '—'}</td></tr>`).join('');
      const nom = id => (race.racers.find(r => r.def.id === id)?.apodo ? race.racers.find(r => r.def.id === id).apodo + ' · ' : '') + race.racers.find(r => r.def.id === id).def.nombre + (race.racers.find(r => r.def.id === id).maestroRacha ? " ★" : "");
      { // Z5: objetivo de etapa del campeonato (solo el jugador)
        const rr = race.results(), pl0 = rr.find(r => r === player) || rr[0], nem = this.modo === 'campeonato' && !this.red ? nemesisDe(this.camp.nemesis) : null, iP = rr.indexOf(pl0), iN = nem ? rr.findIndex(r => r.def.id === nem) : -1;
        this.objetivoOk = !this.red && this.modo === 'campeonato' && cumpleObjetivo(objetivoDe(this.camp.semilla, this.camp.etapaActual), { sprintPts: pl0.sprintPts, sprintsOro: pl0.sprintsOro, stamina: pl0.stamina, partes: pl0.partes, aciertos: pl0.aciertos, zonaGolpes: pl0.zonaGolpes, delanteNemesis: iN >= 0 && iP < iN, finished: pl0.finished });
        this.lastRes = rr.map(r => ({ id: r.def.id, finished: (r.finished || !!r.estimado) && !r.eliminado, time: r.time, partes: r.partes || 0, sprintPts: r.sprintPts || 0, objetivo: r === pl0 && this.objetivoOk }));
      }
      const ult = this.camp.etapaActual >= ULTIMA_ETAPA_CAMPEONATO, camp0 = this.modo === 'campeonato', gc = camp0 ? this.camp.vistaPrevia(this.lastRes) : [], prev = camp0 ? this.camp.general() : [];
      if (camp0) this.gc.innerHTML = `<h2>${ult ? 'Ganador del Steel Ball Run: ' + nom(gc[0].id) : 'Clasificación general'}</h2><table>` +
        gc.map((g, i) => { // Z5b/AA4: flecha de puestos ganados/perdidos respecto a la general previa, puntos de la etapa y némesis resaltado
          const antes = prev.findIndex(p => p.id === g.id), d = antes - i, ganado = g.puntos - (prev[antes]?.puntos || 0), nem = this.camp.nemesis && nemesisDe(this.camp.nemesis) === g.id;
          return `<tr style="animation:aparece .35s ${i * 0.08}s both${g.id === store.get('sbrPlayer') ? ';color:#ffd800' : ''}"><td>${i + 1}º</td><td>${d > 0 ? '<span style="color:#5fe05f">▲' + d + '</span>' : d < 0 ? '<span style="color:#ff6060">▼' + -d + '</span>' : '·'}</td><td>${cara(g.id, 24)}</td><td>${nom(g.id)}${nem ? ' <span style="color:#ff6060">☠</span>' : ''}</td><td>${g.puntos} pts <small style="color:#9f9">+${ganado}</small></td><td>${fmt(g.tiempoTotal)}</td></tr>`; }).join('') + '</table>';
      if (this.modo === 'relevos') { // W8: clasificación por equipos
        const eq = puntosEquipo(this.lastRes.slice().sort((x, y) => (y.finished - x.finished) || (x.time - y.time)));
        this.gc.innerHTML = '<h2>Equipos (menos puntos = mejor)</h2><table>' + eq.map((e, i) => `<tr><td>${i + 1}º</td><td style="color:${BANDOS[e.bando].color}">${BANDOS[e.bando].nombre}${bandoDe(store.get('sbrPlayer') || '') === e.bando ? ' ★' : ''}</td><td>${e.puntos} pts</td></tr>`).join('') + '</table>';
      }
      this.el.querySelector('#h-rep').style.display = this.modo === 'rapida' && esRetoDia() ? 'none' : ''; /* R11: en el reto «Repetir» y «Reintentar» hacían lo mismo */ this.next.textContent = this.modo === 'rapida' ? (esRetoDia() ? 'Reintentar' : 'Otra') : this.modo === 'etapa' ? (this.camp.etapaActual < 6 ? 'Etapa ' + (this.camp.etapaActual + 2) : 'Etapa 1') : this.modo === 'arena' ? 'Otro rival' : this.modo === 'jefes' && race.jefe?.estado === 'derrotado' ? (estadoJefes((() => { try { return JSON.parse(store.get('sbrJefes')); } catch { return null; } })()).i >= 3 ? 'Terminar' : 'Siguiente jefe') : this.modo !== 'campeonato' ? 'Volver al menú' : ult ? 'Terminar' : 'Siguiente etapa';
      if (!camp0) this.gc.innerHTML = '';
      if (this.red) { this.el.querySelector('#h-rep').style.display = 'none'; this.el.querySelector('#h-menu').textContent = 'Salir de la partida'; this.red.pintaSiguiente(this.next); }
      { const h2 = this.gc.querySelector('h2'); if (h2) { // QA-208/DD4: la clasificación general (o por equipos) va plegada para que los resultados quepan en una pantalla (abierta en la última etapa: es el campeón)
        const d = document.createElement('details'), sm = document.createElement('summary'); d.style.pointerEvents = 'auto'; d.open = !!ult; sm.textContent = h2.textContent; h2.remove(); const resto = [...this.gc.childNodes]; d.append(sm, ...resto); this.gc.append(d); } }
      { // H4: recompensa en dólares y XP (una vez por carrera; solo si el jugador terminó)
        const id = store.get('sbrPlayer'), mi = this.lastRes.find(r => r.id === id), pl = race.racers.find(r => r.def.id === id);
        let prem = this.el.querySelector('#h-prem');
        if (!prem) { prem = document.createElement('div'); prem.id = 'h-prem';  this.gc.parentNode.insertBefore(prem, this.gc); }
        { // cabecera: puesto grande, etapa y estrellas
          const pj = mi && mi.finished ? 1 + this.lastRes.filter(r => r.finished && r.time < mi.time).length : 0, H = this.el.querySelector('#h-res header'), dif = store.get('sbrDif') || 'normal', nEs = pj && (camp0 || this.modo === 'etapa') ? estrellasDe(pj, dif) : 0; H.querySelector('.pu').innerHTML = pj && race.racers.length > 1 ? pj + '<sup>º</sup>' : ''; H.querySelector('.pu').className = 'pu p' + pj; H.querySelector('h1').textContent = this.modo === 'jefes' ? (race.jefe?.estado === 'derrotado' ? '¡Jefe derrotado!' : 'Se te ha escapado') : this.modo === 'arena' && pj ? (pj === 1 ? '¡Victoria!' : 'Derrota') : race.racers.length < 2 ? 'Tu tiempo' : pj === 1 ? '¡Victoria!' : pj && pj <= 3 ? '¡Al podio!' : 'Resultados'; H.querySelector('small').textContent = (race.track?.stage?.nombre || '').replace(/^Etapa \d+: /, '') + ' · ' + ({ facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' }[dif] || '') + (mi && mi.finished ? ' · ' + fmt(mi.time) : ''); H.querySelector('.es').innerHTML = nEs ? [1, 2, 3].map(k => `<i class="${k <= nEs ? 'on' : ''}" style="animation-delay:${0.25 + k * 0.22}s">★</i>`).join('') : ''; }
        if (mi && mi.finished && pl && !this.premiado) {
          this.premiado = true; this.jefeHecho = race.jefe?.estado === 'derrotado'; // QA-41
          const puesto = 1 + this.lastRes.filter(r => r.finished && r.time < mi.time).length, puestoL = this.modo === 'arena' ? (pl.arenaGano ? 1 : 99) : race.racers.length < 2 ? 99 : puesto; // puestoL: para logros y contratos solo cuenta ganar a alguien
          let rec = recompensaEtapa({ puesto, partes: pl.partes || 0, jefes: pl.jefes || 0, medalla: medallaDePuesto(puesto) });
          let extraTxt = ''; if (pl.mejorRacha) { const pr = premioRacha(pl.mejorRacha); rec = { dolares: rec.dolares + pr, xp: rec.xp }; extraTxt += '<br>Adelantamientos ' + NOMBRES_RACHA[Math.min(3, pl.mejorRacha)] + ' +$' + pr; /* R10: sin «¡RACHA ¡…» */ } // W3
          if (pl.herrTotal) { rec = { dolares: rec.dolares + 2 * pl.herrTotal, xp: rec.xp }; extraTxt += '<br>' + pl.herrTotal + ' herraduras +$' + 2 * pl.herrTotal; } if (pl.derribos) { rec = { dolares: rec.dolares + 10 * pl.derribos, xp: rec.xp }; extraTxt += '<br>' + pl.derribos + (pl.derribos === 1 ? ' derribo' : ' derribos') + ' con poderes +$' + 10 * pl.derribos; }
          if (pl.sprintsOro) { rec = { dolares: rec.dolares + 100 * pl.sprintsOro, xp: rec.xp }; extraTxt += '<br>¡SPRINT ganado x' + pl.sprintsOro + '! +$' + 100 * pl.sprintsOro; }
          if ((this.modo === 'campeonato' || this.modo === 'etapa') && this.modo !== 'x') { const re = registrarEstrellas(leerPerfil().estrellas, this.camp.etapaActual + 1, puesto, store.get('sbrDif') || 'normal'); this._estrellas = re.estado; if (re.dolares) rec = { dolares: rec.dolares + re.dolares, xp: rec.xp }; if (re.ahora > re.antes) extraTxt = '<br>¡' + (re.ahora - re.antes === 1 ? 'Estrella nueva' : (re.ahora - re.antes) + ' estrellas nuevas') + ' en esta etapa!' + extraTxt; if (re.corona) extraTxt = '<br>👑 ¡CORONA! +$500' + extraTxt; for (const h of re.hitos) extraTxt = '<br>★ ' + h.n + ' ESTRELLAS: ' + h.texto + ' +$' + h.dolares.toLocaleString('es') + extraTxt; }
          if (this.modo === 'campeonato' && !this.red) { // T4: némesis (puntos por quién termina delante; «venganza» si el némesis termina detrás)
            const nr = registrarFinal(estadoNemesis(this.camp.nemesis, id), id, this.lastRes); this.camp.nemesis = nr.estado;
            if (nr.venganza) { rec = { dolares: rec.dolares + 150, xp: rec.xp }; extraTxt += '<br>¡VENGANZA! +$150'; }
          }
          if (this.modo === 'desafio') { // H13: premio doble si se cumple la condición del día; se guarda en el perfil
            const d = desafioDe(fechaHoy(), id), ok = cumple(d.condicion, { puesto, finished: true, partes: pl.partes || 0, usosE: pl.usosE || 0 });
            const yaCobrado = !!leerPerfil().desafios?.[fechaHoy()]; // el premio doble solo se cobra una vez al día
            if (ok && !yaCobrado) { rec = { dolares: rec.dolares * 2, xp: rec.xp * 2 }; }
            else if (ok) { /* ya cobrado: premio normal */ }
            else rec = { dolares: Math.round(rec.dolares / 2), xp: Math.round(rec.xp / 2) };
            extraTxt = '<br>' + (ok ? '¡DESAFÍO CUMPLIDO!' : 'Desafío fallido') + ' · ' + d.condicion.texto; this.desafioOk = ok;
          }
          if (this.objetivoOk) { rec = { dolares: rec.dolares + PREMIO_OBJETIVO.dolares, xp: rec.xp }; extraTxt += '<br>¡OBJETIVO CUMPLIDO! +' + PREMIO_OBJETIVO.puntos + ' pts · +$' + PREMIO_OBJETIVO.dolares; } // Z5
          if (this.modo === 'eliminatoria') rec = { dolares: Math.round(rec.dolares * 1.5), xp: Math.round(rec.xp * 1.5) }; // U4: gana como una victoria ×1.5
          if (this.modo === 'semanal') { // U3: premio una vez por semana si se termina en el podio
            const sem = semanaDe(fechaHoy()), ya = leerPerfil().semanal === sem, ok = puesto <= 3;
            if (ok && !ya) { rec = { dolares: rec.dolares + PREMIO_SEMANAL.dolares, xp: rec.xp + PREMIO_SEMANAL.xp }; this.semanalOk = sem; extraTxt += '<br>¡DESAFÍO SEMANAL CUMPLIDO! +$' + PREMIO_SEMANAL.dolares; }
            else extraTxt += '<br>' + (ya ? 'Premio semanal ya cobrado' : 'Desafío semanal: termina en el podio');
          }
          if (this.modo === 'arena') { rec = pl.arenaPremio || { dolares: 0, xp: 0 }; extraTxt += '<br>' + (pl.arenaGano ? '¡VICTORIA EN LA ARENA!' : 'Derrota en la arena') + ' · racha ' + (pl.arenaRacha || 0) + ' (mejor ' + (pl.arenaMejor || 0) + ')'; } // W7
          if (this.modo === 'rapida') rec = premioRapido(rec); // CC1: ×0.4 de una etapa
          if ((this.modo === 'contrarreloj' || this.modo === 'rapida') && mi?.finished) { // CC7: medalla de tiempo (la rápida escala por el largo del tramo)
            const sid = race.track.stage.id, fac = race.track.stage.largo && race.track.stage.rapida ? race.track.stage.largo / (STAGES.find(s => s.id === sid)?.largo || 1500) : 1, md = medallaDeTiempo(sid, mi.time, fac), M = MEDALLAS_TIEMPO[sid];
            if (this.modo === 'rapida' && esRetoDia()) { const ra = actualizarReto(leerPerfil().retoDia, (() => { try { return +sessionStorage.getItem('sbrRetoFecha') || fechaHoy(); } catch { return fechaHoy(); } })(), mi.time, md); this._retoDia = ra.retoDia; rec = { dolares: rec.dolares + ra.premio.dolares, xp: rec.xp + ra.premio.xp }; extraTxt += '<br>Reto del día · racha ' + ra.retoDia.racha + (ra.nuevaMedalla ? ' · ¡medalla nueva! +$' + ra.premio.dolares : ''); } // DD1
            extraTxt += md ? '<br>' + ESTRELLAS[md] + ' Medalla de ' + md : (M ? '<br>Medalla de bronce a ' + Math.round(M.bronce * fac) + ' s' : '');
          }
          if (this.modo === 'contrarreloj') rec = { dolares: 0, xp: 0 }; // sin premio: solo récord y fantasma
          else if (this.modo === 'exploracion' || this.modo === 'jefes') { const d = 150 * (pl.partes || 0) + 300 * (pl.jefes || 0); rec = { dolares: d, xp: Math.round(d / 5) }; }
          const perfilAntes = leerPerfil(), a = aplicarRecompensa(perfilAntes, rec, pl.spinGanado || 0); // CC4: perfilAntes para detectar desbloqueos
          if (pl.usosUtiles && this.modo !== 'contrarreloj') { const sid = pl.def.stand || pl.def.tecnica, nv0 = nivelStand((a.perfil.maestria || {})[sid]); a.perfil = sumarMaestria(a.perfil, sid, pl.usosUtiles); extraTxt += '<br>+' + pl.usosUtiles + ' maestría de Stand' + (nivelStand(a.perfil.maestria[sid]) > nv0 ? ' · ¡NIVEL ' + nivelStand(a.perfil.maestria[sid]) + '!' : ''); } // Y8
          if (this._estrellas) { a.perfil.estrellas = this._estrellas; this._estrellas = null; }
          if (this._retoDia) { a.perfil.retoDia = this._retoDia; this._retoDia = null; } // DD1
          if (this.modo === 'semanal' && this.semanalOk !== undefined) a.perfil.semanal = this.semanalOk;
          if (this.modo === 'desafio' && this.desafioOk) { a.perfil.desafios[fechaHoy()] = true; }
          const lg = this.modo === 'contrarreloj' || this.modo === 'rapida' ? { perfil: a.perfil, nuevos: [] } : comprobarLogros(a.perfil, { puesto: puestoL, finished: true, velMax: (pl.velMax || 0) * 3.6, aciertos: pl.aciertos || 0, mejorCombo: pl.mejorCombo || 0, partes: pl.partes || 0, jefes: pl.jefes || 0, modo: this.modo, dificultad: store.get('sbrDif') || 'normal' }, fechaHoy());
          a.perfil = lg.perfil; if (this.modo === 'campeonato' || this.modo === 'eliminatoria') a.perfil = registrarPartida(a.perfil, puesto, store.get('sbrDif') || 'normal'); // BB6: historial para sugerir dificultad; T3: contratos diarios (no progresan en Contrarreloj)
          const ct = this.modo === 'rapida' ? { estado: a.perfil.contratos, premio: { dolares: 0, xp: 0 }, completados: [], cofre: false } : progresar(a.perfil.contratos, fechaHoy(), { puesto: puestoL, finished: true, velMax: (pl.velMax || 0) * 3.6, aciertos: pl.aciertos || 0, mejorCombo: pl.mejorCombo || 0, partes: pl.partes || 0, jefes: pl.jefes || 0, usosE: pl.usosE || 0, modo: this.modo, dificultad: store.get('sbrDif') || 'normal' });
          a.perfil = { ...a.perfil, contratos: ct.estado, dolares: a.perfil.dolares + ct.premio.dolares, xp: a.perfil.xp + ct.premio.xp };
          const pz = sumarXpPase(a.perfil, mesDe(fechaHoy()), rec.xp + ct.premio.xp); a.perfil = pz.perfil; // V2: XP del mes para el pase
          const desbAntes = RACERS.filter(r => desbloqueado(perfilAntes, r.id)).length, desbDespues = RACERS.filter(r => desbloqueado(a.perfil, r.id)).length; // CC4
          const nuevoId = desbDespues > desbAntes ? RACERS.find(r => desbloqueado(a.perfil, r.id) && !desbloqueado(perfilAntes, r.id))?.id : null; let nuevoImg = ''; if (nuevoId && !opts.reducirDestellos) { try { const u = podioImagen([nuevoId], 120, 80); if (u) nuevoImg = ' <img alt="" src="' + u + '" style="height:48px;vertical-align:middle">'; } catch {} } const nuevoTxt = nuevoId ? '<br>¡NUEVO: ' + (RACERS.find(r => r.id === nuevoId)?.nombre || nuevoId) + '!' + nuevoImg : ''; /* DD4: tarjeta «¡Nuevo!» con el jinete */ const sigDesb = siguienteDesbloqueo(a.perfil, Object.fromEntries(RACERS.map(r => [r.id, r.nombre]))), sigTxt = sigDesb ? '<br><small style="font:600 15px Barlow,sans-serif;color:#d8f0e0">' + sigDesb.texto + '</small>' : '';
          guardarPerfil(a.perfil); const logroTxt = nuevoTxt + (pz.subio ? '<br>¡NIVEL DE PASE ' + pz.subio + '!' : '') + lg.nuevos.map(l => '<br>¡LOGRO! ' + l.nombre + ' (+$' + l.premio + ')').join('') + ct.completados.map(c => '<br>¡CONTRATO! ' + c.texto + ' (+$' + c.premio + ')').join('') + (ct.cofre ? '<br>¡COFRE DIARIO! +$' + COFRE.dolares : '');
          const xpIni = Math.max(0, a.perfil.xp - rec.xp - ct.premio.xp), sube = rangoDe(a.perfil.xp).nivel > rangoDe(xpIni).nivel; // QA-92: con el XP total (incl. contratos)
          const animaBarra = () => requestAnimationFrame(() => requestAnimationFrame(() => { const b = prem.querySelector('i[data-w]'); if (b) b.style.width = b.dataset.w + '%'; })); // QA-56
          const tarjetas = h => { const L = h.split('<br>').filter(Boolean), card = (t, i) => `<div style="display:block;margin:3px auto;max-width:min(420px,92vw);padding:2px 10px;font:600 16px/1.35 Barlow,sans-serif;color:#fff6e2;border-radius:9px;background:#ffffff1a;animation:aparece .3s both;animation-delay:${(i * 0.25).toFixed(2)}s">${t}</div>`; if (L.length <= 3) return L.map(card).join(''); return L.slice(0, 3).map(card).join('') + `<div style="cursor:pointer;pointer-events:auto;margin:3px auto;font:800 15px Barlow,sans-serif;color:#ffc93c" onclick="this.nextElementSibling.style.display='block';this.style.display='none'">+${L.length - 3} premios ▸</div><div style="display:none">${L.slice(3).map(card).join('')}</div>`; }; // X5c/DD4: ≤ 3 tarjetas; el resto tras «+N premios ▸"
          const fin = (d, x) => '+$' + d + ' · +' + x + ' XP', resto = tarjetas(extraTxt + logroTxt + (sube ? '<br>¡SUBES DE RANGO: ' + rangoDe(a.perfil.xp).nombre + '!' : ''))
            + '<div style="margin:6px auto;width:260px;height:12px;border:2px solid #fff;background:#0007;border-radius:6px;overflow:hidden"><i style="display:block;height:100%;width:' + (sube ? 0 : Math.round(rangoDe(xpIni).progreso * 100)) + '%;background:#ffd34a;transition:width 1.2s" data-w="' + Math.round(rangoDe(a.perfil.xp).progreso * 100) + '"></i></div><small style="font:600 14px Barlow,sans-serif;color:#fff">' + rangoDe(a.perfil.xp).nombre + (rangoDe(a.perfil.xp).siguiente !== null ? ' · ' + a.perfil.xp + '/' + rangoDe(a.perfil.xp).siguiente + ' XP' : ' · rango máximo') + '</small>' + sigTxt
            + '<div class="chips"><span>Derribos <b>' + (pl.derribos || 0) + '</b></span><span>Combo <b>×' + Math.max(1, pl.combo2?.mejor || 1) + '</b></span><span>Derrapes <b>' + (pl.nDerrapes || 0) + '</b></span><span>Vallas limpias <b>' + (pl.nVallas || 0) + '</b></span><span>Punta <b>' + Math.round((pl.velMax || 0) * 3.6) + ' km/h</b></span></div><details style="pointer-events:auto"><summary style="font:600 15px Barlow,sans-serif;color:#d8f0e0;cursor:pointer">Detalles ▸</summary><small style="font:600 14px Barlow,sans-serif;color:#fff">Vel. máx ' + Math.round((pl.velMax || 0) * 3.6) + ' km/h · Aciertos ' + (pl.aciertos || 0) + ' · Partes ' + (pl.partes || 0) + ' · Mejor combo x' + (pl.mejorCombo || 0) + ' · Adelantamientos ' + (pl.adelantamientos || 0) + ' · Mejor racha ' + (pl.mejorRacha || 0) + '</small></details>'; // R10: barra de XP y «Te faltan…» antes que las estadísticas (en móvil quedaban bajo los botones)
          if (opts.reducirDestellos) { prem.innerHTML = fin(rec.dolares, rec.xp) + resto; animaBarra(); } // P4: cuenta animada (se salta con clic o con reducirDestellos)
          else { const t0 = performance.now(); let hecho = false; const paso = () => { if (hecho) return; const k = Math.min(1, (performance.now() - t0) / 1200); prem.innerHTML = fin(Math.round(rec.dolares * k), Math.round(rec.xp * k)) + (k >= 1 ? resto : ''); if (k < 1) requestAnimationFrame(paso); else { animaBarra(); prem.onclick = null; /* QA-207: los clics de «+N premios»/«Detalles» ya no re-renderizan */ } }; paso(); prem.onclick = () => { hecho = true; prem.innerHTML = fin(rec.dolares, rec.xp) + resto; animaBarra(); }; }
        } else if (!(mi && mi.finished)) { const pe = race.racers.find(r => r.def.id === id); prem.textContent = pe?.eliminado ? 'ELIMINADO – puesto ' + (1 + this.lastRes.findIndex(r => r.id === id)) : ''; }
      }
    }
  }
}
