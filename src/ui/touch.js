// Controles táctiles: botones en pantalla que simulan teclas. Solo en dispositivos con pantalla táctil.
export function setupTouch(keys, onStand, onReset, onSalto, onMov, onGolpe, onDash) {
  if (!('ontouchstart' in window) && !(navigator.maxTouchPoints > 0)) return;
  const css = 'position:fixed;z-index:5;width:64px;height:64px;border-radius:50%;border:3px solid #fff;background:#0007;color:#fff;font:bold 22px sans-serif;touch-action:none;user-select:none;';
  const mk = (txt, pos, down, up) => {
    const b = document.createElement('div'); b.textContent = txt; b.style.cssText = css + pos;
    b.addEventListener('touchstart', e => { e.preventDefault(); down(); }, { passive: false });
    b.addEventListener('touchend', e => { e.preventDefault(); up(); }, { passive: false });
    b.addEventListener('touchcancel', up);
    b.style.display = 'flex'; b.style.alignItems = 'center'; b.style.justifyContent = 'center'; document.body.appendChild(b);
  };
  const hold = code => [() => (keys[code] = true), () => (keys[code] = false)];
  mk('◀', 'left:14px;bottom:90px', ...hold('KeyA')); mk('▶', 'left:96px;bottom:90px', ...hold('KeyD'));
  mk('▲', 'right:14px;bottom:100px', ...hold('KeyW')); mk('»', 'right:96px;bottom:100px', ...hold('ShiftLeft'));
  if (onReset) mk('R', 'right:96px;bottom:176px', onReset, () => {});
  if (onSalto) mk('⤒', 'right:14px;bottom:252px', onSalto, () => {});
  if (onMov) { mk('Q', 'right:96px;bottom:252px', () => onMov(1), () => {}); mk('F', 'right:178px;bottom:176px', () => onMov(2), () => {}); }
  if (onMov) { mk('G', 'right:178px;bottom:252px;border-color:#ffd700;color:#ffd700', () => onMov(3), () => {}); }
  if (onGolpe) mk('👊', 'left:14px;bottom:172px', onGolpe, () => {});
  mk('🛡', 'left:96px;bottom:172px', () => (keys.KeyC = true), () => (keys.KeyC = false));
  if (onDash) mk('⇆', 'left:178px;bottom:172px', onDash, () => {});
  mk('E', 'right:14px;bottom:176px', onStand, () => {});
}
