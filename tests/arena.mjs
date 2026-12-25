// W7: asaltos de la Arena de Stands (lógica pura).
import { Arena, ARENA, rachaArena, puntosCirculo, etapaArena, limitarArena, salidasArena } from '../src/race/arena.js';
const fail = m => { console.error('FALLO arena:', m); process.exit(1); };
const J = { id: 'j' }, R = { id: 'r' };
// KO: el jugador gana 2 asaltos por KO → partida terminada con premio
{
  const a = new Arena(J, R); let res = null;
  for (let ronda = 0; ronda < 2; ronda++) {
    for (let i = 0; i < 20 && !res; i++) { a.procesar([{ tipo: 'impacto', racer: R, por: J, melee: true }]); res = a.update(1 / 60); }
    if (!res || res.fin !== 'ko' || res.ganadorAsalto !== J) fail('KO del asalto ' + (ronda + 1));
    if (ronda === 0) { if (res.partidaTerminada) fail('terminó tras 1 asalto'); a.siguienteAsalto(); if (a.vida.get(R) !== ARENA.vida) fail('vida no restaurada'); res = null; }
  }
  if (!res.partidaTerminada || a.ganador !== J || a.premio().dolares !== 300 || a.premio().xp !== 60) fail('premio/ganador');
}
// Tiempo: gana el de más vida; empate no puntúa; el rival gana 2-1
{
  const a = new Arena(J, R), tick = () => { let r = null; for (let i = 0; i < 60 * 61 && !r; i++) r = a.update(1 / 60); return r; };
  a.procesar([{ tipo: 'golpe', racer: J, por: R }]); let r = tick(); if (r.fin !== 'tiempo' || r.ganadorAsalto !== R) fail('asalto por tiempo');
  a.siguienteAsalto(); r = tick(); if (r.ganadorAsalto !== null || r.partidaTerminada) fail('empate no puntúa');
  a.siguienteAsalto(); a.procesar([{ tipo: 'golpe', racer: J, por: R }]); r = tick(); if (!r.partidaTerminada || a.ganador !== R || a.premio().dolares !== 0) fail('victoria del rival');
}
// Ignora daño propio, de terceros y fuera de asalto
{
  const a = new Arena(J, R); a.procesar([{ tipo: 'golpe', racer: J, por: J }, { tipo: 'golpe', racer: { id: 'x' }, por: J }]);
  if (a.vida.get(J) !== ARENA.vida) fail('daño indebido');
}
if (rachaArena(2, true) !== 3 || rachaArena(2, false) !== 0) fail('racha');
{
  const pc = puntosCirculo(); if (pc.length < 8 || pc.some(([x, z]) => Math.abs(Math.hypot(x, z) - ARENA.radio) > 0.5)) fail('círculo');
  const r = { x: 100, z: 0, speed: 10, heading: Math.PI / 2, dirMov: Math.PI / 2 }; if (!limitarArena(r) || Math.hypot(r.x, r.z) > ARENA.radio + 1e-6 || r.speed >= 10) fail('límite');
  const e = etapaArena({ id: 4, puntos: [[0, 0]], rios: [1], abierto: true, relieveFisico: true }); if (e.rios.length || e.abierto || e.puntos.length < 8 || salidasArena().length !== 2) fail('etapaArena');
}
console.log('OK: arena de Stands (asaltos, KO, tiempo, premio)');
// QA: etapas de arena marcadas y sin obstáculos ni decorado en el centro; etapas normales sin marca
{
  const { STAGES } = await import('../src/data/stages.js'), { Track } = await import('../src/race/track.js'), { generarObstaculos } = await import('../src/race/obstacles.js');
  const ea = etapaArena(STAGES[3]), tr = new Track(ea);
  if (ea.arena !== true) fail('etapaArena.arena');
  if (STAGES[3].arena) fail('etapa normal marcada como arena');
  if (generarObstaculos(ea, tr).length) fail('arena con obstáculos');
}
