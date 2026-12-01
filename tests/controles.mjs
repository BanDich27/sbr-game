// JS1: esquema de controles E/Q/F (Stand) + Espacio + Shift; migración de opciones antiguas.
import { TECLAS, limpiaTeclas } from '../src/options.js'; import { STANDS, TECNICAS } from '../src/data/stands.js'; import { movimientosJugables, qDe } from '../src/stands/standSystem.js';
const fail = m => { console.error('FALLO controles:', m); process.exit(1); };
const v = Object.values(TECLAS); if (v.length !== 5 || new Set(v).size !== 5) fail('5 teclas sin duplicados: ' + v);
if (TECLAS.stand !== 'KeyE' || TECLAS.mov2 !== 'KeyQ' || TECLAS.ult !== 'KeyF' || 'mov3' in TECLAS) fail('E/Q/F esperadas');
const mig = limpiaTeclas({ stand: 'KeyE', mov2: 'KeyQ', mov3: 'KeyF', ult: 'KeyG', salto: 'Space', sprint: 'ShiftLeft' }); if (mig.ult !== 'KeyF' || 'mov3' in mig) fail('migración de G a F: ' + JSON.stringify(mig));
const q = limpiaTeclas({ ult: 'KeyG', mov2: 'KeyF' }); if (new Set(Object.values(q)).size !== 5) fail('choque tras migrar → valores por defecto');
const TABLA = { tusk: 'Agujero giratorio', ball_breaker: 'Rotación curativa', scary_monsters: 'Forma raptor', oh_lonesome_me: 'Lazo', cream_starter: 'Nube de carne', hey_ya: 'Mira esa piedra', twentieth_century_boy: 'Contragolpe', d4c: 'Pasar a otro mundo' };
for (const [id, nombre] of Object.entries(TABLA)) { const ab = STANDS[id], m = movimientosJugables(ab); if (m.length !== 3 || m.some(x => !x)) fail(id + ': 3 movimientos existentes'); if (new Set(m).size !== 3) fail(id + ': movimientos repetidos'); if (m[1].nombre !== nombre) fail(id + ': Q debe ser «' + nombre + '» y es «' + m[1].nombre + '»'); }
for (const [id, ab] of Object.entries({ ...STANDS, ...TECNICAS })) { const m = movimientosJugables(ab); if (m[1] && qDe(ab) !== 1 && qDe(ab) !== 2) fail(id + ': q fuera de rango'); }
console.log('OK: controles E/Q/F y migración de opciones');
{ // JS2: sin minijuego de ritmo; cada adelantamiento da Spin
  const { readFileSync } = await import('node:fs'); const g = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
  if (/Fuera de ritmo|¡RITMO!/.test(g)) fail('queda el minijuego de ritmo en game.js');
  if (!/player\.spin = Math\.min\(1, \(player\.spin \|\| 0\) \+ SPIN_ADELANTO\)/.test(g) || /if \(racha\.nivel > 0\) player\.spin/.test(g)) fail('el adelantamiento debe dar Spin siempre');
  console.log('OK: sin ritmo y con Spin por adelantar');
}
{ // JS3: objetivoAuto
  const { objetivoAuto } = await import('../src/stands/standSystem.js'); const yo = { x: 0, z: 0, heading: 0 }, mk = (x, z) => ({ x, z });
  if (objetivoAuto(yo, [yo]) !== null) fail('sin rivales → recto');
  const d = mk(0, 40), at = mk(0, -20), lejos = mk(0, 200), lado = mk(60, 5), cerca = mk(8, 20);
  if (objetivoAuto(yo, [at, lejos, lado]) !== null) fail('detrás, lejos o de lado → null');
  if (Math.abs(objetivoAuto(yo, [d]) - 0) > 1e-9) fail('delante → rumbo 0');
  const a = objetivoAuto(yo, [d, cerca]); if (Math.abs(a - Math.atan2(8, 20)) > 1e-9) fail('gana el más cercano');
  if (objetivoAuto(yo, [{ ...d, finished: true }]) !== null) fail('ignora a los que ya terminaron');
  console.log('OK: objetivoAuto');
}
