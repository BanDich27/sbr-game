import { factorEtapa } from './dificultadProgresiva.js';
import { qDe } from '../stands/standSystem.js';
import * as THREE from 'three';
import { DIFICULTADES } from '../data/dificultad.js';
import { tomaAtajo } from './atajos.js';
import { construirSuperficies } from './terrain.js';
import { iaDe } from '../data/ia.js';
import { recolocar } from './recovery.js';
import { coordBanda } from './bandas.js';
import { seguirRuta } from './piezas.js';
import { darTurbo } from './flujo.js';
const tmp = new THREE.Vector3(), tan = new THREE.Vector3();
// IA de rivales: sigue la pista con carril propio, ritmo por stats y goma elástica suave.
export function initAi(r, opts = { dificultad: 'normal', etapa: 0 }) {
  const D = DIFICULTADES[opts.dificultad] || DIFICULTADES.normal, [lo, hi] = D.ritmo;
  r.maestria = D.maestria ?? 0; // H2b: maestría del Spin de la IA según dificultad
  r.ai = { carril: (Math.random() - 0.5) * 8, carrilObj: 0, dif: (lo + Math.random() * (hi - lo) + (opts.etapa || 0) * D.rampaEtapa) * (opts.progresivo ? factorEtapa(opts.etapa || 0) : 1), /* JS12 */ giro: 0, nombre: r.def.nombre, D, ruta: Math.random() < 0.4 ? 'atajo' : 'camino', atasco: 0 };
}
// Cada rival tiene sus manías: hasta 150 m de «me gusta más este paso», fijas por carrera. Así el pelotón se reparte por las rutas en vez de ir en fila.
function gusto(r, b, h) { const g = (r.ai.gustos ||= new Map()); let v = g.get(h); if (v === undefined) { v = Math.random() * 150 + (h.ancho <= 12 ? 14 * (1 - r.def.stats.manejo) : 0); g.set(h, v); } return v; }
// Y3b: coste extra de pisar una zona de evento (la IA la rodea, salvo los temerarios: salto siempre / agresividad > 1)
function zonaCoste(race, x, z, P) { if (!race.zonas || P.salto || (P.agresividad || 1) > 1.2) return 0; for (const q of race.zonas.lista) if (Math.hypot(x - q.x, z - q.z) < q.r + 2) return 45; return 0; }
export function aiInput(r, race, player, dt = 1 / 60) {
  const track = race.track, a = r.ai, P = iaDe(r.def.id), D0 = a.D || DIFICULTADES.normal; // V3: personalidad
  a.sesgo ??= (Math.random() - 0.5) * 8; // M2: preferencia personal de ruta en el mapa abierto
  if (Math.random() < 0.01) a.carrilObj = (Math.random() - 0.5) * 8;
  a.carril += (a.carrilObj - a.carril) * 0.02;
  const t2 = Math.min(1, r.t + 25 / track.length);
  track.pointAt(t2, tmp); track.tangentAt(t2, tan);
  let tx = tmp.x - tan.z * a.carril, tz = tmp.z + tan.x * a.carril;
  if (a.ruta === 'atajo') { // en línea recta hacia un punto del camino 150 u por delante (o la meta si está cerca)
    const N = track.pts.length - 1, j = Math.min(N, r.hint + Math.round(150 / (track.length / N)));
    const q = Math.hypot(track.meta.x - r.x, track.meta.z - r.z) < 200 ? track.meta : track.pts[j];
    tx = q.x; tz = q.z;
  }
  { // V5: atajos de riesgo (cuerda que corta una curva, con barro): decisión por atajo según dificultad
    track.atajos ||= (track.superficies ? [] : (construirSuperficies(track.stage, track), track.atajos)); const at = track.atajos.findIndex(q => r.t > q.desde - 0.01 && r.t < q.hasta);
    if (at >= 0) { a.tomar ||= {}; if (a.tomar[at] === undefined) a.tomar[at] = tomaAtajo(D0 === DIFICULTADES.dificil ? 'dificil' : D0 === DIFICULTADES.facil ? 'facil' : 'normal', r.stamina, Math.random()); if (a.tomar[at] && !(a.sinAtajoHasta > r.t)) { tx = track.atajos[at].b.x; tz = track.atajos[at].b.z; } }
  }
  if (a.sinCampo > 0) a.sinCampo -= dt; a.frena = 0;
  const cercaMeta = track.campo && Math.hypot(track.meta.x - r.x, track.meta.z - r.z) < 45;
  if (cercaMeta) { const P = track.pts, N = P.length - 1, ex = P[N].x - P[N - 3].x, ez = P[N].z - P[N - 3].z, l = Math.hypot(ex, ez) || 1; tx = track.meta.x + ex / l * 15; tz = track.meta.z + ez / l * 15; } // M3: junto a la meta, directo a cruzar la línea (las sondas de muro chocaban con el fondo del embudo y daban media vuelta)
  else if (track.campo && (track.sinCamino || (a.ruta !== 'atajo' && !(a.sinCampo > 0)))) { // N1c: sin camino siempre campo de flujo (sin atajo ni objetivo en el eje) // M2: mapa abierto: sigue el campo de distancias (mejor de 9 direcciones a 30 u; las paredes cuentan como ∞)
    const R = track.relieve, C = track.campo; let mejor = null, mc = Infinity;
    if (a.pasillo === undefined) { // Y2: tipo de ruta por corredor (reparto ~40 % directa / 40 % llana / 20 % cima): directa = camino, llana = ±70 u de rodeo, cima = hacia la parte libre más cercana
      let h = 0; for (const ch of r.def.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const k = h % 5; a.tipoRuta = k < 2 ? 'directa' : k < 4 ? 'llana' : 'cima'; a.pasillo = track.sinCamino ? (((h >> 3) % 5) - 2) * 75 : a.tipoRuta === 'llana' ? (h & 8 ? 70 : -70) : 0; // N1c2: sin camino cada corredor prefiere un carril (−150…150) y así reparte los puentes
    }
    // Y2b: si en 8 s no avanza ≥ 0.012 de t, el pasillo se desactiva 12 s (evita dar vueltas a una manzana o a una parte inalcanzable)
    a.pChk ??= { t: r.t, s: 0 }; if ((a.pChk.s += dt) >= 8) { a.sinPasillo = r.t - a.pChk.t < 0.012 ? 12 : 0; a.pChk = { t: r.t, s: 0 }; } if (a.sinPasillo > 0) a.sinPasillo -= dt;
    const pesoPasillo = (r.t > 0.03 && !(a.sinPasillo > 0) ? 0.6 : 0) * Math.max(0, Math.min(1, ((track.stage.embudo ? track.stage.embudo.desde - 0.02 : 0.9) - r.t) / 0.05)); // Y2/N1c: el pasillo se anula antes del embudo (si no, algunos rivales se quedan pegados a la pared) // R1a/Y2: peso más fuerte, se anula entre t 0.85 y 0.9
    const lat = (px, pz) => { const q = track.restante(px, pz, r.hint || 0, true), p0 = track.pts[q.i], p1 = track.pts[Math.min(track.pts.length - 1, q.i + 1)], l = Math.hypot(p1.x - p0.x, p1.z - p0.z) || 1; return ((px - p0.x) * -(p1.z - p0.z) + (pz - p0.z) * (p1.x - p0.x)) / l; };
    const pa = a.tipoRuta === 'cima' ? (race.partes || []).filter(q => !q.dueño && Math.hypot(q.x - r.x, q.z - r.z) < 200).sort((u, v) => Math.hypot(u.x - r.x, u.z - r.z) - Math.hypot(v.x - r.x, v.z - r.z))[0] : null, pasObj = pa ? lat(pa.x, pa.z) : a.pasillo;
    for (let k = -4; k <= 4; k++) { const ang = r.heading + k * 0.35, px = r.x + Math.sin(ang) * 30, pz = r.z + Math.cos(ang) * 30; if (R?.muro(px, pz) || R?.muro(r.x + Math.sin(ang) * 15, r.z + Math.cos(ang) * 15)) continue; const c = C.restante(px, pz) + Math.abs(k) * 4 + (a.sesgo || 0) * k + pesoPasillo * Math.abs(lat(px, pz) - pasObj) + zonaCoste(race, px, pz, P); if (c < mc) { mc = c; mejor = [px, pz]; } }
    if (mejor) { tx = mejor[0]; tz = mejor[1]; }
    if (track.sinCamino) { // N1c: sin camino se sigue el GRADIENTE del campo (centrado en los pasos estrechos); el sesgo de pasillo y la sonda anterior solo deciden cuando el gradiente es casi nulo
      const e = 6, gx = C.restante(r.x + e, r.z) - C.restante(r.x - e, r.z), gz = C.restante(r.x, r.z + e) - C.restante(r.x, r.z - e);
      let bx = -gx, bz = -gz; const bl = Math.hypot(bx, bz);
      if (bl > 0.5) { bx /= bl; bz /= bl; const pp = pesoPasillo > 0 ? Math.max(-1, Math.min(1, (pasObj - (-r.x)) / 40)) * (r.t < 0.38 ? 0.9 : 0) * Math.min(1, pesoPasillo / 0.6) : 0; /* el carril solo reparte a los rivales antes del primer barranco; después manda el gradiente */ bx += -pp; const l2 = Math.hypot(bx, bz) || 1; tx = r.x + bx / l2 * 30; tz = r.z + bz / l2 * 30; }
      { // N3b: al acercarse a una banda con huecos (puente/paso/vado/calle) apunta al CENTRO del hueco (antes de la banda) y lo cruza en línea recta; el gradiente solo decide qué hueco
        let mejorB = null, mejorV = -Infinity;
        for (const b of track.bandas || []) { if (!b.huecos.length) continue; const c = coordBanda(b, r.x, r.z), esp = (b.fondo || b.ancho || 20) / 2; if (c.v > esp + 4 || c.v < -140 || c.v < mejorV) continue; mejorB = { b, c, esp }; mejorV = c.v; }
        if (mejorB) {
          const { b, c, esp } = mejorB; let mh = null, mc = Infinity;
          for (const h of b.huecos) { const px = b.cx + b.dx * h.u + b.nx * (esp + 14), pz = b.cz + b.dz * h.u + b.nz * (esp + 14), cost = Math.hypot(h.u - c.u, c.v) + C.restante(px, pz) + gusto(r, b, h) - (a.huecoFijo === h ? 25 : 0) - (r.stamina < 0.5 && track.abrevaderos?.some(w => w.hueco === h && !w.usados.has(r)) ? 15 : 0); /* N4: compromiso con el hueco elegido (sin oscilar entre dos) */ if (cost < mc) { mc = cost; mh = h; } }
          if (b.saltos?.length && (P.agresividad || 1) > 1.2 && r.speed >= 0.9 * r.maxSpeed(false) && r.stamina > 0.4) for (const sl of b.saltos) { // N4a2: la IA agresiva y rápida prefiere el salto si ahorra recorrido
            const px = b.cx + b.dx * sl.u + b.nx * (esp + 14), pz = b.cz + b.dz * sl.u + b.nz * (esp + 14), cost = Math.hypot(sl.u - c.u, c.v) + C.restante(px, pz) - 50; if (cost < mc) { mc = cost; mh = { tipo: 'salto', u: sl.u, ancho: sl.ancho }; } }
          if (mh) { a.huecoFijo = mh; a.bandaFija = b; }
          if (mh) {
            const err = Math.abs(c.u - mh.u), semi = mh.ancho / 2, cerca = c.v > -esp - 30 && c.v < -esp + 2; // N4b: cerca de la boca y torcido = frena y apunta al centro de la entrada (sin dar media vuelta)
            if (err > Math.max(1.5, semi - 2) && cerca) a.frena = 1;
            const vv = err <= Math.max(1.5, semi - 1.5) ? esp + 14 : cerca ? Math.min(-esp + 3, c.v + 8) : c.v >= -esp + 2 ? esp + 14 : -esp - 14 - Math.min(20, err * 0.6);
            tx = b.cx + b.dx * mh.u + b.nx * vv; tz = b.cz + b.dz * mh.u + b.nz * vv;
            if (c.v < -esp - 30) { const q = seguirRuta(track, r, mh); if (q) { tx = q.x; tz = q.z; } } // por el campo siguen las rutas (saltan vallas y pisan turbos como el jugador)
          }
        } else { const q = seguirRuta(track, r, null); if (q) { tx = q.x; tz = q.z; } }
      }
    }
  }
  if (P.desvioPartes && race.partes && !(a.sinCampo > 0) && !(a.sinDesvio > race.time)) { const pa = race.partes.find(q => !q.dueño && Math.hypot(q.x - r.x, q.z - r.z) < (track.campo ? Math.max(P.desvioPartes, 200) : P.desvioPartes)); if (pa && (!track.relieve || [0.25, 0.5, 0.75, 1].every(k => !track.relieve.muro(r.x + (pa.x - r.x) * k, r.z + (pa.z - r.z) * k)))) { tx = pa.x; tz = pa.z; } } // Pocoloco va a por las partes
  if (r.st?.def?.rol === 'melee' && race.state === 'carrera' && r.st.cd <= 0 && !r.fx.stun) { // J3b: el melee se pega al rival más cercano (< 30 u) cuando tiene el golpe listo
    let mo = null, md = 30; for (const o of race.racers) { if (o === r || o.eliminado || o.finished || (r.bando && o.bando === r.bando)) continue; const dd = Math.hypot(o.x - r.x, o.z - r.z); if (dd < md && (o.t - r.t) * track.length > -3) { md = dd; mo = o; } } // solo rivales por delante o a la par: así nunca se persiguen en círculo
    if (mo && md > 5) { const lim = track.ancho / 2 + 2; track.pointAt(Math.min(1, mo.t), tmp); track.tangentAt(Math.min(1, mo.t), tan); const off = (mo.x - tmp.x) * -tan.z + (mo.z - tmp.z) * tan.x, k = Math.max(-lim, Math.min(lim, off)) - off; tx = mo.x - tan.z * k; tz = mo.z + tan.x * k; } // QA-124: el objetivo se recorta al ancho de la pista
  }
  if (race.arena && race.state === 'carrera') { const o = race.racers.find(q => q !== r); if (o) { tx = o.x; tz = o.z; } } // W7: en la arena el rival va a por su oponente
  if (track.sinCamino && track.relieve?.muro && race.state === 'carrera') { // N4: si el rumbo al objetivo da contra un muro a 9 u, se desvía al lado libre más cercano al rumbo
    const ang = Math.atan2(tx - r.x, tz - r.z), M = track.relieve.muro, libre = an => !M(r.x + Math.sin(an) * 9, r.z + Math.cos(an) * 9) && !M(r.x + Math.sin(an) * 5, r.z + Math.cos(an) * 5);
    if (!libre(ang)) for (const o of [0.35, -0.35, 0.7, -0.7, 1.1, -1.1]) if (libre(ang + o)) { tx = r.x + Math.sin(ang + o) * 30; tz = r.z + Math.cos(ang + o) * 30; break; }
  }
  a.tgt = [tx, tz]; // depuración (tests)
  let d = Math.atan2(tx - r.x, tz - r.z) - r.heading;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  // Evitación: 3 sondas (frente, ±25°) a 12 u contra obstáculos no saltables; gira hacia la sonda libre.
  if (race.rejilla && r.y === 0) {
    const libre = off => { const h = r.heading + off; return !race.rejilla.cerca(r.x + Math.sin(h) * 12, r.z + Math.cos(h) * 12, 1.2).some(o => !o.bajo); };
    if (!libre(0)) { const L = libre(0.44), R = libre(-0.44); d = L ? 0.8 : R ? -0.8 : 0.8; }
  }
  // Atasco: velocidad casi nula 2 s => vuelve al camino.
  a.atasco = r.speed < 1.5 && race.state === 'carrera' ? a.atasco + dt : 0;
  // QA-130: ni terminados, ni eliminados, ni aturdidos cuentan como parados
  a.parado = r.speed < 2 && race.state === 'carrera' && !r.finished && !r.eliminado && !r.fx.stun ? (a.parado || 0) + dt : 0;
  if (track.campo && race.state === 'carrera' && !r.finished && !r.eliminado) { // M3: rebotando contra rocas lejos del camino (se mueve pero no avanza: < 6 u en 4 s) → vuelve al camino
    if (!a.pRef || Math.hypot(r.x - a.pRef.x, r.z - a.pRef.z) > 6) a.pRef = { x: r.x, z: r.z, t: 0 }; else if ((a.pRef.t += dt) > 4) { a.sinDesvio = race.time + 12; recolocar(r, track, a.seguro); a.pRef = null; a.sinCampo = 3; }
  }
  if (track.sinCamino && race.state === 'carrera') { a.tSeg = (a.tSeg || 0) + dt; if (a.tSeg > 0.5 && r.speed > 3 && !track.relieve?.muro(r.x, r.z) && ![[6, 0], [-6, 0], [0, 6], [0, -6]].some(([dx, dz]) => track.relieve?.muro(r.x + dx, r.z + dz)) /* N4: no a menos de 6 u de un muro (el borde del barranco atrapaba) */ && !(race.rejilla?.cerca(r.x, r.z, 5).length)) { a.seguro = { x: r.x, z: r.z }; a.tSeg = 0; } } // N1c: última posición segura
  if (a.parado > 3 && track.campo) { a.sinDesvio = race.time + 12; recolocar(r, track, a.seguro); a.parado = 0; a.sinCampo = 3; } // M2: pegado a una pared > 3 s → vuelve al camino
  if (a.atasco > 2) { a.ruta = 'camino'; a.atasco = 0; a.sinCampo = 4; /* M2: tras un atasco vuelve al camino unos segundos */ a.sinAtajoHasta = r.t + 0.1; } // QA-82: atascada → abandona también el atajo de riesgo
  // QA-68: sin progreso real (rebotes contra obstáculos) durante 3 s => vuelve al camino aunque la velocidad no sea nula
  if (race.state === 'carrera') { if (a.tRef === undefined || r.t - a.tRef > 0.003) { a.tRef = r.t; a.tSin = 0; } else if ((a.tSin += dt) > 3) { a.ruta = 'camino'; a.sinAtajoHasta = r.t + 0.1; a.carrilObj = 0; a.tSin = 0; a.tRef = r.t; } }
  a.giro += (Math.max(-1, Math.min(1, d * 3)) - a.giro) * 0.3;
  if (race.state === 'carrera' && !r.finished) { // derrape de la IA: tras una curva sostenida suelta un turbo según su nivel
    if (Math.abs(a.giro) > 0.45 && r.speed > 14) a.tCurva = (a.tCurva || 0) + dt; else { if (a.tCurva > 0.75 && Math.random() < (D0.standIA ?? 0.6)) darTurbo(r, a.tCurva > 1.5 ? 2 : 1, 'derrape'); a.tCurva = 0; }
  }
  let dif = a.dif;
  const gap = (r.t - player.t) * track.length;
  const D = a.D || DIFICULTADES.normal;
  dif *= 1 - D.goma * 2.2 * Math.max(-1, Math.min(1, gap / 220)); // goma elástica continua: mantiene el pelotón junto (antes solo actuaba a > 150 m y de golpe)
  if (r.t > 0.88) dif *= 1 + D.goma * 0.6; // el último pique
  const target = (a.frena ? Math.min(13, r.maxSpeed(false)) : r.maxSpeed(false)) * dif * (P.cauto && Math.abs(a.giro) > 0.5 ? 0.93 : 1); // Mountain Tim frena en curvas cerradas
  const ahead = race.racers.some(o => o !== r && o.t > r.t && (o.t - r.t) * track.length < 10);
  let sprint = r.stamina > 0.6 && (r.stamina >= 0.35 || r.t > 0.9) && (r.t > 0.75 || (ahead && (D !== DIFICULTADES.dificil || Math.abs(a.giro) < 0.2)));
  if (P.sprintInicio === false && r.t < 0.35) sprint = false; if (P.remate && r.t > 0.6 && r.stamina > 0.3) sprint = true; // Sandman: corredor de fondo
  const op = race.stands.aiWants(r);
  // Retardo humano (1-4 s) tras salir del cooldown; el escudo reacciona al instante.
  if (!race.stands.ready(r)) a.espera = undefined; else a.espera ??= 1 + Math.random() * 3;
  if (a.espera > 0 && race.state === 'carrera' && r.st.def?.efecto?.tipo !== 'invuln') a.espera -= 1 / 60;
  const quiere = op && !(a.espera > 0 && r.st.def?.efecto?.tipo !== 'invuln') && (a.standOk ??= Math.random() < D.standIA);
  if (!op) a.standOk = undefined;
  // Salto: obstáculo bajo en la sonda frontal a 5-8 u; con `error` salta pronto o no salta.
  let salto = false;
  if (r.y === 0 && race.rejilla) {
    const fx = r.x + Math.sin(r.heading) * 6.5, fz = r.z + Math.cos(r.heading) * 6.5;
    if (race.rejilla.cerca(fx, fz, 1.5).some(o => o.bajo)) {
      if (a.saltoOk === undefined) a.saltoOk = P.salto ? true : Math.random() >= D.error;
    } else a.saltoOk = undefined;
    if (a.saltoOk) { salto = true; a.saltoOk = undefined; }
  }
  if (quiere) { const o = race.stands.rivalAhead(r, 80) || race.stands.rivalAhead(r, 400); if (o) { // puntería con anticipación lineal y error gaussiano (σ por dificultad)
      const dist = Math.hypot(o.x - r.x, o.z - r.z), tv = dist / 60, px = o.x + Math.sin(o.dirMov) * o.speed * tv, pz = o.z + Math.cos(o.dirMov) * o.speed * tv;
      const g = (Math.random() + Math.random() + Math.random() - 1.5) * 2; // ~N(0,1)
      r.aim = Math.atan2(px - r.x, pz - r.z) + g * (D.sigma ?? 0.15);
    } }
  // H1: movimientos 2 y 3 (Q/F): con la espera propia y solo si el slot 0 no se lanza ahora
  let mov = 0; a.movEspera = (a.movEspera ?? 2) - dt;
  if (!quiere && race.state === 'carrera' && a.movEspera <= 0) for (const sl of (r.spin >= 1 && !(P.gastoSpin === false && r.t < 0.7) ? [3, qDe(r.st.def)] : [qDe(r.st.def)])) { // JS5: la IA usa solo E, la Q elegida y la definitiva
    if (!race.stands.aiWants(r, sl) || Math.random() > D.standIA * 0.6) continue;
    mov = sl; a.movEspera = 2 + Math.random() * 3;
    const o = ['projectile', 'melee'].includes((sl === 3 ? r.st.def.definitivo : r.st.def.extra[sl - 1]).efecto.tipo) && (race.stands.rivalAhead(r, 80) || race.stands.rivalAhead(r, 400));
    if (o) { const dist = Math.hypot(o.x - r.x, o.z - r.z), tv = dist / 60; r.aim = Math.atan2(o.x + Math.sin(o.dirMov) * o.speed * tv - r.x, o.z + Math.cos(o.dirMov) * o.speed * tv - r.z) + (Math.random() - 0.5) * (D.sigma ?? 0.15); }
    break;
  }
  // H7: combate ligero. Golpea con probabilidad por segundo si hay rival al alcance; bloquea o esquiva proyectiles cercanos.
  let golpe = false, bloqueo = false, dash = null;
  if (race.state === 'carrera' && race.arena) { // JS6: golpe/bloqueo/dash solo en la Arena
    if (race.stands.enConoMejor(r, 1.2, 5, false) && Math.random() < (D.agresividad ?? 1.5) * (P.agresividad ?? 1) * dt) golpe = true;
    const amenaza = race.stands.proyectiles.some(p => p.owner !== r && Math.hypot(p.x - r.x, p.z - r.z) < 12 && (r.x - p.x) * p.vx + (r.z - p.z) * p.vz > 0);
    if (amenaza && Math.random() > D.error) bloqueo = true;
    else if (amenaza && Math.random() < 0.5 * (1 - D.error)) dash = Math.random() < 0.5 ? -1 : 1;
  }
  if (a.frena) sprint = false;
  return { salto, acel: a.frena && r.speed > target + 3 ? -1 : r.speed < target ? 1 : 0, giro: a.giro * (r.terreno?.tipo === 'hielo' ? 0.7 : 1), sprint, stand: !!quiere, mov, golpe, bloqueo, dash };
}
