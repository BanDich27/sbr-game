// Partida con amigos: protocolo, salas y carrera entre varios aparatos (sin red de verdad: un canal falso con retardo).
import assert from 'node:assert';
import { Lector, publicar, suscribir, conectar, leePublicado } from '../src/red/mqtt.js';
import { nuevoCodigo, codigoValido, servidorDe, limpiaCodigo } from '../src/red/canal.js';
import { Sala, limpiaE, limpiaNombre, participantes, MAX_JUGADORES } from '../src/red/sala.js';
import { RedCarrera } from '../src/red/carrera.js';
import { elegirRivales } from '../src/race/rapida.js';
import { STAGES } from '../src/data/stages.js';
import { RACERS, getRacer } from '../src/data/racers.js';
import { Track } from '../src/race/track.js';
import { Racer } from '../src/race/racer.js';
import { Race } from '../src/race/race.js';
import { crearRelieve } from '../src/race/relieve.js';
import { crearCampoMeta } from '../src/race/campoMeta.js';
import { initAi, aiInput } from '../src/race/ai.js';
import { preparar } from '../src/race/conductor.js';

{ // MQTT: paquetes partidos en trozos y mensajes largos
  const d = new Uint8Array(300).map((_, i) => i), p = publicar('a/b', d), L = new Lector(), todo = new Uint8Array([...p, ...p]); let out = []; for (let i = 0; i < todo.length; i += 7) out.push(...L.mete(todo.slice(i, i + 7)));
  assert.equal(out.length, 2); assert.equal(out[0].tipo, 3); assert.deepEqual([...leePublicado(out[1].cuerpo).datos], [...d]); assert.equal(conectar('x')[0], 0x10); assert.equal(suscribir('t')[0], 0x82);
}
for (let i = 0; i < 200; i++) { const s = i % 2, c = nuevoCodigo(s, 2); assert(codigoValido(c)); assert.equal(servidorDe(c, 2), s); } assert.equal(limpiaCodigo(' ab-c2x9 '), 'ABC2X');
assert.equal(limpiaNombre('<img src=x>"Ana"'), 'img src=xAna'); assert.equal(limpiaNombre('  '), 'Jinete');
assert.equal(limpiaE({ v: 1, fase: 'sala', partida: 0, jugadores: [{ id: 'a', nombre: 'A', corredor: 'nadie' }] }), null);

// Canal falso: todos oyen a todos con `retardo` segundos
const mundo = { t: 1000, cola: [], socios: [] };
const canal = id => ({ id, enviar(m) { const s = JSON.stringify({ ...m, de: id }); for (const o of mundo.socios) if (o.id !== id && !o.mudo && !this.mudo) mundo.cola.push({ t: mundo.t + 0.06, o, s }); }, cerrar() {} });
const reparte = () => { const l = mundo.cola.filter(q => q.t <= mundo.t); mundo.cola = mundo.cola.filter(q => q.t > mundo.t); for (const q of l) q.o.recibe(JSON.parse(q.s)); };
const socio = (id, corredor, dif = 0) => { const o = { id, reloj: () => mundo.t + dif }; o.canal = canal(id); o.sala = new Sala({ canal: o.canal, id, ficha: { nombre: id, corredor }, reloj: o.reloj }); o.recibe = m => { o.sala.recibe(m); o.red?.recibe(m); }; mundo.socios.push(o); return o; };
const pasa = s => { for (let i = 0; i < s; i++) { for (const o of mundo.socios) if (!o.canal.mudo) o.sala.late(); for (let k = 0; k < 10; k++) { mundo.t += 0.1; reparte(); } } };

const A = socio('ana', 'johnny'), B = socio('beto', 'johnny', 3.7), C = socio('caro', 'gyro', -12);
A.sala.crear({ modo: 'etapa', etapa: 0 }); pasa(3);
assert.equal(C.sala.E.jugadores.length, 3); assert.equal(new Set(A.sala.E.jugadores.map(j => j.corredor)).size, 3, 'dos personas no pueden llevar el mismo jinete'); assert(A.sala.mando() && !B.sala.mando() && !C.sala.mando());
B.sala.pide('gyro'); pasa(2); const deB = A.sala.E.jugadores.find(j => j.id === 'beto').corredor; if (A.sala.E.jugadores.find(j => j.id === 'caro').corredor === 'gyro') assert.notEqual(deB, 'gyro');
B.sala.pide('sandman'); pasa(2); assert.equal(C.sala.E.jugadores.find(j => j.id === 'beto').corredor, 'sandman');
C.sala.cambia(E => { E.cfg.modo = 'rapida'; }); assert.equal(C.sala.E.cfg.modo, 'etapa', 'solo el anfitrión cambia la carrera');
for (let i = 0; i < 9; i++) socio('x' + i, RACERS[i].id); pasa(4); assert.equal(A.sala.E.jugadores.length, MAX_JUGADORES); assert.equal(mundo.socios.at(-1).sala.motivo, 'llena');
for (const o of mundo.socios.splice(3)) { o.canal.enviar({ k: 'adios' }); } pasa(3); assert.equal(A.sala.E.jugadores.length, 3); assert.deepEqual(A.sala.E, B.sala.E);
A.canal.mudo = true; pasa(28); assert(B.sala.mando() || C.sala.mando(), 'si cae el anfitrión hereda otro'); assert(!(B.sala.mando() && C.sala.mando())); A.canal.mudo = false; mundo.socios.forEach(o => o.sala.idos.clear()); pasa(4);
assert.equal(mundo.socios.filter(o => o.sala.mando()).length, 1); assert.deepEqual(A.sala.E, C.sala.E); if (A.sala.E.jugadores.length < 3) pasa(3); assert.equal(B.sala.E.jugadores.length, 3);

// Carrera: tres aparatos, cada uno con su simulación
const manda = mundo.socios.find(o => o.sala.mando()); manda.sala.empezar(20261225); pasa(2); for (const o of mundo.socios) { assert.equal(o.sala.E.fase, 'carrera'); assert.equal(o.sala.E.partida, 1); }
const orden = participantes(A.sala.E, elegirRivales); assert.equal(orden.length, RACERS.length); assert.deepEqual(orden, participantes(C.sala.E, elegirRivales)); assert.equal(participantes({ ...A.sala.E, cfg: { ...A.sala.E.cfg, modo: 'rapida' } }, elegirRivales).length, 6); assert.equal(participantes({ ...A.sala.E, cfg: { ...A.sala.E.cfg, ia: false } }, elegirRivales).length, 3);
for (const o of mundo.socios) {
  const mio = o.sala.E.jugadores.find(j => j.id === o.id).corredor, st = STAGES[0], tr = new Track(st); if (st.abierto && st.relieveFisico) { tr.relieve = crearRelieve(st, tr); tr.campo = crearCampoMeta(st, tr, tr.relieve); }
  const rs = [mio, ...orden.filter(i => i !== mio)].map(i => { const r = new Racer(getRacer(i)); initAi(r, { dificultad: 'normal', etapa: 0 }); return r; }); o.red = new RedCarrera({ sala: o.sala, reloj: o.reloj }); o.race = new Race(tr, rs); o.race.jefe = null; preparar(o.race); o.red.conectar(o.race, orden); o.golpes = 0;
}
const porId = (o, i) => o.race.racers.find(r => r.def.id === i); for (const i of orden) assert(Math.hypot(porId(A, i).x - porId(B, i).x, porId(A, i).z - porId(B, i).z) < 1e-9, 'parrilla igual para todos');
const dt = 1 / 20; let seg = 0, maxErr = 0, sumErr = 0, nErr = 0; const salidas = new Map();
const paso = () => { mundo.t += dt; reparte(); if ((seg += dt) >= 1) { seg = 0; for (const o of mundo.socios) if (!o.canal.mudo) o.red.latido(); }
  for (const o of mundo.socios) { if (o.canal.mudo) continue; o.red.listo(); o.red.antesPaso(); o.race.update(dt, o.race.racers.map(r => (o.race.state === 'cuenta' || r.remoto ? { acel: 0, giro: 0, sprint: false } : aiInput(r, o.race, o.race.racers[0], dt)))); o.red.despuesPaso(); o.race.stands.events.length = 0; if (o.race.state === 'carrera' && !salidas.has(o.id)) salidas.set(o.id, mundo.t); o.red.aplicaFin(); } };
while (salidas.size < 3 && mundo.t < 2000) paso(); const S = [...salidas.values()]; assert(Math.max(...S) - Math.min(...S) < 0.25, 'la salida es a la vez: ' + S);
for (const o of mundo.socios) for (const p of o.sala.E.jugadores) assert.equal(!!porId(o, p.corredor).remoto, p.id !== o.id); assert.equal(mundo.socios.filter(o => orden.slice(3).some(i => !porId(o, i).remoto)).length, 1, 'solo uno mueve a la IA');
const t0 = mundo.t; while (mundo.t < t0 + 25) { paso(); if (mundo.t > t0 + 2) for (const i of orden) { const d = mundo.socios.find(o => !porId(o, i).remoto), r = porId(d, i); for (const o of mundo.socios) if (o !== d && !r.finished) { const e = Math.hypot(porId(o, i).x - r.x, porId(o, i).z - r.z); maxErr = Math.max(maxErr, e); sumErr += e; nErr++; } } }
assert(sumErr / nErr < 1.2, 'los demás se ven donde están: media ' + (sumErr / nErr).toFixed(2)); console.log('  desvío medio ' + (sumErr / nErr).toFixed(2) + ' u, máximo ' + maxErr.toFixed(1) + ' u');
assert(Math.abs(A.race.time - C.race.time) < 0.2 && Math.abs(A.race.time - B.race.time) < 0.2, 'mismo reloj');
{ // un golpe de A sobre B: lo decide A y le llega a B una sola vez
  const a = A.race.racers[0], bEnA = porId(A, B.race.racers[0].def.id), b = B.race.racers[0]; b.gracia = 0; b.st.efectos = []; b.fx.stun = false; b.fx.invuln = false; b.finished = false; bEnA.gracia = 0; bEnA.st.efectos = []; bEnA.fx.invuln = false; const real = B.race.stands.pon; let n = 0; B.race.stands.pon = function (r, e) { if (r === b && e.tipo === 'stun') n++; return real.call(this, r, e); };
  A.red.con(a, () => { assert(A.race.stands.golpeMelee(a, { stun: 0.8, empuje: 3 }, 0, 1, bEnA)); }); for (let i = 0; i < 6 && !n; i++) paso(); assert.equal(n, 1, 'el golpe llega a la víctima'); assert(b.st.efectos.some(e => e.tipo === 'stun')); B.race.stands.pon = real;
  const x = b.x, en = porId(B, a.def.id); b.st.efectos = []; b.gracia = 0; B.red.con(en, () => { B.race.stands.golpeMelee(en, { stun: 0.8, empuje: 3 }, 0, 1, b); }); assert.equal(b.x, x); assert(!b.st.efectos.length, 'la copia del atacante no hace daño por su cuenta');
}
// Se cae quien lleva a la IA: otro la recoge y también a su jinete
const cae = mundo.socios.find(o => !porId(o, orden[5]).remoto); cae.canal.mudo = true; cae.mudo = true; const t1 = mundo.t; while (mundo.t < t1 + 6) paso(); const vivos = mundo.socios.filter(o => o !== cae); assert.equal(vivos.filter(o => !porId(o, orden[5]).remoto).length, 1); assert.equal(vivos.filter(o => !porId(o, cae.race.racers[0].def.id).remoto).length, 1);
const t2 = mundo.t; while (vivos.some(o => !o.red.finAplicado) && mundo.t < t2 + 400) paso();
const tabla = o => o.race.results().map(r => [r.def.id, r.time, r.sprintPts, r.partes]); assert(vivos.every(o => o.red.finAplicado && o.race.state === 'resultados'), 'la carrera se cierra'); assert.deepEqual(tabla(vivos[0]), tabla(vivos[1]), 'la misma clasificación en todos');
console.log('  carrera cerrada a los ' + vivos[0].red.tiempo().toFixed(0) + ' s, gana ' + tabla(vivos[0])[0][0]); console.log('OK: partida con amigos');
