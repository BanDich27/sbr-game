import { huecosCercanos, ICONO_HUECO, rampaCerca, metrosAhorrados, mejorCruce, textoCruce } from './race/bandas.js';
import * as THREE from 'three';
import { STAGES } from './data/stages.js';
import { getRacer } from './data/racers.js';
import { Celebracion } from './render/meta.js';
import { Track } from './race/track.js';
import { Racer } from './race/racer.js';
import { Race } from './race/race.js';
import { Campeonato, ULTIMA_ETAPA_CAMPEONATO } from './race/stageRun.js';
import { buildDecor, buildChevrones, escalarDecor } from './render/decor.js';
import { buildTerreno, buildCaras, asentar, buildPuentes } from './render/terrenoBloque.js';
import { buildManzanas } from './render/ciudadBloque.js';
import { crearRelieve } from './race/relieve.js';
import { crearCampoMeta } from './race/campoMeta.js';
import { StandFx } from './render/standFx.js';
import { buildHazards, buildZonas } from './render/hazardsFx.js';
import { derivaViento } from './race/hazards.js';
import { MATERIAL_MOVIL } from './render/modelos.js';
import { Sfx } from './audio.js';
import { setupTouch, mostrarTactilArena, sincronizarSprint } from './ui/touch.js';
import { Dust } from './render/dust.js';
import { decidirCalidad, pasoResolucion, estadoResolucion, NIVELES_RESOLUCION, debeDibujar, TOPE_FPS } from './calidad.js';
import { siguienteConsejo, textoConsejo, textoArranque } from './tutorial.js';
import { Charla } from './ui/charla.js';
import { elegirPresentados } from './presentacion.js';
import { STANDS, ROLES } from './data/stands.js';
import { aplicarPaletaRoles } from './ui/accesible.js';
const charla = new Charla(); // S1: máx. 2 bocadillos, prioridad Stand > adelantamiento
import { DIFICULTADES } from './data/dificultad.js';
import { buildObstacles } from './render/obstaclesFx.js';
import { generarObstaculos, Rejilla } from './race/obstacles.js';
import { Recovery, recolocar, debeRecolocar } from './race/recovery.js';
import { ganarSpin, qDe, objetivoAuto, movimientosDe } from './stands/standSystem.js';
import { openControles } from './ui/ayuda.js';
import { feedback } from './ui/feedback.js';
import { desafioDe, desafioSemanal, fechaHoy, retoDelDia } from './desafio.js';
import { JEFES } from './race/jefes.js';
import { leerPerfil, guardarPerfil, modsDePerfil, nivelMaestria, nivelStand, registrarParte, bonusAlbum } from './perfil.js';
import { CABALLOS } from './data/caballos.js';
import { PELAJES, conPelaje } from './render/caballoBloque.js';
import { estadoNemesis, nemesisDe, sumar as sumarNem } from './race/nemesis.js';
import { detectarDuelo, resolverDuelo, estadoDuelo } from './race/duelo.js';
import { colocarEtiquetas, nombreCorto, topeVisibles } from './ui/etiquetas.js';
import { leerRecords, mejorTiempo } from './records.js';
import { actualizarRacha, rachaInicial, premioRacha, NOMBRES as NOMBRES_RACHA, SPIN_ADELANTO } from './race/rachaAdelantos.js';
import { bandoDe } from './data/bandos.js';
import { opts, setOpcion, canonTecla, paramsCamara } from './options.js';
import { activarSanto, santoListo } from './race/combate.js';
import { varianteDe } from './data/vestuario.js';
import { crearGrabador, grabar, muestra, rango, muestraFantasma } from './race/grabacion.js';
import { SPRINT_T } from './race/sprints.js';
import { llueve } from './data/clima.js';
import { Ventanas } from './render/ventana.js';
import { TORMENTA, Lluvia } from './render/atmosfera.js';
import { crearRetos, actualizarReto, cobrarReto, TIPOS } from './race/retos.js';
import { crearEliminatoria, CONTROLES } from './race/eliminatoria.js';
import { ORDEN as ORDEN_JEFES, estadoJefes } from './race/carreraJefes.js';
import { abrirMapa } from './ui/mapaGrande.js';
import { openOptions } from './ui/optionsPanel.js';
import { Hud } from './ui/hud.js';
import { initAi, aiInput } from './race/ai.js';
import { preparar } from './race/conductor.js';
import { RACERS } from './data/racers.js';
import { buildRacer, animateRacer, impostor } from './render/characters.js';
import { jefeMontado, copiaD4c } from './render/jefesBloque.js';
import { HudJefe } from './ui/hudJefe.js';
import { ICONOS } from './ui/marco.js';
import { puertaSprint, materialSuelo, rampaGeo, RAMPA } from './render/escenarioBloque.js';
import { lineaBanderas, buildCalles, buildBalizas } from './render/sinCaminoBloque.js';
import { buildAbrevaderos } from './render/abrevaderosBloque.js';
import { buildAsentamientos } from './render/asentamientosBloque.js';
import { buildHitos } from './render/hitosBloque.js';
import { Ambiente } from './audio/ambiente.js';
import { Espectaculo } from './render/espectaculo.js';
import { Vfx, paletaDe } from './render/vfx.js';
import { Acabado } from './render/post.js';
import { Gradas, GradasArena } from './render/gradas.js';
import { Cine, retrato } from './ui/cine.js';
import { HudPoderes, slotE } from './ui/hudPoderes.js';
import { LETRERO } from './race/momentos.js';
import { nombreDerribo, PREMIOS_RULETA } from './stands/arsenal.js';
import { materialAgua } from './render/agua.js';
import { HudFlujo } from './ui/hudFlujo.js';
import { vmaxDe, estilo, darTurbo } from './race/flujo.js';
import { piezasDe } from './race/piezas.js';
import { buildSaltos } from './render/saltosBloque.js';
import { buildPlazas } from './render/plazasBloque.js';
import { registrarSolidos, solidosEventos } from './render/solidos.js';
import { buildCharcas } from './render/charcasBloque.js';
import { enRampa } from './race/rampas.js';
import { store } from './storage.js';
import { colaLetreros } from './ui/letreros.js';
import { ajusteAdaptativo } from './race/dificultadProgresiva.js';
import { estadoTutorial, pasoTutorial, textoTutorial, debeHaberTutorial } from './tutorialJugable.js';
import { etiquetasStand, textoStand, textoGolpe } from './ui/etiquetasStand.js';
import { tramoRapido, elegirRivales, RIVALES_RAPIDA } from './race/rapida.js';
import { objetivoDe, cumple, textoPildora } from './race/objetivos.js';
import { CosasArena, COLUMNAS } from './race/arenaCosas.js';
import { ArenaFx } from './render/arenaBloque.js';
import { Arena, ARENA, etapaArena, salidasArena, limitarArena, rachaArena } from './race/arena.js';

import { crearCarreraRed } from './ui/carreraRed.js';
import { showChampion } from './ui/champion.js';

const chosen = store.get('sbrPlayer');
const red = crearCarreraRed(); // partida con amigos (null si se juega solo)
const hoy = () => red?.cfg.fecha || fechaHoy();

const camp = new Campeonato(red ? red.orden : RACERS.map(r => r.id), (() => { try { return JSON.parse(store.get('sbrCamp')); } catch { return null; } })() || { dificultad: store.get('sbrDif') || 'normal' });
const modo = store.get('sbrModo') || 'campeonato'; // H11: 'campeonato' | 'contrarreloj' | 'exploracion'
if (modo === 'campeonato' && !red) camp.nemesis = estadoNemesis(camp.nemesis, chosen); // T4
if (modo === 'campeonato') store.set('sbrCamp', JSON.stringify(camp.toJSON())); // QA-168: la semilla del campeonato (objetivos) se persiste al crearla
const nemId = modo === 'campeonato' && !red ? nemesisDe(camp.nemesis) : null;
const desafio = modo === 'desafio' ? desafioDe(fechaHoy(), chosen) : null; // H13
const semanal = modo === 'semanal' ? desafioSemanal(fechaHoy(), chosen) : null; // U3
const esReto = modo === 'rapida' && (() => { try { return sessionStorage.getItem('sbrReto') === '1'; } catch { return false; } })(), retoInfo = esReto ? retoDelDia(fechaHoy(), RACERS.map(r => r.id), chosen) : null; if (esReto) { try { sessionStorage.setItem('sbrRetoFecha', String(fechaHoy())); } catch {} } /* QA-204: el día del reto es el de la salida */ // DD1: Reto del día (rápida con la semilla de la fecha)
if (modo === 'jefes') camp.etapaActual = ORDEN_JEFES[estadoJefes((() => { try { return JSON.parse(store.get('sbrJefes')); } catch { return null; } })()).i % ORDEN_JEFES.length]; // T8
else if (modo !== 'campeonato') camp.etapaActual = retoInfo ? retoInfo.etapa : semanal ? semanal.etapa : desafio ? desafio.etapa : Math.min(STAGES.length - 1, Math.max(0, +store.get('sbrEtapa') || 0));
const semillaRapida = retoInfo ? retoInfo.semilla : (() => { try { const v = +sessionStorage.getItem('sbrSemRapida'); if (v) return v; const n = 1 + Math.floor(Math.random() * 1e9); sessionStorage.setItem('sbrSemRapida', String(n)); return n; } catch { return 1; } })(); // CC1
const stage = modo === 'arena' ? etapaArena(STAGES[Math.min(camp.etapaActual, STAGES.length - 1)]) : modo === 'rapida' ? tramoRapido(STAGES[Math.min(camp.etapaActual, STAGES.length - 1)], semillaRapida) : STAGES[Math.min(camp.etapaActual, STAGES.length - 1)]; // W7: la arena es un círculo con el decorado de la etapa
const scene = new THREE.Scene();
const lluvia = llueve(stage, hoy()) && modo !== 'contrarreloj'; // V6 (Contrarreloj sin clima: récords comparables)
const cieloE = lluvia ? TORMENTA.bajo : stage.cielo; let escampa = false;
scene.background = new THREE.Color(cieloE);
scene.fog = new THREE.Fog(cieloE, 60, 260);
const cieloLimpio = new THREE.Color(stage.cielo), suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const tormentaCol = new THREE.Color(0xc8a060), cieloCol = new THREE.Color(cieloE); let tormentaAviso = false;
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = new URLSearchParams(location.search).has('debug'); /* comprobar cada shader frena la carga; en el juego publicado no hace falta */
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.domElement.addEventListener("webglcontextlost", e => e.preventDefault()); // DD10: permite que el contexto WebGL se restaure solo (si no, la pantalla se queda en negro)
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const _M = [['inicio', performance.now()]], marca = n => _M.push([n, performance.now()]); // BB8: desglose de la carga (visible con ?debug)
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), materialSuelo(stage)); // O21
ground.rotation.x = -Math.PI / 2; scene.add(ground);
marca('escena'); const track = new Track(stage); marca('track');
const relieve = stage.abierto && stage.relieveFisico ? (track.relieve = crearRelieve(stage, track)) : null; marca('relieve');
const trackG = track.buildMesh(); scene.add(trackG); marca('pista');
const obsG = buildObstacles(generarObstaculos(track.stage, track)); scene.add(obsG);

// Mar al oeste (plano azul)
const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 2200), materialAgua(0x2a9ad8, { claro: 0x9be8f0, escala: 0.55 }));
sea.rotation.x = -Math.PI / 2; if (track.sinCamino) sea.position.set(track.limites.xMin - 300, 0.02, stage.largo / 2); else sea.position.set(-340, 0.02, 700); if (stage.id === 1) scene.add(sea); // N2: sin camino, el mar queda fuera del mapa (al oeste)

let ventanas = null; const decorG = buildDecor(stage, track); scene.add(decorG); marca('decorado');
const chev = buildChevrones(track); if (chev) scene.add(chev);
// M1d: mapa abierto con relieve: terreno 3D por trozos en vez del plano; todo lo construido a y = 0 se asienta en el suelo
const alt = (x, z) => relieve ? relieve.altura(x, z) : 0; let carasG = null;
const NIEBLA = relieve ? (matchMedia('(pointer: coarse)').matches ? [130, 500, 80, 360] : [150, 640, 80, 360]) : [60, 260, 40, 180]; // near, far, near baja, far baja (M1d: 520 u en mapa abierto)
if (relieve) { track.campo = crearCampoMeta(stage, track, relieve); ground.material = new THREE.MeshLambertMaterial({ color: stage.suelo }); ground.position.y = -40; /* a −8 tapaba el fondo de los valles y barrancos: el caballo parecía hundirse en el suelo */ scene.add(buildTerreno(stage, track, relieve)); { const caras = carasG = buildCaras(stage, track, relieve); if (caras) scene.add(caras); } if (relieve.manzanas?.length) scene.add(buildManzanas(relieve.manzanas, stage.id, stage.largo)); asentar(trackG, relieve); asentar(obsG, relieve); asentar(decorG, relieve, 0.1, true); if (track.rios?.puentes?.length) scene.add(buildPuentes(track.rios.puentes)); if (track.sinCamino) for (const o of [buildCalles(stage, track, alt), buildBalizas(stage, track, alt), buildAbrevaderos(stage, track, alt), buildAsentamientos(stage, track, alt), buildHitos(stage, track, alt), buildCharcas(track, alt), buildPlazas(stage, track, alt), buildSaltos(track, alt)]) if (o) scene.add(o); } // N3g/N3h: calles de NY y balizas de huecos

marca('terreno+obstáculos'); // BB8
// Corredor jugador
const def = getRacer(chosen);
const player = new Racer(def); player.rasgo = def.id; /* data/rasgos.js */ if (modo === 'relevos') player.bando = bandoDe(def.id); // W8
const perfil = leerPerfil(); if (!red) { player.mods = modsDePerfil(perfil); player.maestria = nivelMaestria(perfil.spinXp || 0); } player.maestriaStand = red ? 0 : nivelStand((perfil.maestria || {})[def.stand || def.tecnica]); /* con amigos todos corren en igualdad: sin mejoras del establo */ player.usosUtiles = 0; if (semanal?.regla.id === 'dobleSpin') player.mods.spin = (player.mods.spin ?? 1) * 2; // U3
const capa = CABALLOS[perfil.cuadra?.puesto]?.pelaje; // O11: el caballo de la cuadra se ve con su capa
// V4: puertas de los sprints (O18: puerta de bloques, render/escenarioBloque.js)
if (modo !== 'arena') SPRINT_T.forEach(T => { const p = track.pointAt(T), q = track.pointAt(Math.min(1, T + 0.002)), g = puertaSprint(stage.ancho); g.position.set(p.x, 0, p.z); g.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); scene.add(g); });
if (modo !== 'arena' && track.sinCamino) SPRINT_T.forEach(T => scene.add(lineaBanderas('sprint', stage.anchoMapa, 16, 14, alt, T * stage.largo))); // N1g/N1o: línea de sprint de lado a lado: mástiles con banderín (1 InstancedMesh)
let avisoSprint = [false, false];
// U2: retos de habilidad (solo Exploración): meshes sencillos (esferas = aros, postes = banderines)
let retos = modo === 'exploracion' ? crearRetos(stage, track) : [];
const retoMeshes = retos.map(r => r.puntos.map(p => { const m = r.tipo === 'pozos' ? null : r.tipo === 'anillos' ? new THREE.Mesh(new THREE.TorusGeometry(3, 0.35, 8, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })) : new THREE.Mesh(new THREE.BoxGeometry(0.4, 4, 0.4), new THREE.MeshBasicMaterial({ color: 0xffffff })); if (m) { m.position.set(p.x, (r.tipo === 'anillos' ? 3.2 : 2) + alt(p.x, p.z), p.z); scene.add(m); } return m; }));
const retoEl = document.createElement('div'); retoEl.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:6;font:bold 18px sans-serif;color:#ffd800;text-shadow:0 0 6px #000;pointer-events:none'; document.body.appendChild(retoEl);
function frameRetos(dt) {
  let activo = null;
  retos.forEach((r, k) => {
    const antes = r.estado; actualizarReto(r, player, dt);
    if (r.estado === 'activo') activo = r;
    if (antes !== r.estado && (r.estado === 'hecho' || r.estado === 'fallado')) {
      if (r.estado === 'hecho') { const c = cobrarReto(leerPerfil(), r); if (c.premio) guardarPerfil(c.perfil); aviso('¡' + r.medalla.toUpperCase() + '! ' + TIPOS[r.tipo].nombre + (c.premio ? ' +$' + c.premio : ''), 2); } else aviso('Reto fallado: ' + TIPOS[r.tipo].nombre, 1);
    }
    retoMeshes[k].forEach((m, i) => { if (m) m.material.color.setHex(r.estado === 'activo' ? (i === r.i ? 0xffd800 : i < r.i ? 0x808080 : 0xffffff) : r.estado === 'hecho' ? 0x40e060 : r.estado === 'fallado' ? 0x804040 : 0xffffff); });
  });
  retoEl.textContent = activo ? 'RETO: ' + TIPOS[activo.tipo].nombre + ' ' + activo.i + '/' + activo.puntos.length + ' · ' + Math.max(0, activo.limite - activo.t).toFixed(1) + ' s' : '';
}
const traje = varianteDe(def.id, perfil.vestuario?.puesto?.[def.id]); // U1: traje elegido
const rider = buildRacer({ ...def, ...(def.caballo && PELAJES[capa] ? { caballo: conPelaje(def.caballo, capa) } : {}), ...(traje ? { variante: traje } : {}) }, { detalle: 'alto' }); scene.add(rider);
let phase = 0;
// Rivales
const arenaRival = modo === 'arena' ? (() => { const l = RACERS.filter(r => r.id !== def.id && r.id !== 'ringo' && r.id !== 'blackmore'); return l[Math.floor(Math.random() * l.length)].id; })() : null; // W7: un rival al azar
const tutorialActivo = !red && debeHaberTutorial(leerPerfil(), modo); let tutEst = tutorialActivo ? estadoTutorial() : null; // CC5: tutorial jugable (perfil nuevo, primera carrera)
const adaptativo = modo === 'campeonato' && !red ? ajusteAdaptativo(camp.historial) : 1; // CC9: ±8 % máx. según las últimas etapas
const idsRapida = retoInfo ? retoInfo.rivales : modo === 'rapida' ? elegirRivales(RACERS.filter(r => r.id !== def.id).map(r => r.id), RIVALES_RAPIDA, semillaRapida) : []; // CC1
const rivals = RACERS.filter(r => r.id !== def.id && (red ? red.orden.includes(r.id) : modo === 'campeonato' || idsRapida.includes(r.id) || r.id === arenaRival || modo === 'eliminatoria' || modo === 'etapa' || (modo === 'relevos' && r.id !== 'ringo' && r.id !== 'blackmore') || (desafio && desafio.rivales.includes(r.id)) || (semanal && semanal.rivales.includes(r.id)))).map(d => { const r = new Racer(d); if (modo === 'relevos') r.bando = bandoDe(d.id); initAi(r, { dificultad: semanal?.regla.id === 'rivalesFuria' ? 'dificil' : camp.dificultad, etapa: camp.etapaActual, progresivo: modo === 'campeonato' || modo === 'etapa' }); if (adaptativo !== 1) r.ai.dif *= adaptativo; /* CC9 */ if (tutorialActivo) r.ai.dif *= 0.7; /* CC5: los rivales arrancan al 70 % durante el tutorial */ const tr = red && varianteDe(d.id, red.trajes[d.id]), ap = red?.apodos[d.id], m = buildRacer(tr ? { ...d, variante: tr } : d); m.userData.ph = Math.random() * 6; scene.add(m); const bub = bocadillo(); m.add(bub); m.add(nameTag(ap || nombreCorto(d), ap ? '#ffc93c' : d.id === nemId ? '#ff4040' : '#fff', d.id === nemId)); if (d.id === nemId) r.ai.dif *= 1.05; const imp = impostor(d); scene.add(imp); return { r, m, imp, bub, delante: null, cd: 0 }; });
// F2: avisos grandes y temblor de cámara
let arena = null, arenaFx = null, arenaPausa = 0, zonasG = null;
// Z5: objetivo de etapa del campeonato (una línea bajo la posición, tachada al cumplirlo)
const objEl = document.createElement('div'); objEl.id = 'h-obj'; objEl.style.cssText = 'position:fixed;top:54px;left:50%;transform:translateX(-50%);z-index:2;max-width:60vw;text-align:center;font:800 15px Barlow,sans-serif;color:#ffe9b0;pointer-events:none;display:none;background:#1d1526b0;border:1px solid #fff3;border-radius:10px;padding:2px 10px'; document.body.appendChild(objEl);
const objetivoEtapa = modo === 'campeonato' && !red ? objetivoDe(camp.semilla, camp.etapaActual) : null;
let objHecho = false, finalAvisado = false;
function pintaObjetivo() {
  if (modo === 'campeonato' && camp.etapaActual === ULTIMA_ETAPA_CAMPEONATO && !finalAvisado && race.state === 'carrera' && race.time > 1.6) { finalAvisado = true; aviso('¡GRAN FINAL! PUNTOS ×1,5', 3); } // AA4
  if (!objetivoEtapa) return; if (race.state === 'resultados') { objEl.style.display = 'none'; return; } objEl.style.display = 'block'; /* CC3: píldora fija toda la carrera */
  if (innerWidth >= 600) Object.assign(objEl.style, { left: '50%', right: 'auto', top: '80px', transform: 'translateX(-50%)', maxWidth: '60vw', textAlign: 'center', fontSize: '14px' }); // QA-177: al girar a horizontal se restaura
  else Object.assign(objEl.style, { left: '50%', right: 'auto', top: '74px', transform: 'translateX(-50%)', maxWidth: '44vw', textAlign: 'center', fontSize: '12px' }); // en vertical, en la columna central: no pisa ni el tiempo ni las herraduras
  const nem = nemId ? race.racers.find(x => x.def.id === nemId) : null, ok = cumple(objetivoEtapa, { sprintPts: player.sprintPts, sprintsOro: player.sprintsOro, stamina: player.stamina, partes: player.partes, aciertos: player.aciertos, zonaGolpes: player.zonaGolpes, delanteNemesis: !!nem && player.t > nem.t, finished: true }) && objetivoEtapa.id !== 'resistencia' && objetivoEtapa.id !== 'nemesis' && objetivoEtapa.id !== 'zonas';
  if (ok && !objHecho) { objHecho = true; aviso('¡OBJETIVO CUMPLIDO!', 2); }
  objEl.style.borderColor = objHecho ? '#6f6' : '#fff6';
  objEl.innerHTML = (objHecho ? '<s style="opacity:.6">' : '') + '🎯 ' + textoPildora(objetivoEtapa, { sprintPts: player.sprintPts, sprintsOro: player.sprintsOro, partes: player.partes, aciertos: player.aciertos }) + (objHecho ? '</s> ✔' : '');
}
const arenaEl = document.createElement('div'); arenaEl.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);width:min(620px,' + (innerHeight > innerWidth ? 92 : 48) + 'vw);z-index:2;pointer-events:none;font:700 14px sans-serif;color:#fff;text-shadow:0 0 4px #000;display:none'; document.body.appendChild(arenaEl);
function arenaColocar() { race?.stands?.limpiarFinal(); const [a, b] = salidasArena(); [[player, a], [rivals[0].r, b]].forEach(([r, s]) => { r.x = s.x; r.z = s.z; r.heading = s.heading; r.speed = 0; }); }
function arenaHud() {
  if (!arena) return; arenaEl.style.display = 'block';
  const barra = (v, izq, nom, col) => { const p = Math.max(0, Math.round(v / ARENA.vida * 100)); return `<div style="flex:1;min-width:0;text-align:${izq ? 'left' : 'right'}"><b style="display:block;font:italic 800 clamp(14px,2vw,22px)/1.1 Barlow,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${nom}</b><div style="height:20px;margin-top:3px;border-radius:10px;background:#1d1526d0;box-shadow:0 0 0 3px #1d1526,0 4px 10px #0007;overflow:hidden;display:flex;justify-content:${izq ? 'flex-end' : 'flex-start'}"><i style="display:block;height:100%;width:${p}%;border-radius:9px;transition:width .25s;background:linear-gradient(#fff6,#fff0 55%),${p < 30 ? '#ff4a3a' : col}"></i></div></div>`; }, rv0 = rivals[0].r, gan = r => '●'.repeat(arena.victorias.get(r)) || '·';
  const html = '<div style="display:flex;gap:14px;align-items:flex-end">' + barra(arena.vida.get(player), true, nombreCorto(player.def), '#5fd35a') + '<b style="font:400 clamp(30px,5vw,48px)/1 Rye,serif;min-width:64px;text-align:center;color:#ffc93c;text-shadow:0 3px 0 #1d1526">' + Math.ceil(arena.t) + '</b>' + barra(arena.vida.get(rv0), false, nombreCorto(rv0.def), '#ff9a2a') + '</div><div style="display:flex;justify-content:space-between;margin-top:5px;font:800 15px Barlow,sans-serif"><span style="color:#ffc93c">' + gan(player) + '</span><span>Asalto ' + arena.asalto + ' · racha ' + (+store.get('sbrArenaRacha') || 0) + '</span><span style="color:#ffc93c">' + gan(rv0) + '</span></div>'; if (arenaEl._h !== html) { arenaEl._h = html; arenaEl.innerHTML = html; }
}
function arenaFrame(dt) {
  if (!arena || race.state !== 'carrera') return;
  limitarArena(player, undefined, dt); limitarArena(rivals[0].r, undefined, dt); arenaHud(); for (const r of [player, rivals[0].r]) { r.st.cd = Math.max(0, r.st.cd - dt * 0.6); for (const i of [1, 2]) r.st.cds[i] = Math.max(0, r.st.cds[i] - dt * 0.6); } /* duelo ágil: todo recarga antes */ if (arenaPausa <= 0) for (const c of race.cosasArena.update(dt, race, arena)) { vfx.rafaga(c.x, 1.6, c.z, 26, 14, { forma: 'estrella', tam: 1, vida: 0.7, g: 9 }, { arriba: 0.7, colores: [0xffd24a, 0xfff6c8] }); if (c.r === player) { sfx.herradura?.(6); aviso('+Rotación', 1); } }
  if (arenaPausa > 0) { if ((arenaPausa -= dt) <= 0 && arena.siguienteAsalto()) { arenaColocar(); race.cosasArena.reiniciar(); aviso('¡ASALTO ' + arena.asalto + '!', 3); } return; }
  const res = arena.update(dt); if (!res) return;
  const rv = rivals[0].r;
  if (res.partidaTerminada) {
    const gano = res.ganador === player, racha = rachaArena(+store.get('sbrArenaRacha') || 0, gano); store.set('sbrArenaRacha', String(racha)); store.set('sbrArenaMejor', String(Math.max(+store.get('sbrArenaMejor') || 0, racha)));
    player.arenaGano = gano; player.arenaPremio = arena.premio(); player.arenaRacha = racha; player.arenaMejor = +store.get('sbrArenaMejor') || 0;
    player.finished = true; player.time = race.time + (gano ? 0 : 1); rv.finished = true; rv.time = race.time + (gano ? 1 : 0); arenaEl.style.display = 'none';
    aviso(gano ? '¡VICTORIA!' : 'DERROTA', 3);
  } else { arenaPausa = 2.5; aviso(res.ganadorAsalto === player ? '¡ASALTO PARA TI!' : res.ganadorAsalto ? 'Asalto para el rival' : 'Empate', 3); }
}
const avisoEl = document.createElement('div'); document.body.appendChild(avisoEl);
avisoEl.style.cssText = 'position:fixed;top:22%;left:0;right:0;text-align:center;font:italic 800 44px Barlow,sans-serif;color:#ffe9b0;text-shadow:0 3px 0 #000c,0 0 14px #000a;z-index:2;pointer-events:none;opacity:0;transition:opacity .25s';
const now2 = () => performance.now() / 1000; let recordT = 0, lastAviso = 0, shake = 0, tropPrev = 0;
const vivosEl = document.createElement('div'); vivosEl.style.cssText = 'position:fixed;top:44px;left:50%;transform:translateX(-50%);z-index:6;font:800 18px Barlow,sans-serif;color:#fff;text-shadow:0 0 6px #000;display:none;pointer-events:none'; document.body.appendChild(vivosEl);
const cruceEl = document.createElement('div'); cruceEl.id = 'h-cruce'; cruceEl.style.cssText = 'position:fixed;top:' + (modo === 'eliminatoria' ? 74 : 44) + 'px;left:50%;transform:translateX(-50%);padding:2px 14px;border-radius:10px;background:#1d1526b0;text-align:center;font:800 20px Barlow,sans-serif;color:#ffe9b0;z-index:2;pointer-events:none;opacity:0;transition:opacity .25s'; document.body.appendChild(cruceEl); let cruceT = 0, cruceBanda = null, chicoT = 0, chicoTxt = ''; const chico = t => { if (cruceT <= 0) { chicoTxt = t; chicoT = 1.1; } }; // CC2/CC8: carril pequeño (24 px)
const etqEventos = []; // DD5
const cola = colaLetreros(); // X1: los avisos pasan por una cola (sin pisarse) y se achican si hay un letrero principal (grito del Stand, cuenta atrás)
function aviso(txt, prio = 1) { cola.pedir(txt, { prio, dur: 1.1, capa: 'secundario' }); }
function pintaAvisos(dt) {
  const cuenta = !!hud.cnt.textContent, t = cola.paso(cuenta ? 0 : dt).secundario, grande = !!(hud.shout.textContent || cuenta); // BB1: mientras se ve la cuenta atrás / «¡YA!» la cola secundaria espera (no se pierde)
  if (t) avisoEl.textContent = t;
  consejoEl.style.visibility = (innerHeight > innerWidth && grande) || (innerHeight <= innerWidth && (cine.ocupado || msg.textContent)) ? 'hidden' : 'visible'; // BB1: en vertical el consejo se oculta con un aviso grande
  avisoEl.style.opacity = t && !cuenta && race?.state !== 'resultados' ? 1 : 0; // R3: sin avisos sobre los resultados
  const bajo = innerHeight < 500, b0 = document.body.classList.contains('jefe') ? (innerHeight > innerWidth ? 'max(31%, 236px)' : bajo ? 'max(31%, 126px)' : 'max(31%, 186px)') : innerHeight > innerWidth ? 'max(27%, 200px)' : '22%'; avisoEl.style.top = grande ? (bajo ? `calc(${b0} + 12vh)` : `calc(${b0} + min(96px, 14vh))`) : b0; avisoEl.style.fontSize = grande ? (bajo ? '20px' : '26px') : (bajo ? '28px' : '40px'); // X13: offsets relativos al alto; R9: en vertical, por debajo del objetivo (no se pisan)
}
// F7: bocadillos de rivalidad al adelantar / ser adelantado (frases cortas, canvas redibujado solo al activarse)
const FRASES = { diego: ['¡Quítate de mi camino!', '¡Yo soy el mejor!'], gyro: ['¡Nyo ho ho!', '¡GO! GO!'], johnny: ['No me rendiré...', '¡Voy a ganar!'], valentine: ['Por mi nación.', 'Nada personal.'], default: ['¡Te alcanzaré!', '¡Adiós!', '¡Cuidado!'] };
function bocadillo() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, fog: false })); s.scale.set(6.4, 1.6, 1); s.position.y = 6.5; s.renderOrder = 11; s.visible = false; s.userData = { c, tex, t: 0 }; return s;
}
// P12: frases de Stand al activar (definitivo o movimiento 1), máx. 1 cada 8 s por corredor y solo a < 40 u de la cámara
const FRASES_NEM = ['¡Esta vez no te escapas!', 'Te estaba esperando…', '¡Tú otra vez!', 'Voy a ganarte, Joestar.']; // T4/V8: frases del némesis
const FRASES_STAND = { johnny: ['¡Tusk!', '¡Rotación dorada!'], gyro: ['¡Nyo-ho-ho!', '¡Bola de acero!'], diego: ['¡Scary Monsters!', '¡Gaaah!'], valentine: ['Dojyaaan', '¡D4C!'], default: ['¡Ahora!', '¡Toma esto!'] };
function fraseStand(r, slot) {
  const rv = rivals.find(x => x.r === r); if (!rv || (slot !== 0 && slot !== 3) || (rv.cdFrase || 0) > race.time || Math.hypot(r.x - camera.position.x, r.z - camera.position.z) > 40) return;
  rv.cdFrase = race.time + 8; const f = FRASES_STAND[r.def.id] || FRASES_STAND.default; if (charla.pedir(r.def.id, 2, race.time)) decir(rv, null, f);
}
function decir(rv, id, frases) {
  const b = rv.bub, f = frases || FRASES[id] || FRASES.default, u = b.userData, g = u.c.getContext('2d'), t = f[Math.floor(Math.random() * f.length)]; g.clearRect(0, 0, 512, 128); // globo con pico, a la medida del texto
  g.font = 'italic 800 42px Barlow,sans-serif'; const w = Math.min(490, g.measureText(t).width + 56), x = 256 - w / 2; g.beginPath(); if (g.roundRect) g.roundRect(x, 10, w, 76, 24); else g.rect(x, 10, w, 76); g.moveTo(236, 84); g.lineTo(262, 118); g.lineTo(280, 84);
  g.lineJoin = 'round'; g.strokeStyle = '#1d1526'; g.lineWidth = 12; g.stroke(); g.fillStyle = '#fff6e2'; g.fill(); g.fillStyle = '#1d1526'; g.textAlign = 'center'; g.fillText(t, 256, 63, 450);
  u.tex.needsUpdate = true; u.t = 2; b.visible = true;
}
function nameTag(txt, col = '#fff', nem = false) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); c.width = 384; c.height = 72; tex.colorSpace = THREE.SRGBColorSpace; if (nem) txt = '☠ ' + txt;
  const pinta = () => { g.clearRect(0, 0, 384, 72); g.font = 'italic 800 44px Barlow,sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#1d1526'; g.lineWidth = 9; g.strokeText(txt, 192, 50); g.fillStyle = col; g.fillText(txt, 192, 50); tex.needsUpdate = true; }; pinta(); document.fonts?.load?.('italic 800 44px Barlow').then(pinta).catch(() => {});
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, fog: false }));
  s.scale.set(5, 0.94, 1); s.position.y = 5; s.renderOrder = 10; s.userData.nem = nem; return s;
}

const keys = {};
let standPulse = false, resetPulse = false, movPulse = 0, golpePulse = false, dashPulse = null;
const apuntable = () => ['projectile', 'pull', 'swap'].includes(player.st?.def?.efecto?.tipo) && race?.state === 'carrera';
let tApunta = 0;
const cc = e => canonTecla(e.code, opts.teclas) ?? ''; // T9: tecla canónica según el remapeo
addEventListener('keydown', e => { if (race?.state === 'carrera' && !paused && !e.repeat) { if (modo === 'arena' && cc(e) === 'KeyV') golpePulse = true; if (modo === 'arena' && cc(e) === 'KeyX') dashPulse = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); } if (['KeyQ', 'KeyF'].includes(cc(e)) && !e.repeat && race?.state === 'carrera') movPulse = cc(e) === 'KeyQ' ? qDe(player.st?.def) : 3; /* JS1: Q = habilidad elegida, F = definitiva */ if (race?.state === 'cuenta' && !e.repeat && ['KeyW', 'ArrowUp', 'ShiftLeft', 'ShiftRight'].includes(cc(e))) player.salida = race.count; /* salida perfecta: acelerar justo antes del «¡YA!» */ if (cc(e) === 'KeyE' && !e.repeat) standPulse = true; /* JS3: E dispara al instante, apuntado automático */ if (cc(e) === 'KeyR' && !e.repeat) resetPulse = true; if (cc(e) === 'Space' && !e.repeat && race && race.state !== 'resultados' && document.activeElement?.tagName !== 'BUTTON') { saltoPulse = true; e.preventDefault(); } keys[cc(e)] = true; });
// C6: aviso de proyectil entrante (borde de pantalla en el lado de procedencia + sonido corto)
const alertaEl = document.createElement('div'); document.body.appendChild(alertaEl);
alertaEl.style.cssText = 'position:fixed;top:0;bottom:0;width:18%;pointer-events:none;z-index:1;opacity:0;transition:opacity .15s';
let alertaCd = 0;
function avisoProyectil(dt) {
  alertaCd -= dt; let mejor = null, md = 40;
  for (const p of race.stands.proyectiles) { if (p.owner === player) continue; const dx = player.x - p.x, dz = player.z - p.z, d = Math.hypot(dx, dz); if (d < md && dx * p.vx + dz * p.vz > 0) { md = d; mejor = p; } }
  if (!mejor) { alertaEl.style.opacity = 0; return; }
  // lado: producto cruzado entre la dirección de cámara (hacia delante del jinete + camYaw) y el vector al proyectil
  const ang = Math.atan2(mejor.x - player.x, mejor.z - player.z) - (player.heading + camYaw);
  const izq = Math.sin(ang) > 0; // sin(rel) > 0 = izquierda de la cámara (derecha = (-cos h, sin h))
  alertaEl.style.left = izq ? '0' : 'auto'; alertaEl.style.right = izq ? 'auto' : '0';
  alertaEl.style.background = 'linear-gradient(' + (izq ? '90deg' : '270deg') + ',rgba(255,40,40,.55),rgba(255,40,40,0))'; alertaEl.style.opacity = opts.reducirDestellos ? 0.5 : 1;
  if (alertaCd <= 0) { sfx.evento('alerta'); alertaCd = 0.8; }
}
addEventListener('keyup', e => { keys[cc(e)] = false; keys[e.code] = false; }); // QA-32: libera también la tecla física
setupTouch(keys, () => { standPulse = true; }, () => { saltoPulse = true; keys.Space = true; }, n => { movPulse = n === 1 ? qDe(player.st?.def) : n === 3 ? 3 : 0; }, () => { golpePulse = true; }, () => { dashPulse = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); }, () => { keys.Space = false; });
mostrarTactilArena(modo === 'arena'); // JS4: 👊 🛡 ⇆ solo en la Arena
const clearKeys = () => { for (const k in keys) keys[k] = false; if (opts.autoGalope !== false && ('ontouchstart' in window || navigator.maxTouchPoints > 0)) keys.KeyW = true; }; // QA-164: el galope automático sobrevive a blur/visibilitychange
addEventListener('blur', clearKeys);
document.addEventListener('visibilitychange', clearKeys);
let saltoPulse = false, fbNoListo = -9, fbSprint = false, fbSprintT = -9;
const input = { acel: 0, giro: 0, sprint: false, stand: false };

const sfx = new Sfx(); const ambiente = new Ambiente(sfx, stage, lluvia); let show = null, derrapando = false; const hf = new HudFlujo(); // BB7: ambiente sonoro por bioma
const dust = new Dust(scene, stage.suelo), dustCampo = new Dust(scene, new THREE.Color(stage.suelo).multiplyScalar(0.85).getHex(), 60), splash = new Dust(scene, 0xcfe8ff, 60, 2.4); // P1: polvo por terreno y salpicaduras
const chispas = new Dust(scene, 0xffd060, 48, 2.2); // X4: chispas del golpe cuerpo a cuerpo
const polvo = (r) => { if ((opts.reducirDestellos || esBaja()) && Math.random() < 0.5) return; const t = r.terreno?.tipo; if (t === 'agua') { if (r.speed > 4) { splash.emit(r.x, r.z, r.heading, 0.2 + r.suelo, 0.8); splash.emit(r.x, r.z, r.heading, 0.2 + r.suelo, -0.8); } } else (t === 'campo' ? dustCampo : dust).emit(r.x, r.z, r.heading, 0.3 + r.suelo); };
// W5b: altura visual de la cuña bajo un corredor en suelo (el jinete sube por la rampa en vez de atravesarla)
// X4b: retroceso visual (solo dibujo) del que recibe un golpe melee: 1,5 u en 0,2 s alejándose del atacante y giro de ~15°
function voltereta(r, dt) { const q = r.volt; if (!q) return null; q.t += dt; const k = q.t / q.d; if (k >= 1 || r.fx?.fantasma) { r.volt = null; return null; } const e = 1 - Math.pow(1 - k, 2); return { giro: e * Math.PI * 2 * q.g, sube: Math.sin(k * Math.PI) * 1.5, lado: Math.sin(k * Math.PI) * 0.35 * q.g }; } // el que recibe un poder da una vuelta de campana (solo dibujo)
function retroceso(r, dt) { const q = r.retro; if (!q || q.t <= 0) return null; q.t -= dt; const k = Math.sin(Math.PI * Math.min(1, Math.max(0, 1 - q.t / 0.2))); return { dx: q.dx * 1.5 * k, dz: q.dz * 1.5 * k, giro: 0.26 * k * q.lado }; }
const yRampa = r => { if (r.y > 0 || !race?.rampas?.length) return 0; for (const q of race.rampas) { const k = enRampa(q, r.x, r.z); if (k >= 0) return k * RAMPA.alto; } return 0; };
const MAT_RAMPA = new THREE.MeshLambertMaterial({ vertexColors: true }); let rampaMeshes = []; // W5
const hudJefe = new HudJefe(); let partesMesh = [], jefeMesh = null; const cloneMeshes = [];
// H11: fantasma del mejor tiempo (contrarreloj): muestreo a 5 Hz en localStorage `sbrFantasma` { [etapa]: { t, p: [[x, z, heading]...] } }
const leerFantasmas = () => { try { const f = JSON.parse(localStorage.getItem('sbrFantasma')) || {}; if (!f._v) { if (f[5]) { f[7] = f[5]; delete f[5]; } f._v = 2; } return f; } catch { return {}; } }; // S4: la etapa 5 antigua pasa a ser la 7
let fantRec = [], fantAcc = 0, fantMejor = null, fantMesh = null;
const claveFantasma = () => modo === 'contrarreloj' ? camp.etapaActual + 1 : retoInfo ? 'reto' + retoInfo.semilla : null; // DD2: fantasma también en el Reto del día (clave = semilla del día)
function prepararFantasma() {
  if (fantMesh) { scene.remove(fantMesh); fantMesh.traverse(o => { if (!o.geometry?.userData.compartida) o.geometry?.dispose(); o.material?.dispose(); }); fantMesh = null; }
  fantRec = [[+player.x.toFixed(1), +player.z.toFixed(1), +player.heading.toFixed(2)]]; fantAcc = 0; fantMejor = claveFantasma() !== null ? leerFantasmas()[claveFantasma()] || null : null;
  if (fantMejor) { fantMesh = impostor(RACERS.find(x => x.id === fantMejor.id) || def); // W9: el fantasma usa el modelo del corredor que hizo el récord
    fantMesh.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.4; } }); fantMesh.position.set(fantMejor.p[0][0], 0, fantMejor.p[0][1]); fantMesh.rotation.y = fantMejor.p[0][2]; scene.add(fantMesh); }
}
function actualizarFantasma(dt) {
  if (claveFantasma() === null || race.state !== 'carrera') return;
  fantAcc += dt; if (fantAcc >= 0.2) { fantAcc -= 0.2; fantRec.push([+player.x.toFixed(1), +player.z.toFixed(1), +player.heading.toFixed(2)]); }
  if (fantMesh && fantMejor) { const m = muestraFantasma(fantMejor.p, race.time); if (m) { fantMesh.position.set(m.x, 0, m.z); fantMesh.rotation.y = m.rumbo; } }
}
function guardarFantasma() {
  if (claveFantasma() === null || !player.finished) return; const todos = leerFantasmas(), e = claveFantasma();
  if (!todos[e] || player.time < todos[e].t) { todos[e] = { t: player.time, p: fantRec, id: def.id }; const retos = Object.keys(todos).filter(k => String(k).startsWith('reto')); for (const k of retos.slice(0, Math.max(0, retos.length - 10))) delete todos[k]; /* DD2: solo las 10 últimas claves de reto */ try { localStorage.setItem('sbrFantasma', JSON.stringify(todos)); } catch {} }
}
function crearJefeMesh(j) { const g = jefeMontado(j.id); scene.add(g); return g; } // O17: jefes de bloques (render/jefesBloque.js)
const escudo = new THREE.Mesh(new THREE.CircleGeometry(1.8, 20), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); escudo.visible = false; scene.add(escudo); // H7: bloqueo
// H9: textos flotantes proyectados sobre el objetivo (pool de 6 divs)
let flotados = []; const flotEls = []; let ultHit = 0, flotI = 0, hitStop = 0, fovPunch = 0, fovVuelo = 0, vueloPrev = null, caePrev = 0; const vFlot = new THREE.Vector3();
function flotar(txt, r, color) {
  if (Math.hypot(r.x - player.x, r.z - player.z) > 90 || player.finished && r === player && tFin > 0.2) return; const ah = performance.now(), ya = flotados.filter(q => ah - q.t < 700); if (ya.some(q => q.txt === txt && ah - q.t < 500)) return; const piso = ya.filter(q => q.r === r).length % 3; ya.push({ t: ah, txt, r }); flotados = ya; // ni repetidos ni montados uno encima de otro
  let el = flotEls[flotI++ % 6]; if (!el) { el = document.createElement('div'); el.style.cssText = 'position:fixed;z-index:3;pointer-events:none;font:italic 800 34px Barlow,sans-serif;text-shadow:0 3px 0 #1d1526,2px 0 0 #1d1526,-2px 0 0 #1d1526,0 -2px 0 #1d1526,0 0 12px #000a;transform:translate(-50%,-50%)'; document.body.appendChild(el); flotEls[(flotI - 1) % 6] = el; }
  vFlot.set(r.x, (r.y || 0) + 4.5, r.z).project(camera); if (vFlot.z > 1) return;
  el.textContent = txt; el.style.color = color; el.style.left = (vFlot.x * 0.5 + 0.5) * innerWidth + 'px'; el.style.top = Math.max(70, (-vFlot.y * 0.5 + 0.5) * innerHeight - piso * 40) + 'px'; el.style.fontSize = innerWidth < 600 ? '25px' : '34px'; el.style.maxWidth = '60vw'; el.style.textAlign = 'center';
  el.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(1.6)' }, { opacity: 1, transform: 'translate(-50%,-90%) scale(1)', offset: 0.3 }, { opacity: 0, transform: 'translate(-50%,-220%) scale(1)' }], { duration: 800, fill: 'forwards' });
}
let dustAcc = 0;
const viento = new Dust(scene, 0xffffff, 30, 1.2, { raya: true }); const lluviaFx = lluvia ? new Lluvia(scene, matchMedia('(pointer: coarse)').matches ? 420 : 900) : null; // V6 // F3: líneas de rebufo
// Pausa y opciones
let paused = false, pausaEl = null;
// Acabado de imagen: 2 = completo (PC), 1 = brillo y color (móvil), 0 = nada. En automático baja un escalón si va a menos de 45 FPS, antes de tocar resolución o sombras.
let topeAcabado = (() => { try { const v = sessionStorage.getItem('sbrAcabado'); return v === null ? 2 : +v; } catch { return 2; } })(), calPost = { bajo: 0, hecho: false };
const nivelAcabado = () => (opts.cine === false || esBaja() || mediaAuto ? 0 : Math.min(esTactil ? 1 : 2, opts.calidad === 'alta' ? 2 : topeAcabado));
const aplicarOpciones = () => {
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) keys.KeyW = opts.autoGalope !== false; // QA-165: el galope automático se aplica al momento
  escalarDecor(decorG, esBaja()); ventanas?.update(ventanas.x, ventanas.z, true); show?.calidad(esBaja(), esTactil, mediaAuto);
  const niv = nivelAcabado(); post?.calidad(niv); renderer.setPixelRatio(esBaja() ? 1 : Math.min(devicePixelRatio || 1, 2, niv ? Math.max(1, Math.sqrt(3.4e6 / (innerWidth * innerHeight))) : 2)); // con el acabado puesto no pasa de ~3,4 Mpx
  renderer.setSize(innerWidth, innerHeight); if (!(stage.id === 2 && player && player.t > 0.12 && player.t < 0.3) && semanal?.regla.id !== 'nocturna') { scene.fog.near = esBaja() ? NIEBLA[2] : NIEBLA[0]; scene.fog.far = esBaja() ? NIEBLA[3] : NIEBLA[1]; } // en plena tormenta lo gestiona frame
  document.body.classList.toggle('hud-grande', opts.hudGrande); document.body.classList.toggle('daltonico', !!opts.daltonico); aplicarPaletaRoles(ROLES, !!opts.daltonico); document.body.style.setProperty('--hud-escala', (opts.hudEscala ?? 1) * (opts.hudGrande ? 1.3 : 1)); sfx.aplicar();
};
function pausar(v) {
  if (red) { if (!v) { pausaEl?.remove(); pausaEl = null; return; } if (pausaEl || !race || race.state === 'resultados' || mapa?.vivo) return; clearKeys(); v = 'menu'; } // con amigos la carrera no se para: solo se abre el menú
  else
  if (v === paused || !race || race.state === 'resultados' || mapa?.vivo) return; // QA-36: con el mapa abierto no se alterna la pausa
  if (!red) { paused = v; sfx.suspender(v); } if (v) { consejoT = 0; consejoEl.style.opacity = 0; }
  if (!v) { pausaEl?.remove(); pausaEl = null; return; }
  pausaEl = document.createElement('div'); pausaEl.id = 'pausa';
  { const po = race.position(player), n = race.racers.filter(r => !r.eliminado).length, t = race.time || 0; pausaEl.innerHTML = `<h1>${red ? 'Menú' : 'Pausa'}</h1><p>${stage.nombre.replace(/^Etapa \d+: /, '')}${n > 1 && race.state === 'carrera' ? ` · <b>${po}.º</b> de ${n}` : ''} · ${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}</p>` + [['0', 'Continuar', ICONOS.seguir], ['1', 'Reiniciar', ICONOS.repetir], ['2', 'Opciones', ICONOS.opciones], ['4', 'Cómo se juega', ICONOS.controles], ['3', red ? 'Salir de la partida' : 'Salir al menú', ICONOS.salir]].filter(b => !(red && b[0] === '1')).map(([i, n, ic]) => `<button data-i="${i}" class="${i === '0' ? 'pri' : ''}">${ic}${n}</button>`).join(''); }
  pausaEl.addEventListener('click', e => {
    const i = e.target.closest?.('button[data-i]')?.dataset.i; if (i === undefined) return;
    if (i === '0') pausar(false);
    else if (i === '1') { pausar(false); start(); }
    else if (i === '2') openOptions(pausaEl, aplicarOpciones);
    else if (i === '4') openControles(pausaEl, modo === 'arena' ? 'arena' : 'carrera');
    else if (red) red.salir(); else { store.remove('sbrPlayer'); location.reload(); }
  });
  document.body.appendChild(pausaEl); pausaEl.querySelector('button').focus();
}
addEventListener('keydown', e => { const modal = document.querySelector('[data-modal]'); if (modal && e.code === 'Escape') { modal.remove(); return; } const opcEl = document.querySelector('#opciones'); if (opcEl && e.code === 'Escape') { opcEl.querySelector('#o-ok')?.click(); return; } /* QA-33: Esc cierra Opciones sin reanudar */ if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) pausar(red ? !pausaEl : !paused); if (e.code === 'KeyM' && !e.repeat) { setOpcion('silencio', !opts.silencio); sfx.aplicar(); } });
// S10: mapa a pantalla completa (Tab). Fuera de campaña pausa la carrera; en campaña solo se superpone.
let mapa = null;
const cerrarMapa = () => { mapa?.cerrar(); };
addEventListener('keydown', e => {
  if (mapa?.vivo && (e.code === 'Escape' || e.code === 'Tab')) { e.preventDefault(); e.stopImmediatePropagation(); cerrarMapa(); return; }
  if (e.code !== 'Tab' || e.repeat || paused || !race || race.state !== 'carrera') return;
  e.preventDefault();
  const pausa = modo !== 'campeonato' && !red; if (pausa) { paused = true; sfx.suspender(true); }
  mapa = abrirMapa({ track, stage, race: () => race, player: () => player }, () => { mapa = null; if (pausa) { paused = false; sfx.suspender(false); } });
}, true);
addEventListener('blur', () => { cerrarMapa(); if (!red) pausar(true); }); // QA-37
document.addEventListener('visibilitychange', () => { if (document.hidden) { cerrarMapa(); if (!red) pausar(true); } });
const pb = Object.assign(document.createElement('div'), { textContent: 'II' });
pb.style.cssText = 'position:fixed;top:178px;right:12px;z-index:6;width:40px;height:40px;border-radius:50%;border:2px solid #fff;color:#fff;background:#0007;font:bold 16px sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;user-select:none';
pb.id = 'b-pausa'; pb.title = 'Pausa (P)'; pb.dataset.touch = '1'; pb.onclick = () => pausar(true); document.body.appendChild(pb); // Z7: se oculta en resultados (body.fin-carrera [data-touch]). (Esta línea estaba dentro del comentario: el botón de pausa no salía nunca)
const stHud = document.createElement('style'); stHud.textContent = '#hud{zoom:var(--hud-escala,1)}body.daltonico #h-mira{border-color:#ff0 !important;box-shadow:0 0 0 2px #000}body.daltonico #h-mira.on{border-color:#fff !important;box-shadow:0 0 0 3px #000,0 0 0 5px #ff0}'; document.head.appendChild(stHud);
aplicarPaletaRoles(ROLES, !!opts.daltonico); // DD9
window.__tris = () => { const o = {}; scene.traverseVisible(m => { if (!m.isMesh || !m.geometry) return; const g = m.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1), k = (m.name || m.parent?.name || m.geometry.type) + (m.isInstancedMesh ? '×' + m.count : ''); o[k] = (o[k] || 0) + Math.round(n); }); return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 14); };
const DEBUG = location.search.includes('debug'), DEBUG_SIN_TOPE = location.search.includes('sintope');
const dbg = document.createElement('div'); dbg.style.cssText = 'position:fixed;bottom:4px;left:50%;transform:translateX(-50%);color:#0f0;font:12px monospace;z-index:9;background:#0008;padding:2px 6px';
if (DEBUG) { document.body.appendChild(dbg); renderer.info.autoReset = false; }
let fpsN = 0, fpsT = 0, sprintK = 0, bajaAuto = (() => { try { return sessionStorage.getItem('sbrBajaAuto') === '1'; } catch { return false; } })(), mediaAuto = false, fpsMed = 60, calEst = { bajo: 0, hecho: false }, resEst = estadoResolucion(), esTactil = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const esBaja = () => opts.calidad === 'baja' || (opts.calidad === 'auto' && bajaAuto); // P8: 'auto' baja sola si los FPS caen
const rec = new Recovery();
const msg = Object.assign(document.createElement('div'), {});
msg.style.cssText = 'position:fixed;top:24%;left:0;right:0;text-align:center;font:italic 800 36px Barlow,sans-serif;color:#ff9a8a;text-shadow:0 3px 0 #000b;z-index:2;pointer-events:none';
document.body.appendChild(msg);
let post = null, gradas = null, celeb = null, lastCnt = 4, lastStam = 1, metaHecho = false, yaHecho = false;
let racha = rachaInicial(); // W3
let rectaFinal = false, abrevAvisado = 0, race, hud, fx, hz, duelo = estadoDuelo(), grab = null, replay = null; // V1: grabación y repetición
const flash = Object.assign(document.createElement('div'), {});
flash.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:#b08a50;opacity:0;mix-blend-mode:multiply;z-index:0';
document.body.appendChild(flash);
// P10: consejos contextuales (solo Campeonato/Exploración en la etapa 1; cada uno una vez, guardados en localStorage)
const consejoEl = document.createElement('div'); consejoEl.style.cssText = 'position:fixed;' + (innerHeight > innerWidth ? 'top:56%;' : innerHeight < 500 ? 'top:74px;' : 'top:128px;') + 'left:50%;transform:translateX(-50%);width:max-content;box-sizing:border-box;max-width:min(92vw,560px);padding:9px 18px;background:#1d1526e0;color:#fff6e2;font:800 18px Barlow,sans-serif;border-radius:12px;box-shadow:0 4px 0 #0006;z-index:6;pointer-events:none;opacity:0;transition:opacity .3s;text-align:center'; document.body.appendChild(consejoEl);
consejoEl.id = 'consejo'; const conTeclas = t => t.replace(/(Shift|Espacio|[◀▶⤒»]|(?<![A-Za-zÁ-ú])[EQFW](?![A-Za-zÁ-ú]))/g, '<kbd>$1</kbd>'); // las teclas se dibujan como teclas
let consejoT = 0; const consejosVistos = (() => { try { const v = JSON.parse(localStorage.getItem('sbrConsejos')); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch { return []; } })();
function consejos(dt) {
  if (tutEst && race.state === 'carrera') { // CC5: pasos del tutorial en la caja de consejos
    if (race.time > 0.3) {
      tutEst = pasoTutorial(tutEst, { acel: input.acel, sprint: input.sprint, stand: input.stand, derrape: !!player.der, herr: player.herrTotal, rival: race.stands.ready(player, 0) && !!race.stands.enConoMejor(player, 0.5, 60, false) }, dt);
      if (tutEst.fin) { for (const x of rivals) x.r.ai.dif /= 0.7; consejoEl.style.opacity = 0; try { guardarPerfil({ ...leerPerfil(), tutorialHecho: true }); } catch {} tutEst = null; return; }
      { const t0 = textoTutorial(tutEst), tt = esTactil ? t0.replace('Mantén W / ▶ para galopar', '¡Al galope! Gira con ◀ ▶').replace('Shift / »', 'Toca »').replace('Espacio / ', '').replace('E: ¡dispara tu poder al rival marcado!', '¡Toca un poder y dale al rival marcado!') : t0.replace(/ \/ [▶»⤒]/g, ''); if (tt !== consejoEl.dataset.t) { consejoEl.dataset.t = tt; consejoEl.innerHTML = conTeclas(tt); } consejoEl.style.opacity = tt ? 1 : 0; } consejoT = 0.5; if (innerHeight > innerWidth) { consejoEl.style.top = 'auto'; consejoEl.style.bottom = 'calc(var(--pie, 150px) + 62px)'; } /* DD6: en vertical, encima de la barra de resistencia (no tapa el caballo) */
    }
    return;
  }
  if (consejoT > 0 && (consejoT -= dt) <= 0) consejoEl.style.opacity = 0;
  const rampa = !consejosVistos.includes('rampa') && rampaCerca(track, player); // BB5
  if (consejoT > 0 || !opts.consejos || (stage.id !== 1 && !rampa) || !(modo === 'campeonato' || modo === 'exploracion') || race.state !== 'carrera') return;
  const fx = player.x + Math.sin(player.heading) * 15, fz = player.z + Math.cos(player.heading) * 15;
  const e = { tiempo: race.time, obstaculoBajo: !!race.rejilla?.cerca(fx, fz, 8).some(o => o.bajo), rivalEnCono: !!race.stands.enConoMejor(player, 0.35, 60, false), standListo: race.stands.ready(player, 0),
    usoE: race.stands.nPlayer > 0, rivalCerca: race.racers.some(o => o !== player && !o.eliminado && Math.hypot(o.x - player.x, o.z - player.z) < 4), pozoCerca: !!track.pozos?.some(w => Math.hypot(player.x - w.x, player.z - w.z) < 30), stamina: player.stamina, rampaCerca: rampa };
  const id = siguienteConsejo(e, consejosVistos); if (!id || (stage.id !== 1 && id !== 'rampa')) return;
  consejosVistos.push(id); try { localStorage.setItem('sbrConsejos', JSON.stringify(consejosVistos)); } catch {}
  if (innerHeight > innerWidth) { consejoEl.style.top = '56%'; consejoEl.style.bottom = 'auto'; }
  consejoEl.dataset.t = ''; consejoEl.innerHTML = conTeclas(textoConsejo(id, player.st?.def?.rol || STANDS[player.def.stand]?.rol, apuntable(), player.st?.id || player.def.stand)); consejoEl.style.opacity = 1; consejoT = 3.5;
}
const presCard = document.createElement('div'); presCard.style.cssText = 'position:fixed;bottom:12%;left:50%;transform:translateX(-50%);min-width:240px;padding:10px 20px;background:#000c;color:#fff;font:bold 22px sans-serif;border:4px solid #ffd34a;border-radius:10px;z-index:7;text-align:center;display:none;pointer-events:none'; document.body.appendChild(presCard);
const presLook = new THREE.Vector3(); let presLista = [];
const arranqueEl = document.createElement('div'); document.body.appendChild(arranqueEl); arranqueEl.style.cssText = 'position:fixed;bottom:calc(var(--pie, 50px) + 62px);left:0;right:0;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;z-index:3;pointer-events:none;opacity:0;transition:opacity .3s;font:800 19px Barlow,sans-serif;color:#fff;text-shadow:0 0 6px #000'; arranqueEl.innerHTML = textoArranque(opts.teclas, undefined, 'ontouchstart' in window || navigator.maxTouchPoints > 0).map(t => '<span style="background:#1d1526c0;border-radius:10px;padding:5px 12px;box-shadow:0 3px 0 #0007">' + t + '</span>').join('');
let pres = 0, presK = -1, slowT = 0, slowHecho = false;
function start() {
  vueloPrev = null; fovVuelo = 0; caePrev = 0; // QA-B1
  cruceT = 0; chicoT = 0; cola.limpiar(); if (adaptativo < 1) aviso('Los rivales están cansados', 1); else if (adaptativo > 1) aviso('Los rivales aprietan', 1); // CC9
  objHecho = false; finalAvisado = false; duelo = estadoDuelo(); avisoSprint = [false, false]; sfx.musica.intenso = false; if (retos.length) { retos = crearRetos(stage, track); }
  charla.reset();
  rivals.forEach(x => { x.cdFrase = 0; });
  consejoT = 0; consejoEl.style.opacity = 0;
  bajaAuto = false; fpsMed = 60; calPost = { bajo: 0, hecho: false }; calEst = { bajo: 0, hecho: false };
  document.body.classList.remove('llegada'); tFin = 0; if (hud) { hud.espera = 0; hud.el.classList.remove('llegada'); }
  if (!voloYa && gradas && modo !== 'arena' && !opts.reducirDestellos && !new URLSearchParams(location.search).has('sinpres')) { voloYa = true; vuelo = 3.4; document.body.classList.add('vuelo', 'presentada'); cine.etapa(modo === 'rapida' ? 'CARRERA RÁPIDA' : 'ETAPA ' + (camp.etapaActual + 1) + ' DE ' + STAGES.length, stage.nombre.replace(/^Etapa \d+: /, ''), [(stage.largo / 1000).toFixed(1).replace('.', ',') + ' km', DIFICULTADES[camp.dificultad]?.nombre || 'Normal', lluvia ? 'Lluvia' : null].filter(Boolean).join(' · ')); }
  pres = modo === 'campeonato' && !red && !opts.reducirDestellos && !new URLSearchParams(location.search).has('sinpres') ? 3.2 : 0; presK = -1; slowT = 0; slowHecho = false;
  sfx.reset(); rec.reset(); lastCnt = 4; lastStam = 1; metaHecho = false; yaHecho = false;
  if (fx) fx.dispose();
  if (hz) { scene.remove(hz); hz.traverse(c => { if (!c.geometry?.userData.compartida) c.geometry?.dispose(); if (c.material !== MATERIAL_MOVIL) c.material?.dispose(); }); }
  racha = rachaInicial(); player.mejorRacha = 0; abrevAvisado = 0; rectaFinal = false; escampa = false;
  for (const x of rivals) { x.r.eliminado = false; x.r.estimado = false; x.delante = null; } // QA-88
  race = new Race(track, [player, ...rivals.map(x => x.r)]); document.body.classList.toggle('solo', race.racers.length === 1); { const mas = modo === 'arena' ? [...(track.decorGrande || []), ...COLUMNAS.map(c => ({ ...c, tipo: 'columna' }))] : [...(track.decorGrande || []), ...(track.solidos || []), ...solidosEventos(race)]; if (mas.length) { race.obstaculos.push(...mas); race.rejilla = new Rejilla(race.obstaculos); } } /* todo lo que se ve es sólido */ if (modo !== 'arena') preparar(race); race.finAlJefe = modo === 'jefes'; if (red) red.conectar(race, red.orden); if (red || !['campeonato', 'etapa', 'jefes'].includes(modo)) race.jefe = null; /* en los demás modos el jefe solo estorba */ race.ayudaJugador = modo === 'campeonato' || modo === 'etapa'; grab = crearGrabador(race.racers.length); finRepeticion(); track.clima = lluvia ? { lluvia: true } : null; race.reglas = semanal?.regla || null; track.reglas = race.reglas; if (race.reglas?.id === 'nocturna') { scene.fog.near = 12; scene.fog.far = 70; } race.elim = modo === 'eliminatoria' ? crearEliminatoria() : null; vivosEl.style.display = race.elim ? 'block' : 'none'; shake = 0; lastAviso = 0; tormentaAviso = false; clearTimeout(recordT); avisoEl.style.opacity = 0; rivals.forEach(x => { x.delante = null; x.cd = 0; x.bub.visible = false; x.bub.userData.t = 0; }); // N3a: el decorado grande de las etapas sin camino es sólido
  player.spin = modo === 'contrarreloj' || red ? 0 : Math.min(1, bonusAlbum(leerPerfil())); // W4 (QA-100: no en contrarreloj): Spin inicial por etapas completas del Álbum
  rampaMeshes.forEach(m => scene.remove(m)); rampaMeshes = race.rampas.map(q => { const m = new THREE.Mesh(rampaGeo(stage.decor), MAT_RAMPA); m.position.set(q.x, alt(q.x, q.z), q.z); m.rotation.y = q.heading; scene.add(m); return m; }); // W5
  partesMesh.forEach(m => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); partesMesh = race.partes.map(p => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(1.2, 0), new THREE.MeshBasicMaterial({ color: 0xffd34a })); m.position.set(p.x, 2.2, p.z); scene.add(m); return m; });
  if (modo === 'arena') { // W7: Arena de Stands 1 contra 1: los golpes e impactos del StandSystem restan vida
    const rv = rivals[0].r; arena = new Arena(player, rv); race.arena = arena; race.cosasArena = new CosasArena(); arenaPausa = 0; arenaColocar();
    const evs = race.stands.events, push = evs.push.bind(evs); evs.push = (...a) => { arena.procesar(a); return push(...a); };
    player.arenaGano = undefined;
  }
  race.dificultad = camp.dificultad; prepararFantasma(); presLista = elegirPresentados(race.racers.filter(x => !x.eliminado), player, camp.puntos);
  hudJefe.quita(); if (jefeMesh) { scene.remove(jefeMesh); jefeMesh.userData.liberar(); jefeMesh = null; }
  hz = buildHazards(race.hazards, alt); if (hz) scene.add(hz);
  if (zonasG) { scene.remove(zonasG); zonasG = null; } zonasG = buildZonas(race.zonas.lista, alt); if (zonasG) scene.add(zonasG); // Y3
  cine.cortar(); ultT = 0; camCine = 0; fx = new StandFx(scene, race).usar(vfx); fx.alt = alt; fx.maestro = new Set(); if (player.maestriaStand >= 3) fx.maestro.add(player); if (modo === 'campeonato') for (const x of rivals) if (camp.maestros.includes(x.r.def.id)) { fx.maestro.add(x.r); x.r.maestroRacha = true; } /* AA7 */ /* Y8b: aura dorada */ fx.reducirDestellos = !!opts.reducirDestellos; let ultSfx = 0; fx.onEvento = (t, r, e) => {
    if (t === 'activar') { fraseStand(r, e.slot); if (r === player) { hp?.uso(e.slot); if (e.slot !== 3) { sfx.poder?.(movimientosDe(r.st.def)[e.slot]?.efecto.tipo); if (!opts.reducirDestellos) { show.sacudir(0.2); show.fov = Math.max(show.fov, 5); } } } if (r !== player && r.st?.def) { // DD5: etiqueta con el Stand del rival que lo usa cerca (máx. 2, 1.5 s)
        const rol = ROLES[r.st.def.rol], ev = { id: r.def.id + ':' + e.slot, x: r.x, z: r.z, t: race.time, texto: textoStand(r.st.def.nombre, rol?.icono || ''), color: rol?.color || '#fff' }; etqEventos.push(ev); if (etqEventos.length > 8) etqEventos.shift();
        if (e.definitivo && etiquetasStand(etqEventos, player, race.time).some(x => x.id === ev.id)) flotar(ev.texto, r, ev.color); /* solo las definitivas: con 10 rivales la pantalla se llenaba de letras */ }
      return; }
    if (t === 'impacto' && r === player && e?.por && e.por !== player && e.por.st?.def) { chico(textoGolpe(e.por.def.nombre, e.por.st.def.nombre)); } // DD5: ¿quién me ha dado?
    if (t === 'jefeAviso') { if (e.texto) aviso(e.texto, 2); return; }
    if (t === 'definitivo') { if (r === player) { ultT = Math.max(2.5, e.dur || 4); sfx.musica.evento('definitivo'); sfx.poder?.('definitivo'); if (!opts.reducirDestellos) { cine.lanzar(e.nombre); } } else if (Math.hypot(r.x - player.x, r.z - player.z) < 90) { chico(nombreCorto(r.def) + ': ' + e.nombre); sfx.poder?.('definitivo', 0.5); } return; }
    if (modo === 'arena' && ['derribo', 'golpe', 'onda'].includes(t)) gradas?.animar?.(1);
    if (t === 'derribo') { const n = nombreDerribo(e.n); if (n) cine.letrero(n, e.n === 1 ? nombreCorto(r.def) : ''); sfx.poder?.('derribo', 1, e.n); if (!opts.reducirDestellos) { show.sacudir(0.35 + 0.1 * e.n); if (e.n >= 3) post.impacto(paleta[0], 1); } return; }
    if (t === 'onda') { if (Math.hypot(e.x - player.x, e.z - player.z) < 60) { sfx.poder?.('onda', r === player ? 1 : 0.5); if (!opts.reducirDestellos) { post.onda(e.x, alt(e.x, e.z) + 1, e.z, camera, 0.75); show.sacudir(r === player ? 0.45 : 0.25); } } return; }
    if (t === 'chorro') { if (r === player || Math.hypot(r.x - player.x, r.z - player.z) < 40) { sfx.poder?.('trampa', r === player ? 1 : 0.4); if (r === player && !opts.reducirDestellos) show.sacudir(0.2); } return; }
    if (t === 'ruleta') { if (r === player) { cine.letrero(PREMIOS_RULETA[e.premio][0]); sfx.poder?.('ruleta'); } return; }
    if (t === 'atrapa') { if (r === player) { chico('¡Atrapada!'); sfx.poder?.('atrapa'); } return; }
    if (t === 'rebote') { sfx.poder?.('rebote', 0.7); return; }
    if (t === 'cambio') { if (r === player || e.otro === player) { sfx.poder?.('cambio'); if (!opts.reducirDestellos) { post.onda(player.x, player.suelo + 1.5, player.z, camera, 1); camera.position.x += player.x - (r === player ? e.x0 : e.x1); camera.position.z += player.z - (r === player ? e.z0 : e.z1); } } return; }
    if (t === 'sinObjetivo') { if (race.time - fbNoListo > 0.6) { fbNoListo = race.time; chico('Nadie a tiro'); sfx.beep(140, 0.1, 0.14, 'triangle'); } return; }
    if (t === 'valla') { sfx.beep(170, 0.12, 0.18, 'sawtooth'); return; }
    if (t === 'jefe') {
      const J = JEFES[e.id], y = e.x === undefined ? 0 : alt(e.x, e.z);
      if (e.fase === 'inicio') { jefeMesh ||= crearJefeMesh(race.jefe); hudJefe.muestra(race.jefe, J); cine.letrero('¡' + J.nombre.toUpperCase() + '!', J.stand); sfx.musica.intenso = true; sfx.poder?.('definitivo', 0.8); if (!opts.reducirDestellos) show.sacudir(0.4); }
      else if (e.fase === 'huye') { hudJefe.quita(); sfx.musica.intenso = false; aviso(J.nombre + ' se retira', 1); vfx.columna(e.x, e.z, 2.6, 26, 0.7, J.color); vfx.rafaga(e.x, y + 1, e.z, 20, 12, { forma: 'humo', color: 0xffffff, tam: 1.2, tam2: 3, vida: 0.7, freno: 3, suma: false, alfa: 0.9 }); }
      else { hudJefe.quita(); sfx.musica.intenso = false; cine.letrero('¡JEFE DERROTADO!', '+$300 y una parte del Santo'); sfx.poder?.('derribo', 1, 5); vfx.columna(e.x, e.z, 4, 30, 1, J.color); for (let i = 0; i < 3; i++) vfx.fuego(e.x + (Math.random() - 0.5) * 14, y + 9 + i * 4, e.z + (Math.random() - 0.5) * 14, J.color, 0xffffff, 0.8); vfx.rafaga(e.x, y + 2, e.z, 50, 22, { forma: 'estrella', tam: 1.2, vida: 1.1, g: 12 }, { arriba: 0.6, colores: [0xffd24a, 0xffffff, J.color] }); if (!opts.reducirDestellos) { show.sacudir(0.9); post.impacto(J.color, 1); }
        const pm = race.partes[race.partes.length - 1], m = new THREE.Mesh(new THREE.OctahedronGeometry(1.2, 0), new THREE.MeshBasicMaterial({ color: 0xffd34a })); m.position.set(pm.x, 2.2 + y, pm.z); scene.add(m); partesMesh.push(m); }
      return;
    }
    if (t === 'destello') { flotar('¡CLON!', r, '#c0c0ff'); return; }
    if (t === 'jefeGolpe') { sfx.poder?.('derribo', 0.9, 2); if (!opts.reducirDestellos) { show.sacudir(0.5); post.impacto(JEFES[race.jefe.id].color, 0.7); } return; }
    if (t === 'jefeMarca') { vfx.marca('halo', e.x, e.z, e.r * 1.5, e.t, 0xff4a3a, { alfa: 0.55 }); vfx.marca('sello', e.x, e.z, e.r * 1.25, e.t, 0xff5a4a); return; }
    if (t === 'jefeEstalla') { const y = alt(e.x, e.z), c = JEFES[race.jefe.id].color; vfx.columna(e.x, e.z, e.r * 0.8, 22, 0.4, c); vfx.marca('onda', e.x, e.z, e.r * 2, 0.45, 0xffffff); vfx.rafaga(e.x, y + 0.5, e.z, 16, 13, { forma: 'humo', color: 0xe0f0ff, tam: 1, tam2: 2, vida: 0.5, g: 14, suma: false, alfa: 0.9 }); if (Math.hypot(e.x - player.x, e.z - player.z) < 30) { sfx.poder?.('onda', 0.5); if (!opts.reducirDestellos) show.sacudir(0.2); } return; }
    if (t === 'jefeCae') { const y = alt(e.x, e.z); vfx.marca('onda', e.x, e.z, 9, 0.5, JEFES[race.jefe.id].color); vfx.marca('grietas', e.x, e.z, 5, 1.6, JEFES[race.jefe.id].color); vfx.rafaga(e.x, y + 0.4, e.z, 22, 12, { forma: 'humo', color: 0xf0e0c0, tam: 1.2, tam2: 3, vida: 0.7, freno: 3, suma: false, alfa: 0.9 }, { plano: true, arriba: 0.2 }); const d = Math.hypot(e.x - player.x, e.z - player.z); if (d < 60) { sfx.caida?.(0.9); if (!opts.reducirDestellos) show.sacudir(0.5 * (1 - d / 70)); } return; }
    if (t === 'jefeCansado') { hudJefe.ahora(); return; }
    if (t === 'combo') { if (r === player) { aviso('¡COMBO x' + e.n + '!'); sfx.beep(520 + 120 * e.n, 0.1, 0.15, 'triangle'); } return; }
    if (t === 'fallo') { if (r === player) sfx.evento('fallo'); return; }
    if (r === player && (t === 'bloqueo' || t === 'parry')) player.usosUtiles = (player.usosUtiles || 0) + 1; // Y8
    if (e?.por === player && (t === 'impacto' || t === 'golpe')) player.usosUtiles = (player.usosUtiles || 0) + 1;
    if (opts.vibracion !== false && 'ontouchstart' in window && navigator.vibrate) { if (r === player && (t === 'golpe' || t === 'impacto')) navigator.vibrate(30); else if (e?.por === player && e?.melee && t === 'impacto') navigator.vibrate(60); } // Z8
    if (t === 'esquiva') { if (r === player) aviso('¡ESQUIVA!'); return; }
    if (t === 'zona') { const z = e.zona, d = Math.hypot(z.x - player.x, z.z - player.z); if (e.fase === 'aviso' && d < 70 && race.state === 'carrera' && race.time > 3) aviso({ desprendimiento: '¡ROCAS!', bandidos: '¡BANDIDOS!', rayos: '¡RAYOS!', estampida: '¡ESTAMPIDA!', tormentaArena: '¡TORMENTA DE ARENA!', ventisca: '¡VENTISCA!', carruaje: '¡CARRUAJE!' }[z.tipo], 2); if (e.fase === 'aviso' && d < 90) sfx.evento('zona_aviso'); if (e.fase === 'golpe' && d < 90) sfx.evento({ desprendimiento: 'zona_rocas', bandidos: 'zona_lazo', rayos: 'zona_rayo', estampida: 'zona_rocas', carruaje: 'zona_lazo' }[z.tipo] || 'zona_aviso'); return; } // Y3/Z4
    if (t === 'santo') { aviso(r === player ? '¡CADÁVER SANTO!' : '¡' + r.def.nombre + ': CADÁVER SANTO!', 2); if (r === player) { sfx.beep(660, 0.3, 0.25, 'sawtooth'); if (!opts.reducirDestellos) shake = 0.3; } return; }
    if (t === 'rampa' && r === player) { sfx.beep(330, 0.1, 0.15, 'triangle'); return; } // QA-108
    if (t === 'giro') { if (r === player) {  sfx.beep(990, 0.12, 0.2, 'triangle'); } else flotar('¡GIRO!', r, '#40e0ff'); return; } // W5
    if (t === 'sprint') { if (r === player) { if (e.puesto <= 3) aviso('SPRINT ' + e.puesto + '.º', 2); sfx.beep(880, 0.12, 0.2, 'triangle'); } return; }
    if (t === 'eliminado') { aviso('¡ELIMINADO: ' + r.def.nombre + '!', 1); return; }
    if (t === 'parry') { flotar('¡PARRY!', r, '#40e0ff'); if (r === player) { aviso('¡PARRY!', 1); if (!opts.reducirDestellos) shake = 0.2; sfx.evento('bloqueado'); } return; }
    if ((t === 'golpe' || t === 'bloqueado' || t === 'robo') && !(t === 'golpe' && race.time < 1.5)) { // H7/H8: feedback de combate (V15: sin ¡PUM! sobre el ¡YA!)
      if (r === player || e?.por === player || e?.victima === player) flotar(t === 'robo' ? '¡PARTE ROBADA!' : t === 'golpe' ? '¡PUM!' : '¡BLOQUEADO!', r, t === 'robo' ? '#ffd34a' : '#fff');
      if (t === 'golpe' && r === player && !opts.reducirDestellos) shake = 0.15;
      if (t === 'robo' && (r === player || e?.victima === player)) aviso(r === player ? '¡PARTE ROBADA!' : '¡TE HAN ROBADO UNA PARTE!');
    }
    if (t === 'impacto' || t === 'bloqueo') { // H9: onomatopeya flotante; pausa de 80 ms y zoom si el jugador acierta
      if (r === player || t === 'bloqueo' && e?.por === player) flotar(t === 'bloqueo' ? '¡BLOQUEO!' : ['¡ZAS!', '¡PAM!', '¡BAM!'][Math.floor(Math.random() * 3)], r, t === 'bloqueo' ? '#20d0d0' : '#ffd800');
      if (t === 'impacto' && e?.melee) { // X4: chispas de cubos con el color del aura del Stand y golpe grave
        const au = e.por?.st?.def?.visual?.aura; if (au !== undefined) chispas.pts.material.color.setHex(au);
        if (!opts.reducirDestellos) for (let q = 0; q < 12; q++) chispas.emit(r.x, r.z, r.heading + Math.PI, 1 + Math.random() * 1.2, (Math.random() - 0.5) * 1.5);
        if (Math.hypot(r.x - player.x, r.z - player.z) < 80) sfx.golpeMelee();
        if (e.por && !opts.reducirDestellos) { const dx = r.x - e.por.x, dz = r.z - e.por.z, l = Math.hypot(dx, dz) || 1; r.retro = { t: 0.2, dx: dx / l, dz: dz / l, lado: Math.random() < 0.5 ? -1 : 1 }; }
      }
      if (t === 'impacto') { r.volt = { t: 0, d: e.def ? 0.9 : 0.6, g: Math.random() < 0.5 ? -1 : 1 }; if (r === player && !opts.reducirDestellos) { show.sacudir(0.6); post.onda(r.x, r.suelo + 1.8, r.z, camera, 0.5); } }
      if (t === 'impacto' && e?.por === player && !opts.reducirDestellos) { const n2 = performance.now(); if (n2 - ultHit > 350) { ultHit = n2; hitStop = e.melee ? 0.075 : 0.085; fovPunch = 0.2; post.onda(r.x, r.suelo + 1.8, r.z, camera, 0.35); if (e.melee) shake = Math.max(shake, 0.15); } } // J1: melee con sensación (parón 60 ms + sacudida)
    } const n = performance.now(); if (n - ultSfx > 120 && Math.hypot(r.x - player.x, r.z - player.z) < 80) { ultSfx = n; sfx.evento(t); } };
  celeb?.dispose(); { const tn = new THREE.Vector3(); track.tangentAt(0.997, tn); celeb = new Celebracion(scene, track.meta, tn, () => opts.reducirDestellos); if (gradas) celeb.publico.visible = false; }
  if (!hud) hud = new Hud(`${stage.nombre} · ${DIFICULTADES[camp.dificultad]?.nombre || 'Normal'}`, start, camp, track); if (red) red.unir(hud, camp, (c, apodos, volver, menu) => { hud.el.remove(); hud.onFin?.(); showChampion(c, chosen, [], { apodos, volver: 'Volver a la sala', onNuevo: volver, onMenu: menu, fanfare: hud.fanfare }); });
  hud.fanfare = () => sfx.evento('meta'); hud.onFin = () => { renderer.setAnimationLoop(null); sfx.suspender(true); };
  hud.shown = false; hud.premiado = false; hud.res.style.display = 'none'; { const pi = hud.res.querySelector('#h-podio'); if (pi) { pi.style.display = 'none'; pi.removeAttribute('src'); } } hud.el.classList.remove('fin'); document.body.classList.remove('fin-carrera');
  show.iniciar(); hf.reiniciar(); precalentarStands(); // W6
}
// W6: sube a GPU y compila las figuras de Stand del jugador y del némesis (un render con ellas visibles) para que la primera activación no dé tirón.
const target0 = new THREE.Vector3();
function precalentarStands() {
  try {
    const fs = [];
    for (const r of race.racers) { if (r !== player && r.def.id !== nemId) continue; const v = r.st?.def?.visual; if (!v) continue; const f = fx.fig(r.st.id, v, r.st.act || 1); fs.push(f); }
    const quita = fx.pod?.precalentar(target0.copy(camera.position).add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(6))), pr = fx.proj[0]; pr.visible = true; pr.position.copy(target0); fs.forEach(f => { f.visible = true; f.position.copy(target0); });
    if (post?.nivel) post.render(scene, camera); else renderer.render(scene, camera); fs.forEach(f => { f.visible = false; }); pr.visible = false; quita?.();
  } catch (e) { if (DEBUG) console.error('precarga', e?.message); /* la precarga es opcional */ }
}
player.piedad = true; piezasDe(stage, track);
const nTerr = new THREE.Vector3(), vfx = new Vfx(scene, { ligero: esTactil, reducir: () => !!opts.reducirDestellos, alt, normal: relieve ? (x, z) => { const e = 1.6; return nTerr.set(-(alt(x + e, z) - alt(x - e, z)) / (2 * e), 1, -(alt(x, z + e) - alt(x, z - e)) / (2 * e)).normalize().clone(); } : null });
const paleta = paletaDe(player.def.stand || player.def.tecnica), cine = new Cine(retrato({ ...def, ...(traje ? { variante: traje } : {}) }, paleta[0]), paleta); let hp = null, camCine = 0, ultT = 0, vuelo = 0, voloYa = false, tFin = 0, tCohete = 0; sfx.conPoderes = true;
const COHETES = [[0xff5a4a, 0xffe08a], [0x4ac8ff, 0xffffff], [0xffc93c, 0xfff6d0], [0x7ddc5a, 0xe0ffd0], [0xff7ad0, 0xffe0f4], [0xb070ff, 0xf0e0ff]];
const terminaVuelo = () => { vuelo = 0; cine.etapa(null); document.body.classList.remove('vuelo'); };

if (relieve && modo !== 'arena') { gradas = new Gradas(scene, stage, track, alt, { ligero: esTactil }); gradas.despejar([decorG, carasG, obsG], track); (track.decorGrande ||= []).push(...gradas.solidos); registrarSolidos(scene, track); }
if (modo === 'arena') { gradas = new GradasArena(scene, stage, ARENA.radio, { ligero: esTactil }); arenaFx = new ArenaFx(scene); trackG.visible = false; const fuera = new THREE.Matrix4().makeScale(0, 0, 0), mm = new THREE.Matrix4(), vv = new THREE.Vector3(); decorG.traverse(o => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, mm); vv.setFromMatrixPosition(mm); if (Math.hypot(vv.x, vv.z) < ARENA.radio + 16) o.setMatrixAt(i, fuera); } o.instanceMatrix.needsUpdate = true; }); } // el coso: nada de arco de salida ni cactus en medio
show = new Espectaculo({ scene, camera, renderer, stage, track, alt, lluvia, tactil: esTactil, sfx, reducir: () => !!opts.reducirDestellos }); if (esTactil) { const si = impostor(def), inv = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); si.traverse(m => { if (m.isMesh) { m.material = inv; m.castShadow = true; m.receiveShadow = false; } }); rider.add(si); } else show.jinete(rider); /* en móvil la sombra del jugador sale de una silueta de 2 mallas, no de sus ~30 piezas */ for (const x of rivals) x.imp.traverse?.(m => { if (m.isMesh) m.castShadow = true; });
ventanas = modo === 'arena' ? null : new Ventanas([trackG, obsG, decorG, carasG, ...scene.children.filter(c => c.name === 'balizas')], esTactil ? 380 : 470);
post = new Acabado(renderer, stage.decor, show.atm.dir, show.atm.A.sol); post.calidad(nivelAcabado());
start(); hud.sinLetrero = true; hp = new HudPoderes(player.def, player.st, esTactil);
const pintar = () => post.render(scene, camera);

const clock = new THREE.Clock();
const salta = () => { sfx.start(); if (vuelo > 0) terminaVuelo(); else pres = 0; if (!red && hud?.espera > 0 && tFin > 0.8) hud.espera = 0; };
addEventListener('keydown', salta); addEventListener('pointerdown', salta);
const NOIN = { acel: 0, giro: 0, sprint: false }; let piloto = false; // piloto automático (solo pruebas con ?debug)
// Cámara orbital (D2): clic derecho mantenido + ratón gira alrededor del jinete; al soltar vuelve detrás.
let alabeo = 0, tiron = 0, giroSuave = 0, orbita = false, camYaw = 0, camPitch = 0;
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousedown', e => { if (e.button === 2) { orbita = true; try { renderer.domElement.requestPointerLock?.(); } catch (_) {} } });
addEventListener('blur', () => { orbita = false; }); document.addEventListener('visibilitychange', () => { if (document.hidden) orbita = false; });
addEventListener('mouseup', e => { if (e.button === 2) { orbita = false; try { document.exitPointerLock?.(); } catch (_) {} } });
addEventListener('mousemove', e => {
  if (!orbita) return;
  camYaw = Math.max(-2.62, Math.min(2.62, camYaw - e.movementX * 0.005));
  camPitch = Math.max(-0.17, Math.min(0.61, camPitch + e.movementY * 0.004));
});
const guia = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff4444, transparent: true, opacity: 0.5, depthWrite: false })); guia.visible = false; scene.add(guia);
const estadoAnim = r => ({ pose: r.st?.poseT > 0 ? (r.def.look.pose || 'generica') : null, aire: r.y > 0, stun: r.fx?.stun || r.tropiezo > 0.3, agotado: r.exhausted, freno: r.speed > 6 && r._vPrev - r.speed > 0.4, dino: r.st?.id === 'scary_monsters' && (r.st.efectos.some(e => e.tipo === 'speedMult') || r._dinoHasta > performance.now() / 1000), arranque: race.state === 'carrera' && race.time < 1 && r.speed < 8, _: (r._vPrev = r.speed) });
// Vuelo inicial: [x, y, z, mira x, y, z] respecto al jugador; acaba justo donde empieza la cámara de carrera
const VUELO = [[19, 5.2, 47, 37, 5.5, 34], [22, 4.6, 27, 38, 5, 14], [15, 3.6, 25, 4, 3.4, 4], [-5, 3.2, 23, -3, 3.4, 2], [-15, 5.4, 6, 0, 3, 3], [-7, 5, -7, 0, 2.9, 5], [0, 4, -8, 0, 2.9, 7]];
const back = new THREE.Vector3(), target = new THREE.Vector3();
// Marca en el suelo del rival al que darías ahora mismo con la E (o la Q si la E está recargando): así se sabe cuándo pulsar.
let blancoV = null, blancoR = null;
function blancoSuelo() {
  const st = player.st, S = race.stands, ab = st?.def; let o = null;
  if (ab && race.state === 'carrera' && !player.finished && !player.fx.stun) for (const s of [slotE(ab), qDe(ab)]) { const mv = movimientosDe(ab)[s]; if (!mv || !S.ready(player, s)) continue; const t = mv.efecto.tipo; if (t === 'projectile') { const a = objetivoAuto(player, race.racers); if (a !== null) o = race.racers.filter(q => q !== player && !q.eliminado && !q.finished && Math.abs(Math.atan2(Math.sin(Math.atan2(q.x - player.x, q.z - player.z) - a), Math.cos(Math.atan2(q.x - player.x, q.z - player.z) - a))) < 0.01)[0]; } else if (['melee', 'swap', 'pull'].includes(t)) { const b = S.blanco(player, mv.efecto); o = b && b !== true ? b : null; } if (o) break; }
  if (o !== blancoR || !blancoV || blancoV.fin - vfx.t < 0.4) { if (blancoV) { blancoV.fin = 0; blancoV.esc = 0.001; blancoV.sigue ||= player; const i = vfx.fijas.v.indexOf(blancoV); if (i >= 0) vfx.fijas.mat(i); } blancoR = o; blancoV = o ? vfx.marca('blanco', o.x, o.z, 2.7, 4, 0xffffff, { sigue: o, alfa: 0.95 }) : null; }
}
// V1: repetición del final (últimos 8 s, 3 cámaras, cámara lenta al cruzar). Esc / clic / botón «Saltar» la terminan.
const _m = {};
const repBtn = Object.assign(document.createElement('button'), { textContent: '▶ Repetición', id: 'b-rep', className: 'btn' }); repBtn.style.display = 'none'; document.body.appendChild(repBtn);
const repBanner = document.createElement('div'); repBanner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:30;display:none;background:linear-gradient(#1d1526e6,#1d152600);color:#fff6e2;font:italic 800 clamp(17px,2.4vw,26px)/1.2 var(--ui);text-shadow:0 2px 0 #0b0710;text-align:center;padding:14px 12px 26px;cursor:pointer'; repBanner.innerHTML = '<span style="color:#ff5a48">●</span> REPETICIÓN <small style="font-size:.72em;opacity:.85">· ' + (matchMedia('(pointer:coarse)').matches ? 'toca aquí para saltar' : 'clic o Esc para saltar') + '</small>'; document.body.appendChild(repBanner);
function finRepeticion() { if (!replay) return; replay = null; repBanner.style.display = 'none'; hud.el.style.display = ''; pb.style.display = 'flex'; document.body.style.cursor = ''; }
const duracionOk = g => { const [a, b] = rango(g); return g.len >= 2 && b - a >= 1; }; // AA10: ≥ 1 s grabado (no depende de los FPS)
function iniciarRepeticion() { if (!grab || !duracionOk(grab) || replay) return; const [t0, t1] = rango(grab); replay = { t: Math.max(t0, t1 - 8), t0, t1, e: 0 }; hud.el.style.display = 'none'; repBanner.style.display = 'block'; repBtn.style.display = 'none'; consejoEl.style.opacity = 0; pb.style.display = 'none'; }
marca('jinetes+HUD'); if (DEBUG) { window.__carga = _M.slice(1).map((m, i) => [m[0], Math.round(m[1] - _M[i][1])]); window.__carga.total = Math.round(_M.at(-1)[1] - _M[0][1]); console.log('carga: total ' + window.__carga.total + ' ms (' + window.__carga.map(([n, t]) => n + ' ' + t).join(', ') + ')'); }
if (DEBUG) window.__sbr = { vista: (x, y, z, a, b, c, fov = 60) => { camera.position.set(x, y, z); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(a, b, c); show.atm.update(show.t, camera, a, alt(a, c), c, 0); pintar(); }, vfx, post, cine, gradas: () => gradas, alt, race: () => race, player, track, iniciarRepeticion, start: () => start(), replay: () => replay, scene, camera, renderer, clock, frame, keys, piloto: v => { piloto = v; if (v && !player.ai) initAi(player, { dificultad: 'dificil', etapa: 0 }); } }; // solo con ?debug (pruebas e2e)
repBtn.onclick = iniciarRepeticion; repBanner.onclick = finRepeticion;
addEventListener('keydown', e => { if (replay && e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); finRepeticion(); } }, true);
function frameReplay(dt0) {
  if (jefeMesh) jefeMesh.visible = false; partesMesh.forEach(m => { m.visible = false; }); cloneMeshes.forEach(m => { m.visible = false; }); // QA-80: sin jefe/partes en su posición final
  const lento = replay.t > replay.t1 - 1 ? 0.5 : 1; replay.t += dt0 * lento; replay.e += dt0;
  if (replay.t >= replay.t1) { finRepeticion(); return; }
  const pj = muestra(grab, 0, replay.t, _m); rider.position.set(pj.x, pj.y + alt(pj.x, pj.z), pj.z); rider.rotation.y = pj.heading; phase += dt0 * (6 + pj.speed * 0.5); animateRacer(rider, phase, pj.speed, dt0, 0, vmaxDe(player.def), estadoAnim(player));
  const px = pj.x, pz = pj.z, ph = pj.heading;
  rivals.forEach((rv, i) => { if (rv.r.eliminado) return; const o = muestra(grab, i + 1, replay.t, {}); rv.m.visible = true; rv.imp.visible = false; rv.m.position.set(o.x, o.y + alt(o.x, o.z), o.z); rv.m.rotation.y = o.heading; rv.m.userData.ph += dt0 * (6 + o.speed * 0.5); animateRacer(rv.m, rv.m.userData.ph, o.speed, dt0, 0, vmaxDe(rv.r.def), estadoAnim(rv.r)); const tg = rv.m.children[rv.m.children.length - 1]; if (tg) tg.visible = false; });
  const c = Math.floor(replay.e / 2.7) % 3, sx = Math.sin(ph), cz = Math.cos(ph);
  if (c === 0) camera.position.set(px + cz * 9, 1.6, pz - sx * 9); // lateral baja
  else if (c === 1) camera.position.set(px - sx * 10, 4.5, pz - cz * 10); // persecución
  else camera.position.set(track.meta.x + 14 * Math.cos(ph), 3, track.meta.z - 14 * Math.sin(ph)); // frente al arco de meta
  camera.position.y += alt(px, pz); camera.lookAt(px, 1.8 + alt(px, pz), pz); vfx.subir(dt0 * lento); post.update(dt0, 0); pintar();
}
let ultimoDibujo = 0, eraPrimero = false, ultPrimero = -99;
function frame() {
  if (esTactil && opts.ahorro !== false && !DEBUG_SIN_TOPE) { const ahora = performance.now(), tope = race?.state === 'carrera' && !paused ? TOPE_FPS.carrera : TOPE_FPS.menu; if (!debeDibujar(ultimoDibujo, ahora, tope)) return; ultimoDibujo = ahora; } // DD7: ahorro de batería en táctil (30 FPS en carrera, 20 en resultados/pausa)
  const real = Math.min(clock.getDelta(), red ? 0.4 : 0.05), dt0 = Math.min(real, 0.05), lento = paused ? 1 : cine.paso(dt0), dt = red ? dt0 : dt0 * (slowT > 0 ? 0.3 : 1) * lento; if (slowT > 0) slowT -= dt0; // P6: cámara lenta en finales ajustados
  if (replay) { frameReplay(dt0); return; }
  repBtn.style.display = race.state === 'resultados' && !(hud.espera > 0) && grab && duracionOk(grab) && !paused ? 'block' : 'none'; { const alto = innerHeight > innerWidth, H = hud.el.querySelector('#h-res'), sitio = alto && H ? H : document.body; if (repBtn.style.display !== 'none' && repBtn.parentNode !== sitio) sitio.append(repBtn); } // en vertical va junto al podio, no encima de los premios
  if (paused) { standPulse = resetPulse = saltoPulse = golpePulse = false; movPulse = 0; dashPulse = null; pintar(); return; } // QA-31: sin pulsos en cola durante la pausa
  input.acel = keys.KeyW || keys.ArrowUp ? 1 : keys.KeyS || keys.ArrowDown ? -1 : 0;
  input.giro = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
  { // Espacio (o el botón de salto): recto o con un obstáculo delante = SALTO; girando = DERRAPE mientras se mantenga
    const pide = saltoPulse, gira = Math.abs(input.giro) > 0.2; saltoPulse = false; input.salto = false;
    if (pide && race.state === 'cuenta') player.salida = race.count;
    else if (pide) { const vallaCerca = race.piezas?.P.vallas.some(v => !v.rota && Math.hypot(v.x - player.x, v.z - player.z) < 15 && Math.sin(player.heading) * (v.x - player.x) + Math.cos(player.heading) * (v.z - player.z) > 0), bajo = race.rejilla?.cerca(player.x + Math.sin(player.heading) * 7, player.z + Math.cos(player.heading) * 7, 3.5).some(o => o.bajo); if (gira && !vallaCerca && !bajo && !(player.y > 0)) derrapando = true; else input.salto = true; }
    if (!keys.Space) derrapando = false; else if (gira && !player.der && !(player.y > 0) && race.state === 'carrera') derrapando = true; // mantenerlo al aterrizar encadena el derrape
    input.derrape = derrapando;
  }
  if ((standPulse || movPulse) && apuntable()) { const oa = objetivoAuto(player, race.racers); if (oa !== null) player.aim = oa; } // JS3: el proyectil sale hacia el rival más cercano delante (si no, recto)
  if (standPulse && slotE(player.st?.def) === 1) { standPulse = false; movPulse = 1; } // técnicas sin poder en la E: usa su primer extra
  input.stand = standPulse; standPulse = false; input.mov = movPulse; movPulse = 0; input.golpe = golpePulse; golpePulse = false; input.dash = dashPulse; dashPulse = null; input.bloqueo = modo === 'arena' && !!keys.KeyC; /* JS6: golpe/bloqueo/dash solo en la Arena */
  if (race.state === 'carrera' && !player.finished) { // JS11: feedback de acciones
    const fb = { beep: (...a) => sfx.beep(...a), aviso: t => aviso(t), particula: () => polvo(player) };
    if (input.salto && player.y < 0.05) feedback('salto', { beep: fb.beep, particula: fb.particula });
    const noListo = (input.stand && !race.stands.ready(player, 0)) || (input.mov && !race.stands.ready(player, input.mov)); if (noListo && race.time - fbNoListo > 0.6) { fbNoListo = race.time; feedback('noListo', { ...fb, aviso: () => chico(input.mov === 3 ? 'Falta Spin' : 'Recargando') }); } // CC8: texto pequeño
    const sp = !!((keys.ShiftLeft || keys.ShiftRight) && player.speed > 5 && !player.exhausted); if (sp && !fbSprint && race.time - fbSprintT > 2) { fbSprintT = race.time; feedback('esprint', { beep: fb.beep, particula: fb.particula }); } fbSprint = sp;
  }
  if (esTactil) sincronizarSprint(keys, player.exhausted || race.state === 'resultados');
  input.sprint = !!(keys.ShiftLeft || keys.ShiftRight);
  guia.visible = false; // JS3: sin guía de apuntado (E apunta sola)
  const done = race.state === 'resultados';
  if (done && consejoT > 0) { consejoT = 0; consejoEl.style.opacity = 0; } // R3: sin consejos sobre la tabla de resultados
  const ins = [done ? NOIN : piloto && race.state === 'carrera' ? Object.assign(input, aiInput(player, race, player, dt)) : input, ...rivals.map(x => race.state === 'cuenta' || x.r.remoto || !x.r.ai ? NOIN : aiInput(x.r, race, player, dt))];
  if (red) { // el reloj es común: aunque el aparato vaya lento se simula todo el tiempo real, en pasos cortos
    hitStop = 0; if (nCuadro > 1 && vuelo <= 0) red.listo(); if (vuelo > 0 && red.T !== null && red.T - red.ahora() < 4) terminaVuelo();
    const n = Math.max(1, Math.ceil(real / 0.05)); for (let i = 0; i < n; i++) { red.antesPaso(); race.update(real / n, ins); if (!i) { input.stand = input.salto = false; input.mov = 0; for (let q = 1; q < ins.length; q++) ins[q] = { ...ins[q], stand: false, mov: 0, salto: false }; } red.despuesPaso(); }
    if (race.state === 'resultados' && !red.finAplicado) hud.espera = Math.max(hud.espera || 0, 0.6); if (red.aplicaFin()) hud.espera = player.finished && metaHecho && tFin < 3 ? 1.5 : 0; red.aviso(race, vuelo);
  } else if (hitStop > 0) hitStop -= dt; else if (pres <= 0 && vuelo <= 0) race.update(dt, ins); // H9: pausa breve al acertar
  arenaFrame(dt);
  if (race.state === 'carrera' && (!player.finished || race.time - player.time < 1) && grab) /* AA10: 1 s tras la meta */ grabar(grab, race.time, race.racers);
  if (player.finished && !slowHecho) { slowHecho = true; if (!opts.reducirDestellos && race.racers.some(r => r !== player && !r.eliminado && !r.finished && r.restante / Math.max(r.speed, 1) < 1)) slowT = 0.6; }
  consejos(dt);
  actualizarFantasma(dt);
  fovPunch = Math.max(0, fovPunch - dt);
  { // BB5: el salto del barranco se siente: «¡SALTO!» y viento al despegar, FOV +8 en el aire, «+N m» al cruzar o «¡Al barranco!» si caes
    const v = player._vuelo, cae = player.cayoBarranco || 0;
    if (v && !vueloPrev) { if (!opts.reducirDestellos) fovVuelo = 8; sfx.beep(220, 0.5, 0.12, 'sawtooth'); sfx.beep(330, 0.4, 0.08, 'triangle'); }
    if (!v && vueloPrev) { fovVuelo = 0; if (vueloPrev.limpio) { player.spinPend = (player.spinPend || 0) + estilo(player, 'barranco'); darTurbo(player, 2, 'barranco'); } }
    vueloPrev = v || null; caePrev = cae;
  }
  const bubs = [];
  const MAX_COMPLETOS = esBaja() || esTactil ? 2 : 3; // R1b: solo los más cercanos llevan el modelo completo (~30 mallas); el resto, impostor (mismo modelo horneado, 2 mallas)
  const completos = new Set(); // QA-13/149: histéresis: el que ya es completo la conserva hasta el 115 % de la distancia de corte; un impostor solo asciende por debajo del 85 %
  { const ds = rivals.map(x => ({ x, d: Math.hypot(x.r.x - camera.position.x, x.r.z - camera.position.z) })).sort((a, b) => a.d - b.d), corte = ds[Math.min(MAX_COMPLETOS, ds.length) - 1]?.d ?? 0;
    for (const o of ds) if (completos.size < MAX_COMPLETOS && o.x.imp && !o.x.imp.visible && o.d <= corte * 1.15) completos.add(o.x); // los que ya eran completos primero
    for (const o of ds) if (completos.size < MAX_COMPLETOS && !completos.has(o.x) && o.d <= corte * 0.85 + 1e-6) completos.add(o.x); }
  for (const rv of rivals) {
    const { r, m, imp, bub } = rv;
    if (r.eliminado) { m.visible = imp.visible = false; bub.visible = false; continue; } // U4
    if (race.state === 'carrera' && modo !== 'arena') { // adelantamientos entre el jugador y el rival
      const d = r.t > player.t; rv.cd -= dt;
      if (rv.delante === true && !d) { player.adelantamientos = (player.adelantamientos || 0) + 1; // QA-55: cuenta siempre, sin cooldown ni distancia
        const ra = actualizarRacha(racha, 'adelanto', race.time); racha = ra.estado; player.mejorRacha = racha.mejor; // W3
        player.spin = Math.min(1, (player.spin || 0) + SPIN_ADELANTO); if (race.time > 4) player.spinPend = (player.spinPend || 0) + estilo(player, 'adelanto'); /* JS2: cada adelantamiento da Spin (compensa el ritmo quitado) */
        if (ra.subio && race.time > 4) { sfx.beep(520 + 140 * racha.nivel, 0.12, 0.2, 'triangle'); } }
      if (rv.delante !== null && d !== rv.delante && rv.cd <= 0 && Math.hypot(r.x - player.x, r.z - player.z) < 25) { rv.cd = 8; if (race.time >= 5 && Math.hypot(r.x - camera.position.x, r.z - camera.position.z) >= 6 && charla.pedir(r.def.id, 1, race.time)) decir(rv, r.def.id, r.def.id === nemId ? FRASES_NEM : undefined); if (d && rv.delante === false && modo === 'campeonato' && !red) camp.nemesis = sumarNem(camp.nemesis, r.def.id, 1); }
      rv.delante = d;
    }
    if (bub.userData.t > 0 && (bub.userData.t -= dt) <= 0) bub.visible = false;
    const dCam = Math.hypot(r.x - camera.position.x, r.z - camera.position.z);
    if (bub.visible && dCam < 13) bub.visible = false; // pegado a la cámara tapa el HUD
    if (bub.visible) bubs.push({ bub, dist: dCam }); // T10/QA-34: tope de 3 más cercanos tras el bucle
    const lejos = !completos.has(rv) || Math.hypot(r.x - camera.position.x, r.z - camera.position.z) > (esBaja() ? 40 : 60); // G1b: LOD (impostor de 2 mallas)
    const pegado = dCam < 5.2 && race.state !== 'cuenta'; /* un rival entre la cámara y el jugador no tapa la vista */ m.visible = !lejos && !r.fx.fantasma && !pegado; imp.visible = lejos && !r.fx.fantasma && !pegado; // J7b: el fantasma se ve solo como dobles de StandFx
     { const vo = lejos ? voltereta(r, dt) : null; imp.position.set(r.x, r.y + r.suelo + yRampa(r) + (vo?.sube || 0), r.z); imp.rotation.y = r.heading + (vo?.giro || 0) + (r.derVis || 0); imp.rotation.z = -(r.derVis || 0) * 0.35; }
    if (lejos) continue;
    const rt = retroceso(r, dt), vo = voltereta(r, dt); m.position.set(r.x + (rt?.dx || 0), r.y + r.suelo + yRampa(r) + (vo?.sube || 0), r.z + (rt?.dz || 0)); m.rotation.set(0, r.heading + (rt?.giro || 0) + (vo?.giro || 0) + (r.derVis || 0), (vo?.lado || 0) - (r.derVis || 0) * 0.35 - (r.der ? 0 : (r.ai?.giro || 0) * 0.07)); // derrapan y se tumban en las curvas como el jugador
   
    m.userData.ph += dt * (6 + r.speed * 0.5); animateRacer(m, m.userData.ph, r.speed, dt, 0, vmaxDe(r.def), estadoAnim(r)); show?.cascos(m, r, false, m.userData.ph);
    m.children[m.children.length - 1].visible = Math.hypot(r.x - camera.position.x, r.z - camera.position.z) > 14 && (m.children[m.children.length - 1].userData.nem || Math.hypot(r.x - player.x, r.z - player.z) < 60);
  }
  if (esBaja()) for (const b of topeVisibles(bubs, 3).ocultos) b.bub.visible = false;
  { // T1: etiquetas de nombre sin solaparse (proyección a pantalla; sube la más lejana o la oculta)
    const it = [], tg = [], W = innerWidth, H = innerHeight, v = new THREE.Vector3();
    for (const { r, m } of rivals) { const t = m.children[m.children.length - 1]; if (!m.visible || !t.visible) continue; t.position.y = 5; v.set(r.x, r.y + r.suelo + 5, r.z).project(camera); if (v.z > 1) continue; it.push({ x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, w: 90, h: 18, dist: Math.hypot(r.x - camera.position.x, r.z - camera.position.z) }); tg.push(t); }
    const pos = colocarEtiquetas(it), wpp = 2 * Math.tan(camera.fov * Math.PI / 360) / H;
    const salida = race.state === 'cuenta' || race.time < 2, orden3 = it.map((_, i) => i).sort((a, b) => it[a].dist - it[b].dist).slice(0, salida || esBaja() ? 3 : 5); // T10/V13: tope de etiquetas (3 en baja o en la salida)
    pos.forEach((p, i) => { if (salida && !tg[i].userData.nem) p.oculta = true; else if (!orden3.includes(i) && !tg[i].userData.nem) p.oculta = true; tg[i].visible = !p.oculta; tg[i].position.y = 5 + p.dy * wpp * it[i].dist; });
  }
  rider.visible = !player.fx.fantasma; const rtp = retroceso(player, dt), vop = voltereta(player, dt); rider.position.set(player.x + (rtp?.dx || 0), player.y + (player.suelo || 0) + yRampa(player) + (vop?.sube || 0), player.z + (rtp?.dz || 0)); rider.rotation.y = player.heading + (vop?.giro || 0) + (player.giroVis || 0) + (player.derVis || 0) + (rtp?.giro || 0); rider.rotation.z = -(player.derVis || 0) * 0.35 - (player.der ? 0 : giroSuave * 0.07);
  sprintK += ((player.sprinting ? 1 : 0) - sprintK) * 0.08;
  if (!orbita) { camYaw *= Math.max(0, 1 - dt * 6); camPitch *= Math.max(0, 1 - dt * 6); }
  { const vivo = !opts.reducirDestellos; tiron += ((player.turbo && vivo ? 0.5 + 0.45 * player.turbo.nivel : 0) - tiron) * Math.min(1, dt * (player.turbo ? 5 : 2.2)); alabeo += ((vivo ? giroSuave * 0.03 + (player.derVis || 0) * 0.12 : 0) - alabeo) * Math.min(1, dt * 7); } // el turbo deja la cámara atrás un instante y las curvas la tumban
  const vk = Math.min(1, Math.max(0, player.speed) / player.maxSpeed(true)), pc = paramsCamara(opts.camara, vk, sprintK), estrecha = Math.max(0, Math.min(1, (1.15 - camera.aspect) / 0.7)), dist = (pc.dist + tiron) * (1 + 0.32 * estrecha), /* móvil en vertical: cámara más lejos y abierta */ ya = player.heading + camYaw + Math.PI, hzd = Math.cos(camPitch) * dist;
  back.set(Math.sin(ya) * hzd, pc.alto * (1 + 0.3 * estrecha) + Math.sin(camPitch) * dist * 1.2, Math.cos(ya) * hzd);
  let duelK = 0, duelX = 0, duelZ = 0; if (arena && rivals[0]) { const rv = rivals[0].r, dd = Math.hypot(rv.x - player.x, rv.z - player.z); if (dd < 40) { duelK = 0.3; duelX = rv.x - player.x; duelZ = rv.z - player.z; back.multiplyScalar(1.1); } } // X3: cámara de duelo: mira hacia el rival y se aleja un 10 %
  player.aim = orbita || Math.abs(camYaw) > 0.05 ? player.heading + camYaw : undefined; // al orbitar se apunta hacia la cámara
  phase += dt * (6 + player.speed * 0.5); animateRacer(rider, phase, player.speed, dt, input.giro, vmaxDe(player.def), estadoAnim(player)); show.cascos(rider, player, true, phase);
  giroSuave += (input.giro * Math.min(1, player.speed / 18) - giroSuave) * Math.min(1, dt * 6); { const lat = -giroSuave * 0.9 - (player.derVis || 0) * 1.7; back.x += Math.cos(player.heading) * lat; back.z -= Math.sin(player.heading) * lat; } // la cámara se abre hacia fuera en las curvas: se ve adónde vas
  camera.position.lerp(target.copy(rider.position).add(back), 1 - Math.pow(1 - pc.seguir, dt * 60)); // W1: sin lag a alta velocidad
  camera.fov += (pc.fov + 9 * estrecha + fovVuelo + (opts.reducirDestellos ? 0 : (player.turbo ? 7 : 0) + show.fov) - (fovPunch > 0 && !opts.reducirDestellos ? 6 : 0) - camera.fov) * 0.08; camera.near = vuelo > 0 || pres > 0 || player.finished || cine.t > 0 || camCine || arena ? 0.3 : 2.3; /* en carrera, lo que se cuela entre la cámara y el jinete no tapa la vista */ camera.updateProjectionMatrix();
  if ((player.tropiezo || 0) > 0.5 && tropPrev <= 0.5) { racha = actualizarRacha(racha, "golpe", race.time).estado; if (!opts.reducirDestellos) shake = 0.4; } tropPrev = player.tropiezo || 0; // W3: tropiezo rompe la racha
  shake = opts.reducirDestellos ? 0 : Math.max(0, shake - dt); const sj = shake * 1.6 + show.trauma * show.trauma * 1.5;
  if (relieve) { let y = Math.max(camera.position.y, alt(camera.position.x, camera.position.z) + 1.5); const py = player.suelo + player.y + 1; for (const k of [0.2, 0.4, 0.6, 0.78, 0.9]) y = Math.max(y, (alt(camera.position.x + (player.x - camera.position.x) * k, camera.position.z + (player.z - camera.position.z) * k) + 0.35 - py * k) / (1 - k)); camera.position.y = Math.min(y, py + 14); if (show.dentro > 0.05) camera.position.y = Math.min(camera.position.y, player.suelo + 5.4 + 9 * (1 - show.dentro)); /* en los túneles la cámara no se sale por el techo */ }
  for (const o of track.decorGrande || []) { const dx = camera.position.x - o.x, dz = camera.position.z - o.z, d = Math.hypot(dx, dz), m = o.r * 1.2 + 1; if (d < m && d > 0.01) { const vx = player.x - camera.position.x, vz = player.z - camera.position.z, l = Math.hypot(vx, vz) || 1, f = Math.min(l - 3.5, m - d + 1); camera.position.x += vx / l * f; camera.position.z += vz / l * f; } } // ni la cámara dentro de una mesa o un granero // la loma que queda detrás no tapa al jinete // M1b2: la cámara no se mete en las colinas
  const ade = duelK ? 0 : 7, ax = Math.sin(player.heading) * ade, az = Math.cos(player.heading) * ade; // mira algo por delante del caballo: más horizonte y menos grupa
  camera.lookAt(player.x + ax + duelX * duelK + (Math.random() - 0.5) * sj, 2.9 + player.suelo + (player.y || 0) * 0.35 + (Math.random() - 0.5) * sj, player.z + az + duelZ * duelK + (Math.random() - 0.5) * sj); if (alabeo) camera.rotateZ(alabeo);
  if (cine.t > 0.27) { // definitivo: la cámara se planta delante, baja y de tres cuartos, mientras el tiempo casi se para
    const h = player.heading + 2.45, y0 = player.suelo + (player.y || 0), cx = player.x + Math.sin(h) * 6.2, cz = player.z + Math.cos(h) * 6.2; camera.position.set(cx, Math.max(y0 + 1.7, alt(cx, cz) + 0.9), cz); camera.lookAt(player.x, y0 + 2.7, player.z); camCine = 1;
  } else if (camCine) { camCine = 0; camera.position.copy(rider.position).add(back); camera.lookAt(player.x + ax, 2.9 + player.suelo, player.z + az); } // corte seco detrás del jinete mientras la franja aún tapa
  if (vuelo > 0) { // vuelo de cámara sobre las gradas y la parrilla antes de la cuenta atrás (cualquier tecla lo salta)
    vuelo -= dt0; const k = Math.min(1, Math.max(0, 1 - vuelo / 3.4)), e = k * k * (3 - 2 * k), P = VUELO, i = Math.min(P.length - 2, Math.floor(e * (P.length - 1))), u = e * (P.length - 1) - i, L = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u), q = [Math.max(0, i - 1), i, i + 1, Math.min(P.length - 1, i + 2)].map(j => P[j]), v = [0, 1, 2, 3, 4, 5].map(j => L(q[0][j], q[1][j], q[2][j], q[3][j]));
    camera.position.set(player.x + v[0], player.suelo + v[1], player.z + v[2]); camera.lookAt(player.x + v[3], player.suelo + v[4], player.z + v[5]); if (vuelo <= 0) terminaVuelo();
  } else if (player.finished && tFin < 60) { // llegada: la cámara rodea al jinete con las gradas y los fuegos detrás
    const q = Math.min(1, tFin / 1.25), a = Math.PI * (0.72 - 0.63 * q * q * (3 - 2 * q)) + Math.max(0, tFin - 1.25) * -0.07, y0 = player.suelo + (player.y || 0); let d = 8.5 + q * 1.5; const mg = stage.decor === 'ciudad' ? 1.2 : 3; while (d > 6 && (relieve?.muro(player.x + Math.sin(a) * (d + mg), player.z + Math.cos(a) * (d + mg)))) d -= 0.5; const cx = player.x + Math.sin(a) * d, cz = player.z + Math.cos(a) * d; target.set(cx, Math.max(y0 + 2.5 - q * 0.5, alt(cx, cz) + 1.2), cz); camera.position.lerp(target, Math.min(1, dt0 * 7)); camera.lookAt(player.x, y0 + 2.9, player.z);
  }
  if (pres > 0 && vuelo <= 0) { // S2: 4 tarjetas de 0.8 s (3 rivales + jugador), cámara con lerp; cualquier tecla salta
    pres -= dt0; const k = Math.min(presLista.length - 1, Math.floor((1 - Math.max(0, pres) / 3.2) * presLista.length)), o = presLista[k] || player;
    if (k !== presK) { presK = k; const st = o.def.stand ? STANDS[o.def.stand] : null, col = st?.visual ? '#' + st.visual.color.toString(16).padStart(6, '0') : '#ffd34a'; const esNem = o.def.id === nemId; presCard.style.borderColor = esNem ? '#ff4040' : col; presCard.style.display = 'block'; presCard.innerHTML = (esNem ? '<small style="font-size:14px;color:#ff6060">☠ TU NÉMESIS</small><br>' : '') + o.def.nombre + '<br><small style="font-size:14px">' + (o.def.dorsal || '') + ' · ' + (st ? st.nombre : String(o.def.tecnica || '').replace(/_/g, ' ')) + '</small>'; }
    target.set(o.x + 7 * Math.cos(o.heading), 5 + o.suelo, o.z - 7 * Math.sin(o.heading)); camera.position.lerp(target, 0.15); presLook.lerp(target.set(o.x, 2 + o.suelo, o.z), 0.25); camera.lookAt(presLook);
    hud.mira.style.display = 'none'; for (const rv of rivals) rv.bub.visible = false;
    if (pres <= 0) { presCard.style.display = 'none'; hud.mira.style.display = ''; }
  } else if (presCard.style.display !== 'none') { presCard.style.display = 'none'; hud.mira.style.display = ''; }
  sea.position.y = 0.02 + Math.sin(clock.elapsedTime * 1.5) * 0.05;
  arranqueEl.style.opacity = race.state === 'cuenta' && pres <= 0 && vuelo <= 0 && modo !== 'arena' ? 1 : 0; // JS8: banda de controles durante la cuenta atrás
  const cnt = race.state === 'cuenta' ? Math.ceil(race.count) : 0;
  if (cnt !== lastCnt) { if (cnt > 0) sfx.evento('cuenta'); else if (!yaHecho) { sfx.evento('ya'); yaHecho = true; if (gradas && modo !== 'arena') for (const s of [-1, 1]) vfx.confeti(s * 27, alt(s * 27, 14) + 9, 14, 60, -s, -0.4, 17); } lastCnt = cnt; }
  if (player.finished && metaHecho) { if (tFin > 1.6 && sfx.musica.tema !== 'fin' && modo !== 'arena') sfx.musica.iniciar('fin'); // fuegos y confeti mientras dure la celebración
    tFin += dt0; if (hud.espera > 0 && (hud.espera -= dt0) <= 0) hud.espera = 0; if (!(hud.espera > 0)) { cine.llegada(null); document.body.classList.remove('llegada'); hud.el.classList.remove('llegada'); }
    if ((tCohete -= dt0) <= 0 && tFin < 25 && modo !== 'arena') { tCohete = (tFin < 5 ? 0.32 : 1.1) * (0.7 + Math.random() * 0.6) * (opts.reducirDestellos ? 2.5 : 1); const M = track.meta, c = COHETES[Math.random() * 6 | 0]; vfx.fuego(M.x + (Math.random() - 0.5) * 110, alt(M.x, M.z) + 34 + Math.random() * 30, M.z + 20 - Math.random() * 95, c[0], c[1], 0.8 + Math.random() * 0.5); if (tFin < 12) sfx.poder('cohete', 0.55); }
  }
  if (player.finished && !metaHecho) { metaHecho = true; { const po = race.position(player), M = track.meta; tFin = 0; tCohete = 0.2; cine.cortar(); charla.reset(); if (modo !== 'arena' && modo !== 'jefes') { hud.espera = 3.4; hud.el.classList.add('llegada'); document.body.classList.add('llegada'); cine.llegada(po, race.racers.length > 1 ? (po === 1 ? 'Primero en ' + stage.nombre.replace(/^Etapa \d+: /, '') : po <= 3 ? '¡Al podio!' : 'de ' + race.racers.length) : ''); for (const s of [-1, 1]) vfx.confeti(M.x + s * 14, alt(M.x + s * 14, M.z) + 3, M.z + 4, 90, -s * 0.8, -0.3, 24); } if (po <= 3) post.impacto(0xffc93c, opts.reducirDestellos ? 0 : 0.8); } if (fantMejor) { const d = player.time - fantMejor.t; aviso((d >= 0 ? 'Fantasma +' : 'Fantasma −') + Math.abs(d).toFixed(1) + ' s', 2); } /* DD2 */ if (tutEst) { try { guardarPerfil({ ...leerPerfil(), tutorialHecho: true }); } catch {} for (const x of rivals) x.r.ai.dif /= 0.7; tutEst = null; consejoEl.style.opacity = 0; } /* CC5: acabar la carrera cierra el tutorial */ guardarFantasma(); sfx.evento('meta'); celeb?.celebrar(true); const mejor = mejorTiempo(leerRecords(), modo, store.get('sbrDif'), camp.etapaActual + 1)?.t; if ((modo === 'campeonato' || modo === 'contrarreloj') && (mejor === undefined || player.time < mejor)) recordT = setTimeout(() => aviso('¡RÉCORD!'), 700); }
  if (player.stamina < 0.2 && lastStam >= 0.2) sfx.evento('cansancio');
  lastStam = player.stamina;
  if (race.state === 'carrera' && !tutEst) SPRINT_T.forEach((T, i) => { const pp = track.sinCamino ? player.z / stage.largo : player.t; if (!avisoSprint[i] && pp >= T - 300 / track.length && pp < T) { avisoSprint[i] = true; aviso('SPRINT a 300 m', 1); } }); // V4
  if (retos.length && race.state === 'carrera') frameRetos(dt);
  if (race.state === 'carrera' && !paused && santoListo(race, player)) activarSanto(race, player); // JS9: el Poder Santo se activa solo al juntar la 3.ª parte
  if (race.elim && race.state === 'carrera') { // U4: «Vivos N/total» y aviso de peligro
    const vivos = race.racers.filter(x => !x.eliminado), lider = Math.max(...vivos.map(x => (x.finished ? 1 : x.t))), sig = CONTROLES[race.elim.siguiente];
    vivosEl.textContent = 'Vivos ' + vivos.length + '/' + race.racers.length;
    const ult2 = vivos.filter(x => !x.finished).sort((a, b) => a.t - b.t).slice(0, 2);
    if (sig !== undefined && ult2.includes(player) && sig - lider < 0.03 && now2() - lastAviso > 2) { aviso('¡PELIGRO! Eres de los últimos', 2); lastAviso = now2(); }
  }
  if (race.state === 'carrera' && !player.finished && modo !== 'contrarreloj') { // T6: duelo final
    const dd = detectarDuelo(duelo, dt, player, race.racers.filter(r => r !== player && !r.eliminado));
    duelo = dd.estado;
    if (dd.inicio) { aviso('¡DUELO!', 2); sfx.musica.intenso = true; sfx.beep(880, 0.15, 0.2, 'sawtooth'); }
  }
  if (race.state !== 'carrera' && !player.finished && sfx.musica.intenso) { sfx.musica.intenso = false; duelo = { ...duelo, activo: false }; }
  if (player.finished && duelo.activo) { const rd = resolverDuelo(duelo, player.time, race.racers.filter(r => r !== player && !r.eliminado)); duelo = rd.estado; sfx.musica.intenso = false; if (rd.gana) { player.spin = Math.min(1, (player.spin || 0) + 0.2); aviso('¡DUELO GANADO! +Spin', 2); } }
  if (race.state === 'carrera' && !player.finished) {
    { const mm = rec.update(dt, player, track, input.acel) || ''; msg.textContent = modo === 'arena' ? '' : esTactil ? mm.replace(/[.!]? ?Pulsa R$/, '!') : mm; }
    const atasco = debeRecolocar(player, input.acel, dt); if (atasco) feedback('recolocar', { beep: (...a) => sfx.beep(...a), aviso: t => aviso(t, 2) }); // JS10: recolocación automática
    if (resetPulse || atasco) { recolocar(player, track); racha = actualizarRacha(racha, "golpe", race.time).estado; // QA-98: respawn rompe la racha
      { const sp0 = player.spin; race.stands.add(player, { tipo: 'stun', restante: 1.5 }); player.spin = sp0; } rec.reset(); }
  } else msg.textContent = '';
  resetPulse = false;
  fpsMed += (1 / Math.max(dt0, 1e-3) - fpsMed) * 0.05; // media móvil de FPS
  if (opts.calidad === 'auto' && race.state === 'carrera' && race.time > 3 && !cine.activo && post.nivel && decidirCalidad(calPost, fpsMed * (esTactil && opts.ahorro !== false && !DEBUG_SIN_TOPE ? 60 / TOPE_FPS.carrera : 1), dt0, 45, 2.5)) { topeAcabado = post.nivel - 1; calPost = { bajo: 0, hecho: false }; fpsMed = 60; try { sessionStorage.setItem('sbrAcabado', String(topeAcabado)); } catch {} aplicarOpciones(); }
  else if (esTactil && opts.calidad === 'auto' && !bajaAuto && race.state === 'carrera' && pres <= 0) { const px = pasoResolucion(resEst, fpsMed * (opts.ahorro !== false && !DEBUG_SIN_TOPE ? 60 / TOPE_FPS.carrera : 1), dt0); if (px !== null) { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, px)); renderer.setSize(innerWidth, innerHeight); } } // CC6: primero baja la resolución (2 → 1.5 → 1.25 → 1)
  if (opts.calidad === 'auto' && race.state === 'carrera' && pres <= 0 && (!esTactil || resEst.nivel >= NIVELES_RESOLUCION.length - 1) && decidirCalidad(calEst, fpsMed * (esTactil && opts.ahorro !== false && !DEBUG_SIN_TOPE ? 60 / TOPE_FPS.carrera : 1), dt0)) { if (!mediaAuto) { mediaAuto = true; calEst = { bajo: 0, hecho: false }; aplicarOpciones(); } /* primer escalón: solo se quitan las sombras; hierba y decorado siguen */ else { bajaAuto = true; try { sessionStorage.setItem('sbrBajaAuto', '1'); } catch {} aplicarOpciones(); aviso('Calidad reducida para ir más fluido'); } }
  if (DEBUG) { window.__perf = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; renderer.info.reset(); /* BB4: autoReset=false: se lee y se pone a cero una vez por frame (suma todas las render() del frame anterior) */ fpsN++; fpsT += dt; if (fpsT >= 0.5) { dbg.textContent = `${Math.round(fpsN / fpsT)} FPS · ${window.__perf.calls} draw calls · ${window.__perf.tris} tris`; fpsN = 0; fpsT = 0; } }
  sfx.update(player.speed, race.state === 'carrera' && !paused, race.stands.nPlayer, player.t, stage.id);
  ambiente.update(dt, player.speed, race.state === 'carrera' && !paused && !replay && !player.finished); // BB7
  { // DD8: la música acompaña: ducking en avisos grandes, arpegio final y acorde al ponerse 1.º
    sfx.musica.contexto({ progreso: player.t, rapida: modo === 'rapida', aviso: !!(hud.shout.textContent || avisoEl.style.opacity === '1') });
    const primero = race.state === 'carrera' && race.time > 5 && race.racers.every(x => x === player || x.eliminado || x.t <= player.t);
    if (primero && !eraPrimero && race.time - ultPrimero > 12) { ultPrimero = race.time; sfx.musica.evento('primero'); } eraPrimero = primero;
  }
  dustAcc += dt; if (dustAcc > 0.05) { dustAcc = 0; for (const { r } of rivals) if ((r.speed > 8 || (r.terreno?.tipo === 'agua' && r.speed > 4)) && Math.random() < 0.3) polvo(r); }
  track.monumento?.userData.update(performance.now() / 1000);
  celeb?.update(dt, performance.now() / 1000);
  for (const p of race.partes) if (p.dueño === player && !p.album && modo !== 'contrarreloj') { p.album = true; const ra = registrarParte(leerPerfil(), stage.id, p.poder); if (ra.nueva) { guardarPerfil(ra.perfil); aviso('ÁLBUM: ' + p.poder.toUpperCase() + ' registrado' + (ra.premio ? ' · ¡ÁLBUM COMPLETO! +$' + ra.premio : ''), 2); } } // W4
  race.partes.forEach((p, i) => { const m = partesMesh[i]; if (!m) return; m.visible = !p.dueño; m.rotation.y += dt * 2; m.position.y = alt(m.position.x, m.position.z) + 2.2 + Math.sin(performance.now() / 400 + i) * 0.3; if (p.dueño === player && !p.avisada) { p.avisada = true; aviso('¡PARTE DEL CADÁVER SANTO!'); } });
  if (track.sinCamino && race.state === 'carrera' && !player.finished) { const mc = mejorCruce(track, player.x, player.z, player.heading); if (mc && !mc.banda.avisada) { mc.banda.avisada = true; cruceT = 3.5; cruceBanda = mc.banda; } } // N4c/CC2: UNA línea pequeña con el mejor cruce (se actualiza mientras dura)
  if (chicoT > 0) { chicoT -= dt; cruceEl.textContent = chicoTxt; cruceEl.style.opacity = hud.cnt.textContent ? 0 : 1; } else if (cruceT > 0) { cruceT -= dt; const mc = cruceBanda && mejorCruce(track, player.x, player.z, player.heading); cruceEl.textContent = mc ? textoCruce(mc) : ''; cruceEl.style.opacity = mc && !hud.cnt.textContent && race.state === 'carrera' ? 1 : 0; } else cruceEl.style.opacity = 0;
  if ((player.abrevadero || 0) > abrevAvisado) { abrevAvisado = player.abrevadero; aviso('¡ABREVADERO! +25 resistencia'); } // N4b
  { // F6b: tormenta de arena en el desierto (etapa 2): la niebla se cierra y se tiñe de arena entre t 0.12 y 0.3
    const baja = esBaja(), dentro = stage.id === 2 && player.t > 0.12 && player.t < 0.3, k = Math.min(1, dt * 1.5);
    const noct = semanal?.regla.id === 'nocturna', nTar = noct ? 12 : dentro ? 8 : baja ? NIEBLA[2] : NIEBLA[0], fTar = noct ? 70 : dentro ? 75 : baja ? NIEBLA[3] : NIEBLA[1]; // QA-59
    const enZona = !noct && (race.zonas?.lista || []).some(z => (z.tipo === 'tormentaArena' || z.tipo === 'ventisca') && Math.hypot(player.x - z.x, player.z - z.z) < z.r); // AA3b: niebla local dentro de la tormenta/ventisca
    const nT = enZona ? Math.min(nTar, 14) : nTar, fT = enZona ? Math.min(fTar, 85) : fTar;
    scene.fog.near += (nT - scene.fog.near) * k; scene.fog.far += (fT - scene.fog.far) * k;
    if (stage.id === 2 && dentro && race.state === 'carrera' && !opts.reducirDestellos) player.heading += derivaViento(dt, true, opts.reducirDestellos); // S5: viento lateral de la tormenta (se contrarresta girando)
    if (stage.id === 2) { scene.fog.color.lerp(dentro ? tormentaCol : cieloCol, k); if (dentro && !tormentaAviso) { tormentaAviso = true; aviso('¡TORMENTA DE ARENA!'); } if (!dentro && player.t < 0.1) tormentaAviso = false; if (scene.background?.isColor) scene.background.copy(scene.fog.color); }
  }
  { const j = race.jefe; if (jefeMesh && j) { jefeMesh.visible = j.estado === 'activo'; const y = alt(j.x, j.z); j.sueloVis = y; jefeMesh.position.set(j.x, y + j.y, j.z); jefeMesh.rotation.y = j.heading; if (jefeMesh.visible) { jefeMesh.userData.mover(performance.now() / 1000, dt, j); hudJefe.update(j); } } }
  { const j = race.jefe; if (j?.clones) { // S3: clones translúcidos de D4C (pool de 3)
    for (let q = 0; q < 3; q++) { let m = cloneMeshes[q]; if (!m) { m = cloneMeshes[q] = copiaD4c(); m.visible = false; scene.add(m); } const k = j.clones[q]; m.visible = !!k && j.estado === 'activo' && race.state === 'carrera'; if (k) { m.position.set(k.x, alt(k.x, k.z), k.z); m.rotation.y = Math.atan2(player.x - k.x, player.z - k.z); } } } }
  escudo.visible = !!player.cb.bloqueo; if (escudo.visible) { escudo.position.set(player.x + Math.sin(player.heading) * 2.2, player.y + player.suelo + 2.2, player.z + Math.cos(player.heading) * 2.2); escudo.rotation.y = player.heading; }
  if (race.state === 'carrera') avisoProyectil(dt); else alertaEl.style.opacity = 0;
  if (player.draft && player.speed > 5 && !opts.reducirDestellos && Math.random() < 0.5) viento.emit(player.x, player.z, player.heading, 1.2 + player.suelo + Math.random() * 2, (Math.random() - 0.5) * 3.5);
  if (lluviaFx) { const kT = 1 - suave(0.4, 0.54, player.z / (stage.largo || track.length)); ambiente.lluvia = kT; show.atm.clima(kT); if (race.state === 'carrera') track.clima = kT > 0.5 ? { lluvia: true } : null; /* al escampar, el suelo se seca y se corre más */ scene.fog.color.setHex(TORMENTA.bajo).lerp(cieloLimpio, 1 - kT); if (show.atm.rayos(dt, opts.reducirDestellos)) sfx.trueno(Math.random()); if (!escampa && kT < 0.5 && race.state === 'carrera') { escampa = true; if (modo !== 'arena') cine.letrero('¡ESCAMPA!', 'Sale el sol'); } lluviaFx.update(dt, camera, alt(player.x, player.z), kT * (1 - show.dentro)); }
  viento.update(dt, camera.position); dust.update(dt, camera.position); chispas.update(dt, camera.position); dustCampo.update(dt, camera.position); splash.update(dt, camera.position);
  if (race.hazards.aviso && race.hazards.avisado !== race.hazards.nAvisos) { race.hazards.avisado = race.hazards.nAvisos; { aviso(race.hazards.aviso === 'estampida' ? '¡ESTAMPIDA!' : race.hazards.aviso === 'tren' ? '¡TREN!' : '¡CARRUAJES!'); if (race.hazards.aviso === 'tren') { sfx.beep(520, 0.5, 0.2, 'sawtooth'); sfx.retardo(() => sfx.beep(390, 0.7, 0.2, 'sawtooth'), 450); } } }
  if (race.momentos?.evento) { const L = LETRERO[race.momentos.evento]; race.momentos.evento = null; cine.letrero(L[0], L[1]); sfx.poder?.('onda', 0.8); sfx.evento('zona_rocas'); if (!opts.reducirDestellos) show.sacudir(0.5); }
  if (!rectaFinal && race.state === 'carrera' && !player.finished && modo !== 'arena' && track.sinCamino && track.meta.z - player.z < 235 && race.time > 10) { rectaFinal = true; cine.letrero('¡RECTA FINAL!', race.racers.length > 1 ? 'Vas ' + race.position(player) + '.º' : ''); sfx.musica.evento('primero'); }
  ventanas?.update(player.x, player.z);
  hf.update(dt, race, player, show.eventos(player), { fin: race.state === 'resultados', tactil: esTactil }); if (arenaFx && race.cosasArena) arenaFx.update(dt, race.cosasArena, vfx); show.update(dt, race, player, rivals.map(x => x.r), player.heading + camYaw, vfx);
  hz?.userData.update?.(race.clock || 0); zonasG?.userData.update?.(race.clock || 0); pintaObjetivo(); fx.camara = camera; fx.update(dt); flash.style.opacity = race.hazards.flash * (opts.reducirDestellos ? 0.3 : 1);
  hud.update(race, player, dt, camera); if (pres > 0 || vuelo > 0) hud.cnt.textContent = ''; pintaAvisos(dt); // Q1: sin «4» de cuenta durante la presentación
  { const pu = gradas ? gradas.update(dt0, player.x, player.z, { cuenta: race.state === 'cuenta', fin: player.finished }) : 0; sfx.publico?.(pu); }
  hp?.update(player, race.state === 'resultados'); blancoSuelo(dt); vfx.subir(dt);
  ultT = race.state === 'carrera' ? Math.max(0, ultT - dt) : 0; post.tinte(paleta[0], ultT > 0 && !opts.reducirDestellos ? 0.34 : 0); post.update(dt0, opts.reducirDestellos || race.state !== 'carrera' ? 0 : (player.turbo ? 0.55 : 0) + (ultT > 0 ? 0.3 : 0) + (cine.activo ? 0.8 : 0));
  pintar();
}
aplicarOpciones();
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
let nCuadro = 0; const primeros = () => { frame(); if (++nCuadro === 2) { window.__listo?.(); renderer.setAnimationLoop(frame); } }; // la pantalla de carga se va cuando ya hay imagen
renderer.setAnimationLoop(primeros); if (DEBUG) document.getElementById('carga')?.remove(); // las pruebas paran el bucle antes del segundo fotograma
