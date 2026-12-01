import { opts } from '../options.js';
// Controles táctiles: botones en pantalla que simulan teclas. Solo en dispositivos con pantalla táctil.
export function setupTouch(keys, onStand, onReset, onSalto, onMov, onGolpe, onDash, onSanto) {
  if (!('ontouchstart' in window) && !(navigator.maxTouchPoints > 0)) return;
  const css = 'position:fixed;z-index:5;box-sizing:border-box;width:52px;height:52px;border-radius:50%;border:3px solid #fff;background:#0007;color:#fff;font:bold 20px sans-serif;touch-action:none;user-select:none;';
  const mk = (txt, pos, down, up) => {
    const b = document.createElement('div'); b.textContent = txt; b.dataset.touch = '1'; b.style.cssText = css + pos;
    b.addEventListener('touchstart', e => { e.preventDefault(); down(); }, { passive: false });
    b.addEventListener('touchend', e => { e.preventDefault(); up(); }, { passive: false });
    b.addEventListener('touchcancel', up);
    b.style.display = 'flex'; b.style.alignItems = 'center'; b.style.justifyContent = 'center'; document.body.appendChild(b);
  };
  const hold = code => [() => (keys[code] = true), () => (keys[code] = false)];
  // Rejilla de 52 px con 8 px de hueco: derecha 3 columnas × 3 filas; izquierda: giro abajo y combate encima (sin solapes a 360×640)
  const zurdo = !!opts.zurdo, R0 = (c, r) => `right:${8 + c * 60}px;bottom:${8 + r * 60}px`, L0 = (c, r) => `left:${8 + c * 60}px;bottom:${8 + r * 60}px`, R = zurdo ? L0 : R0, L = zurdo ? R0 : L0; // Z8: «zurdo» espeja el diseño
  if (opts.autoGalope !== false) keys.KeyW = true; // Z8: galope automático (el jugador solo gira y usa habilidades)
  mk('◀', L(0, 0), ...hold('KeyA')); mk('▶', L(1, 0), ...hold('KeyD'));
  mk('▲', R(0, 0), () => (keys.KeyW = true), () => (keys.KeyW = opts.autoGalope !== false)); mk('»', R(1, 0), ...hold('ShiftLeft'));
  if (onSalto) mk('⤒', R(2, 0), onSalto, () => {});
  mk('E', R(0, 1), onStand, () => {});
  if (onMov) { mk('Q', R(1, 1), () => onMov(1), () => {}); mk('F', R(2, 1), () => onMov(2), () => {}); mk('G', R(0, 2) + ';border-color:#ffd700;color:#ffd700', () => onMov(3), () => {}); document.body.lastChild.id = 'tq-g'; document.body.lastChild.style.visibility = 'hidden'; }
  if (onSanto) mk('H', R(2, 2) + ';border-color:#ffd700;color:#ffd700', onSanto, () => {});
  mk('🗺', R(2, 3) + ';font-size:22px', () => dispatchEvent(new KeyboardEvent('keydown', { code: 'Tab', bubbles: true })), () => {}); // QA-39: mapa grande
  if (onReset) mk('R', R(1, 2), onReset, () => {});
  if (onGolpe) mk('👊', L(0, 1), onGolpe, () => {});
  mk('🛡', L(1, 1), () => (keys.KeyC = true), () => (keys.KeyC = false));
  if (onDash) mk('⇆', L(2, 1), onDash, () => {});
}
