import { opts, setOpcion } from '../options.js';
// Panel de opciones (accesible con Tab/Enter). onChange se llama tras cada cambio para aplicar en caliente.
export function openOptions(parent, onChange, onClose) {
  const el = document.createElement('div'); el.id = 'opciones';
  el.style.cssText = 'position:fixed;inset:0;z-index:20;background:#101820;color:#fff;font:18px sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px';
  el.innerHTML = `<h2>Opciones</h2>
<label>Volumen <input id="o-vol" type="range" min="0" max="1" step="0.05"></label>
<label>Música <input id="o-mus" type="range" min="0" max="1" step="0.05"></label>
<label><input id="o-sil" type="checkbox"> Silencio (M)</label>
<label>Calidad <select id="o-cal"><option value="auto">Automática</option><option value="alta">Alta</option><option value="baja">Baja (más fluido)</option></select> <small>(el antialias requiere recargar)</small></label>
<label><input id="o-fla" type="checkbox"> Reducir destellos</label>
<label><input id="o-hud" type="checkbox"> HUD grande</label>
<label><input id="o-con" type="checkbox"> Mostrar consejos</label>
<label><input id="o-dal" type="checkbox"> Modo daltónico</label>
<label>Tamaño del HUD <input id="o-esc" type="range" min="0.8" max="1.4" step="0.05"></label>
<button id="o-ok" style="font:bold 18px sans-serif;padding:8px 24px;cursor:pointer">Cerrar</button>`;
  const q = s => el.querySelector(s);
  q('#o-vol').value = opts.volumen; q('#o-mus').value = opts.musica ?? 0.5; q('#o-sil').checked = opts.silencio; q('#o-cal').value = opts.calidad; q('#o-fla').checked = opts.reducirDestellos; q('#o-hud').checked = opts.hudGrande; q('#o-con').checked = opts.consejos !== false; q('#o-dal').checked = !!opts.daltonico; q('#o-esc').value = opts.hudEscala ?? 1;
  const set = (k, v) => { setOpcion(k, v); onChange && onChange(k, v); };
  q('#o-dal').onchange = e => set('daltonico', e.target.checked); q('#o-esc').oninput = e => set('hudEscala', +e.target.value); q('#o-con').onchange = e => set('consejos', e.target.checked); q('#o-vol').oninput = e => set('volumen', +e.target.value); q('#o-mus').oninput = e => set('musica', +e.target.value); q('#o-sil').onchange = e => set('silencio', e.target.checked);
  q('#o-cal').onchange = e => set('calidad', e.target.value); q('#o-fla').onchange = e => set('reducirDestellos', e.target.checked); q('#o-hud').onchange = e => set('hudGrande', e.target.checked);
  q('#o-ok').onclick = () => { el.remove(); onClose && onClose(); };
  const css = document.createElement('style'); css.textContent = '#opciones :focus-visible,#pausa :focus-visible{outline:3px solid #ffd800}'; el.appendChild(css);
  parent.appendChild(el); q('#o-ok').focus(); return el;
}
