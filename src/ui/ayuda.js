// Panel «Controles» (H12): cómo se juega, en tres fichas. Se abre desde el menú y desde la pausa. En táctil enseña los botones; en PC, las teclas que tengas puestas.
import { opts, nombreTecla } from '../options.js';
import { ponCss, conDedos } from './marco.js';
const T = k => nombreTecla(opts.teclas?.[k] || { stand: 'KeyE', mov2: 'KeyQ', ult: 'KeyF', salto: 'Space', sprint: 'ShiftLeft' }[k]);
const fichas = (modo, tactil) => { const sal = tactil ? '⤒' : T('salto'), spr = tactil ? '»' : T('sprint'); return [
  ['Montar', [...(tactil ? [['◀ ▶', 'Girar (el caballo galopa solo)']] : [['W', 'Galopar'], ['A D', 'Girar']]), [spr, 'Esprintar: gasta resistencia'], [sal, 'Saltar'], ['Girar + ' + sal, 'Derrapar. Al soltar, turbo: azul, naranja o morado'], [sal + ' al ¡YA!', 'Salida perfecta'], ...(tactil ? [] : [['Clic derecho', 'Mirar alrededor'], ['P', 'Pausa'], ['Tab', 'Mapa'], ['M', 'Silencio']])]],
  ['Poderes', [...(tactil ? [['1.º', 'Tu poder: apunta solo al más cercano'], ['2.º', 'El segundo poder'], ['Grande', 'El definitivo, cuando brille']] : [[T('stand'), 'Tu poder: apunta solo al más cercano'], [T('mov2'), 'El segundo poder'], [T('ult'), 'El definitivo, cuando brille']]), ['★', 'Tu rasgo está siempre activo: míralo al elegir corredor'], ['Derribos', 'Acertar da turbo, herraduras y menos espera'], ['Jefes', 'Dales con poderes o embísteles con turbo'], ...(modo !== 'carrera' && !tactil ? [['V', 'Arena: golpear'], ['C', 'Arena: bloquear'], ['X', 'Arena: esquivar']] : [])]],
  ['En la carrera', [['Herraduras', 'Cada una te hace más rápido. Chocar te quita algunas'], ['Rebufo', 'Pégate detrás de un rival y sales disparado'], ['Vallas y rampas', 'Sáltalas: dan turbo'], ['Géiseres', 'Te lanzan por los aires: gira en el vuelo'], ['Carteles', 'Rojo: atajo estrecho con turbo. Verde: ancho y fácil'], ['Partes del Santo', 'Con tres distintas, poder para toda la etapa']]],
]; };
export function openControles(parent, modo = 'menu') {
  ponCss(); const tactil = conDedos(), d = document.createElement('div'); d.className = 'pn'; d.dataset.modal = '1';
  d.innerHTML = '<div class="pc"><h2>Cómo se juega</h2><button class="x" aria-label="Cerrar">✕</button></div><div class="gr">' + fichas(modo, tactil).map(([n, l]) => `<section><h3>${n}</h3><div class="fi" style="padding-bottom:6px">${l.map(([k, t]) => `<kbd>${k}</kbd><span>${t}</span>`).join('')}</div></section>`).join('') + '</div>';
  const cierra = () => { removeEventListener('keydown', esc); d.remove(); }, esc = e => { if (e.key === 'Escape') cierra(); }; addEventListener('keydown', esc); d.querySelector('.x').onclick = cierra; (parent || document.body).appendChild(d); d.querySelector('.x').focus();
}
