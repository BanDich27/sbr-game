import { getRacer } from './data/racers.js';
import { showMenu } from './ui/menu.js';
import { runGallery } from './render/gallery.js';
import { store, save } from './storage.js';

const chosen = store.get('sbrPlayer');
if (location.search.includes('galeria')) runGallery();
else if (!chosen || !getRacer(chosen)) showMenu((id, dif, modo, etapa) => { store.set('sbrDif', dif || 'normal'); store.set('sbrModo', modo || 'campeonato'); store.set('sbrEtapa', String(etapa || 0)); if (!modo || modo === 'campeonato') { store.remove('sbrCamp'); save.clear(); } else store.remove('sbrCamp'); store.set('sbrPlayer', id); location.reload(); }, save.get(), s => { store.set('sbrModo', 'campeonato'); store.set('sbrPlayer', s.player); store.set('sbrCamp', JSON.stringify(s.camp)); location.reload(); });
else import('./game.js');
