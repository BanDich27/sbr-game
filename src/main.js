import { getRacer } from './data/racers.js';
import { store, save } from './storage.js';
import { precargarModelos } from './render/modelos.js';
import { aplicarTema } from './ui/tema.js';
aplicarTema();

const chosen = store.get('sbrPlayer');
const avance = p => window.__prog?.(p), listo = () => window.__listo?.(); // pantalla de carga de index.html
avance(0.3);
precargarModelos(10000, (a, t) => avance(0.3 + 0.15 * a / Math.max(1, t))).then(() => {
avance(0.5);
if (location.search.includes('galeria')) return import('./render/gallery.js').then(({ runGallery }) => { runGallery(); listo(); });
if (!chosen || !getRacer(chosen)) return import('./ui/menu.js').then(({ showMenu }) => { avance(0.85); showMenu((id, dif, modo, etapa) => { store.set('sbrDif', dif || 'normal'); store.set('sbrModo', modo || 'campeonato'); store.remove('sbrJefes'); store.set('sbrEtapa', String(etapa || 0)); if (!modo || modo === 'campeonato') { store.remove('sbrCamp'); save.clear(); } else store.remove('sbrCamp'); store.set('sbrPlayer', id); location.reload(); }, save.get(), s => { store.set('sbrModo', 'campeonato'); store.set('sbrPlayer', s.player); store.set('sbrCamp', JSON.stringify(s.camp)); location.reload(); }); listo(); });
return import('./game.js').then(() => avance(0.9));
}).catch(e => { console.error(e); listo(); const m = document.createElement('div'); m.textContent = 'Error al iniciar el juego. Recarga la página.'; m.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;background:#1a1208;color:#f2d43a;font:bold 20px sans-serif;z-index:99'; document.body.appendChild(m); });
