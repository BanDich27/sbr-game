import { ponCss, conDedos } from './marco.js';
import { opts, setOpcion, TECLAS, ACCIONES, nombreTecla, limpiaTeclas } from '../options.js';
// Panel de opciones (accesible con Tab/Enter). onChange se llama tras cada cambio para aplicar en caliente.
export function openOptions(parent, onChange, onClose) {
  ponCss(); const tactil = conDedos(), el = document.createElement('div'); el.id = 'opciones'; el.className = 'pn';
  const si = (id, t, d = '') => `<label><span>${t}${d ? `<small>${d}</small>` : ''}</span><input id="${id}" type="checkbox"></label>`;
  el.innerHTML = `<div class="pc"><h2>Opciones</h2><button class="x" id="o-ok" aria-label="Cerrar">✕</button></div><div class="gr">
<section><h3>Sonido</h3><label>Volumen <input id="o-vol" type="range" min="0" max="1" step="0.05"></label><label>Música <input id="o-mus" type="range" min="0" max="1" step="0.05"></label>${si('o-sil', 'Silencio', tactil ? '' : 'Tecla M')}</section>
<section><h3>Imagen</h3><label>Calidad <select id="o-cal"><option value="auto">Automática</option><option value="alta">Alta</option><option value="baja">Baja (más fluida)</option></select></label><label>Cámara <select id="o-cam"><option value="cerca">Cerca</option><option value="normal">Normal</option><option value="lejos">Lejos</option></select></label>${si('o-cin', 'Efectos de cine', 'Brillo, sol y color. Quítalo si va lento')}${si('o-fla', 'Reducir movimiento y destellos')}</section>
<section><h3>Pantalla</h3><label>Tamaño de los marcadores <input id="o-esc" type="range" min="0.8" max="1.4" step="0.05"></label>${si('o-hud', 'Marcadores grandes')}${si('o-hco', 'Marcadores completos', 'Objetivos, partes…')}${si('o-con', 'Consejos')}${si('o-dal', 'Colores para daltónicos')}</section>
<section ${tactil ? '' : 'hidden'}><h3>Móvil</h3>${si('o-gal', 'Galope automático')}${si('o-vib', 'Vibración')}${si('o-zur', 'Mandos para zurdos', 'Se aplica al recargar')}${si('o-aho', 'Ahorro de batería', '30 imágenes por segundo')}</section>
<section ${tactil ? 'hidden' : ''}><h3>Teclas</h3><div class="te" id="o-teclas"></div></section></div>`;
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
      fs.innerHTML = ''; for (const k of Object.keys(ACCIONES)) { const n = document.createElement('span'), b = document.createElement('button'); n.textContent = ACCIONES[k]; b.className = 'bo' + (espera === k ? '' : ' s'); b.textContent = espera === k ? 'Pulsa una…' : nombreTecla(opts.teclas[k]); b.onclick = () => { espera = k; est.textContent = ''; pinta(); }; fs.append(n, b); }
      const r = document.createElement('button'); r.className = 'bo s'; r.textContent = 'Restablecer'; r.onclick = () => { set('teclas', { ...TECLAS }); espera = null; est.textContent = ''; pinta(); }; fs.append(est, r);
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
  parent.appendChild(el); q('#o-ok').focus(); return el;
}
