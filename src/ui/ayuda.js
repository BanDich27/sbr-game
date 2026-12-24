// Panel «Controles» (H12): todas las teclas del juego. Se abre desde el menú y desde la pausa.
import { opts, nombreTecla } from '../options.js';
const T = k => nombreTecla(opts.teclas?.[k] || { stand: 'KeyE', mov2: 'KeyQ', ult: 'KeyF', salto: 'Space', sprint: 'ShiftLeft' }[k]);
const filas = (modo = 'menu') => [
  ['W / ↑', 'Acelerar'], ['A D / ← →', 'Girar'], [T('sprint'), 'Esprintar (gasta resistencia; galopar normal la recupera)'], [T('salto'), 'Saltar (recto)'], ['Girar + ' + T('salto'), 'Derrapar: mantén y suelta = TURBO (azul, naranja, morado)'], ['Salida', 'Pulsa ' + T('salto') + ' justo antes del «¡YA!»'],
  [T('stand'), 'Stand / habilidad 1 (apunta sola al rival más cercano)'], [T('mov2'), 'Habilidad 2'], [T('ult'), 'Definitivo: se carga corriendo bien y acertando poderes'], ['Marca en el suelo', 'Señala al rival al que darías ahora mismo'], ['Derribos', 'Acertar con un poder te da turbo, herraduras y menos recarga; encadénalos'], ['Recargar antes', 'Derrapes, herraduras y derribos acortan la espera de tus poderes'],
  ...(modo === 'arena' ? [['V / clic', 'Golpear'], ['C (mantener)', 'Bloquear'], ['X', 'Dash lateral (A/D) o adelante']] : modo === 'menu' ? [['Arena', 'V golpear · C bloquear · X dash (solo en la Arena)']] : []), ['Clic derecho + ratón', 'Orbitar la cámara'],
  ['Herraduras', 'Cada una sube tu velocidad (máximo 10); chocar te quita algunas'], ['Rebufo', 'Pégate detrás de un rival y sal disparado'], ['Puertas', 'Roja: estrecha, con turbo · Ámbar: intermedia · Verde: ancha y tranquila'], ['Poder Santo', 'Se activa solo al juntar las 3 partes distintas'], ['Roles', '◎ Distancia: apunta de lejos · ✖ Cuerpo a cuerpo: pégate al rival · ⬢ Defensivo: bloquea y devuelve · ✚ Apoyo: cura y ayuda · ↻ Control: cambia el orden'], ['P / Esc', 'Pausa'], ['M', 'Silencio'],
];
export function openControles(parent, modo = 'menu') {
  const d = document.createElement('div');
  d.style.cssText = 'position:absolute;inset:0;z-index:30;background:#000e;color:#fff;font:15px sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:auto;padding:12px';
  d.innerHTML = '<h2 style="margin:0 0 8px;color:#ffd34a">Controles</h2><table style="border-collapse:collapse">' + filas(modo).map(([k, t]) => `<tr><td style="padding:3px 12px;text-align:right"><b style="background:#fff;color:#000;border-radius:4px;padding:1px 6px">${k}</b></td><td style="padding:3px 6px">${t}</td></tr>`).join('') + '</table><button style="margin-top:10px;font:bold 16px sans-serif;padding:6px 24px;cursor:pointer">Cerrar</button>';
  d.dataset.modal = '1';
  d.querySelector('button').onclick = () => d.remove();
  (parent || document.body).appendChild(d);
}
