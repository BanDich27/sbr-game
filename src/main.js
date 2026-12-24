import { getRacer } from './data/racers.js';
import { showMenu } from './ui/menu.js';
import { runGallery } from './render/gallery.js';
import { store, save } from './storage.js';
import { precargarModelos } from './render/modelos.js';
import { aplicarTema } from './ui/tema.js';
aplicarTema();

const chosen = store.get('sbrPlayer');
const cargando = document.createElement('div');
cargando.innerHTML = '<div style="text-align:center">STEEL BALL RUN<div style="font-size:14px;margin:8px">Cargando caballos y jinetes…</div><div style="width:240px;height:10px;background:#3a2a10;margin:auto"><i id="barra" style="display:block;height:100%;width:0;background:#f2d43a"></i></div></div>';
cargando.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;background:#1a1208;color:#f2d43a;font:400 32px Rye,Georgia,serif;z-index:99';
document.body.appendChild(cargando);
precargarModelos(10000, (a, t) => { const b = cargando.querySelector('#barra'); if (b) b.style.width = Math.round(100 * a / t) + '%'; }).then(() => {
cargando.remove();
if (location.search.includes('galeria')) runGallery();
else if (!chosen || !getRacer(chosen)) showMenu((id, dif, modo, etapa) => { store.set('sbrDif', dif || 'normal'); store.set('sbrModo', modo || 'campeonato'); store.remove('sbrJefes'); store.set('sbrEtapa', String(etapa || 0)); if (!modo || modo === 'campeonato') { store.remove('sbrCamp'); save.clear(); } else store.remove('sbrCamp'); store.set('sbrPlayer', id); location.reload(); }, save.get(), s => { store.set('sbrModo', 'campeonato'); store.set('sbrPlayer', s.player); store.set('sbrCamp', JSON.stringify(s.camp)); location.reload(); });
else return import('./game.js');
}).catch(e => { console.error(e); cargando.remove(); const m = document.createElement('div'); m.textContent = 'Error al iniciar el juego. Recarga la página.'; m.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;background:#1a1208;color:#f2d43a;font:bold 20px sans-serif;z-index:99'; document.body.appendChild(m); });
