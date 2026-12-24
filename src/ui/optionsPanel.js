import { opts, setOpcion, TECLAS, ACCIONES, nombreTecla, limpiaTeclas } from '../options.js';
// Panel de opciones (accesible con Tab/Enter). onChange se llama tras cada cambio para aplicar en caliente.
export function openOptions(parent, onChange, onClose) {
  const el = document.createElement('div'); el.id = 'opciones';
  el.style.cssText = 'position:fixed;inset:0;z-index:20;background:#101820;color:#fff;font:18px sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px';
  el.innerHTML = `<h2>Opciones</h2>
<label>Volumen <input id="o-vol" type="range" min="0" max="1" step="0.05"></label>
<label>Música <input id="o-mus" type="range" min="0" max="1" step="0.05"></label>
<label><input id="o-sil" type="checkbox"> Silencio (M)</label>
<label>Cámara <select id="o-cam"><option value="cerca">Cerca</option><option value="normal">Normal</option><option value="lejos">Lejos</option></select></label>
<label>Calidad <select id="o-cal"><option value="auto">Automática</option><option value="alta">Alta</option><option value="baja">Baja (más fluido)</option></select> <small>(el antialias requiere recargar)</small></label>
<label><input id="o-cin" type="checkbox"> Efectos de cine (brillo, sol y color; quítalo si va lento)</label><label><input id="o-fla" type="checkbox"> Reducir movimiento y destellos</label>
<label><input id="o-zur" type="checkbox"> Zurdo (táctil, se aplica al recargar)</label><label><input id="o-gal" type="checkbox"> Galope automático (táctil)</label><label><input id="o-vib" type="checkbox"> Vibración (táctil)</label>
<label><input id="o-hud" type="checkbox"> HUD grande</label><label><input id="o-hco" type="checkbox"> HUD completo (objetivos, partes…)</label><label><input id="o-aho" type="checkbox"> Ahorro de batería (30 FPS en el móvil)</label>
<label><input id="o-con" type="checkbox"> Mostrar consejos</label>
<label><input id="o-dal" type="checkbox"> Modo daltónico</label>
<label>Tamaño del HUD <input id="o-esc" type="range" min="0.8" max="1.4" step="0.05"></label>
<fieldset id="o-teclas" style="border:1px solid #fff4;font-size:15px"><legend>Teclas</legend></fieldset>
<button id="o-ok" style="font:bold 18px sans-serif;padding:8px 24px;cursor:pointer">Cerrar</button>`;
  const q = s => el.querySelector(s);
  q('#o-vol').value = opts.volumen; q('#o-mus').value = opts.musica ?? 0.5; q('#o-sil').checked = opts.silencio; q('#o-cal').value = opts.calidad; q('#o-cam').value = opts.camara || 'normal'; q('#o-fla').checked = opts.reducirDestellos; q('#o-cin').checked = opts.cine !== false; q('#o-aho').checked = opts.ahorro !== false; q('#o-hco').checked = !!opts.hudCompleto; q('#o-zur').checked = !!opts.zurdo; q('#o-gal').checked = opts.autoGalope !== false; q('#o-vib').checked = opts.vibracion !== false; q('#o-hud').checked = opts.hudGrande; q('#o-con').checked = opts.consejos !== false; q('#o-dal').checked = !!opts.daltonico; q('#o-esc').value = opts.hudEscala ?? 1;
  const set = (k, v) => { setOpcion(k, v); onChange && onChange(k, v); };
  q('#o-cin').onchange = e => set('cine', e.target.checked); q('#o-dal').onchange = e => set('daltonico', e.target.checked); q('#o-esc').oninput = e => set('hudEscala', +e.target.value); q('#o-con').onchange = e => set('consejos', e.target.checked); q('#o-vol').oninput = e => set('volumen', +e.target.value); q('#o-mus').oninput = e => set('musica', +e.target.value); q('#o-sil').onchange = e => set('silencio', e.target.checked);
  q('#o-cal').onchange = e => { try { sessionStorage.removeItem('sbrBajaAuto'); sessionStorage.removeItem('sbrAcabado'); } catch {} set('calidad', e.target.value); }; // QA-35: cambiar la calidad reinicia la bajada automática
  q('#o-zur').onchange = e => set('zurdo', e.target.checked); q('#o-gal').onchange = e => set('autoGalope', e.target.checked); q('#o-vib').onchange = e => set('vibracion', e.target.checked);
  q('#o-fla').onchange = e => set('reducirDestellos', e.target.checked); q('#o-hud').onchange = e => set('hudGrande', e.target.checked); q('#o-hco').onchange = e => set('hudCompleto', e.target.checked); q('#o-aho').onchange = e => set('ahorro', e.target.checked);
  q('#o-cam').onchange = e => set('camara', e.target.value); // W1
  { // T9: remapeo de teclas (clic en la acción y pulsa la tecla nueva; no se permiten repetidas)
    const fs = q('#o-teclas'), est = document.createElement('small'); let espera = null;
    const pinta = () => {
      fs.querySelectorAll('button').forEach(b => b.remove()); fs.querySelectorAll('br').forEach(b => b.remove());
      for (const k of Object.keys(ACCIONES)) { const b = document.createElement('button'); b.textContent = ACCIONES[k] + ': ' + (espera === k ? '…pulsa una tecla' : nombreTecla(opts.teclas[k])); b.style.cssText = 'margin:2px;padding:3px 8px;cursor:pointer'; b.onclick = () => { espera = k; est.textContent = ''; pinta(); }; fs.appendChild(b); }
      const r = document.createElement('button'); r.textContent = 'Restablecer'; r.style.cssText = 'margin:2px;padding:3px 8px;cursor:pointer'; r.onclick = () => { set('teclas', { ...TECLAS }); espera = null; est.textContent = ''; pinta(); }; fs.appendChild(r); fs.appendChild(est);
    };
    el.addEventListener('keydown', e => {
      if (!espera) return; e.preventDefault(); e.stopPropagation();
      if (e.code === 'Escape') { espera = null; pinta(); return; }
      const n = { ...opts.teclas, [espera]: e.code }, v = limpiaTeclas(n);
      if (v[espera] !== e.code) est.textContent = 'Tecla no válida o ya usada'; else { set('teclas', v); espera = null; est.textContent = ''; }
      pinta();
    }, true);
    pinta();
  }
  q('#o-ok').onclick = () => { el.remove(); onClose && onClose(); };
  const css = document.createElement('style'); css.textContent = '#opciones :focus-visible,#pausa :focus-visible{outline:3px solid #ffd800}'; el.appendChild(css);
  parent.appendChild(el); q('#o-ok').focus(); return el;
}
