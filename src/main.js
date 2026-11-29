import { getRacer } from './data/racers.js';
import { showMenu } from './ui/menu.js';
import { runGallery } from './render/gallery.js';
import { store, save } from './storage.js';
import { precargarModelos } from './render/modelos.js';

const chosen = store.get('sbrPlayer');
const cargando = Object.assign(document.createElement('div'), { textContent: 'Cargando caballos y jinetes…' });
cargando.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;background:#1a1208;color:#f2d43a;font:bold 24px sans-serif;z-index:99';
document.body.appendChild(cargando);
precargarModelos().then(() => {
cargando.remove();
if (location.search.includes('galeria')) runGallery();
else if (!chosen || !getRacer(chosen)) showMenu((id, dif, modo, etapa) => { store.set('sbrDif', dif || 'normal'); store.set('sbrModo', modo || 'campeonato'); store.set('sbrEtapa', String(etapa || 0)); if (!modo || modo === 'campeonato') { store.remove('sbrCamp'); save.clear(); } else store.remove('sbrCamp'); store.set('sbrPlayer', id); location.reload(); }, save.get(), s => { store.set('sbrModo', 'campeonato'); store.set('sbrPlayer', s.player); store.set('sbrCamp', JSON.stringify(s.camp)); location.reload(); });
else import('./game.js');
});
