import { opts } from '../options.js';
// Controles táctiles: botones en pantalla que simulan teclas. Solo en dispositivos con pantalla táctil.
// Z8b: medidas de los botones: ≥ 56 px (≥ 50 px con alto < 500) y hueco de 8 px. Cada botón = [lado 'D'|'I', columna, fila]; `zurdo` espeja los lados.
export const CELDAS_TACTILES = { '◀': ['I', 0, 0], '▶': ['I', 1, 0], '⤒': ['D', 0, 0], '»': ['D', 1, 0], E: ['D', 0, 1], Q: ['D', 1, 1], '★': ['D', 2, 1], '🗺': ['D', 0, 2] }; // JS4: 8 botones de carrera
export const CELDAS_MANUAL = { '▲': ['D', 1, 2] }; // solo con el galope automático desactivado
export const CELDAS_ARENA = { '👊': ['I', 0, 1], '🛡': ['I', 1, 1], '⇆': ['I', 0, 2] }; // solo en la Arena (JS4/JS6)
export const medidaTactil = alto => (alto < 500 ? 50 : 56);
export function cajasTactiles(ancho, alto, zurdo = false, { arena = false, manual = false } = {}) {
  const m = medidaTactil(alto), paso = m + 8;
  return Object.entries({ ...CELDAS_TACTILES, ...(manual ? CELDAS_MANUAL : {}), ...(arena ? CELDAS_ARENA : {}) }).map(([n, [lado, c, r]]) => { const d = (lado === 'D') !== !!zurdo; return { n, x: d ? ancho - 8 - c * paso - m : 8 + c * paso, y: alto - 8 - r * paso - m, w: m, h: m }; });
}
export function setupTouch(keys, onStand, onSalto, onMov, onGolpe, onDash, onSaltoFin = () => {}) { // JS4: sin botones H ni R (Santo y recolocación son automáticos)
  if (!('ontouchstart' in window) && !(navigator.maxTouchPoints > 0)) return;
  const MED = medidaTactil(innerHeight), PASO = MED + 8, css = `position:fixed;z-index:5;box-sizing:border-box;width:${MED}px;height:${MED}px;border-radius:50%;border:3px solid #fff;background:#0007;color:#fff;font:bold 20px sans-serif;touch-action:none;user-select:none;`;
  const mk = (txt, pos, down, up) => {
    const b = document.createElement('div'); b.textContent = txt; b.dataset.touch = '1'; b.style.cssText = css + pos;
    b.addEventListener('touchstart', e => { e.preventDefault(); down(); }, { passive: false });
    b.addEventListener('touchend', e => { e.preventDefault(); up(); }, { passive: false });
    b.addEventListener('touchcancel', up);
    b.style.display = 'flex'; b.style.alignItems = 'center'; b.style.justifyContent = 'center'; document.body.appendChild(b); return b;
  };
  const hold = code => [() => (keys[code] = true), () => (keys[code] = false)];
  // Rejilla de 52 px con 8 px de hueco: derecha 3 columnas × 3 filas; izquierda: giro abajo y combate encima (sin solapes a 360×640)
  const zurdo = !!opts.zurdo, R0 = (c, r) => `right:${8 + c * PASO}px;bottom:${8 + r * PASO}px`, L0 = (c, r) => `left:${8 + c * PASO}px;bottom:${8 + r * PASO}px`, R = zurdo ? L0 : R0, L = zurdo ? R0 : L0; // Z8: «zurdo» espeja el diseño
  document.body.classList.add('tactil'); // BB2
  if (opts.autoGalope !== false) keys.KeyW = true; // Z8: galope automático (el jugador solo gira y usa habilidades)
  mk('◀', L(0, 0), ...hold('KeyA')); mk('▶', L(1, 0), ...hold('KeyD'));
  if (opts.autoGalope === false) mk('▲', R(1, 2), () => (keys.KeyW = true), () => (keys.KeyW = false));
  const bs = mk('»', R(1, 0), () => { keys.ShiftLeft = !keys.ShiftLeft; bs.classList.toggle('activo', keys.ShiftLeft); }, () => {}); bs.id = 'tq-sprint'; // un toque activa el sprint y otro lo apaga: el pulgar queda libre para saltar y derrapar
  if (onSalto) mk('⤒', R(0, 0), onSalto, onSaltoFin).id = 'tq-salto'; // mantener girando = derrape
  mk('E', R(0, 1), onStand, () => {}).id = 'tq-e';
  if (onMov) { mk('Q', R(1, 1), () => onMov(1), () => {}).id = 'tq-q'; mk('★', R(2, 1) + ';border-color:#ffd700;color:#ffd700', () => onMov(3), () => {}); document.body.lastChild.id = 'tq-ult'; document.body.lastChild.style.visibility = 'hidden'; }
  mk('🗺', R(0, 2) + ';font-size:22px', () => dispatchEvent(new KeyboardEvent('keydown', { code: 'Tab', bubbles: true })), () => {}); // QA-39: mapa grande
  // JS4/JS6: combate solo en la Arena (ocultos fuera de ella; game.js llama a mostrarTactilArena)
  if (onGolpe) mk('👊', L(0, 1), onGolpe, () => {});
  mk('🛡', L(1, 1), () => (keys.KeyC = true), () => (keys.KeyC = false));
  if (onDash) mk('⇆', L(0, 2), onDash, () => {});
  document.querySelectorAll('[data-touch]').forEach(b => { if (['👊', '🛡', '⇆'].includes(b.textContent)) { b.dataset.arena = '1'; b.style.display = 'none'; } });
}

// BB2: anillo de recarga en los botones táctiles E/Q (fracción 0-1 de espera restante; 0 = lista). Los círculos del HUD se ocultan en táctil (body.tactil).
export function anilloTactil(id, frac) {
  const b = document.getElementById(id); if (!b) return; const f = Math.max(0, Math.min(1, frac || 0)), v = f > 0.005 ? Math.round(f * 100) / 100 : 0;
  if (b.dataset.anillo === String(v)) return; b.dataset.anillo = String(v);
  b.style.background = v ? `conic-gradient(#ffffff66 ${v * 360}deg, #0007 0)` : '#0007'; b.style.opacity = v ? '0.85' : '1';
}
// El sprint se apaga solo al agotarse (o al acabar): el botón refleja siempre el estado real.
export function sincronizarSprint(keys, agotado) { const b = document.getElementById('tq-sprint'); if (!b) return; if (agotado && keys.ShiftLeft) keys.ShiftLeft = false; b.classList.toggle('activo', !!keys.ShiftLeft); }
export function mostrarTactilArena(on) { document.querySelectorAll('[data-arena]').forEach(b => { b.style.display = on ? 'flex' : 'none'; }); }
