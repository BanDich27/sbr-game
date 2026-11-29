import { getRacer } from './data/racers.js';
import { showMenu } from './ui/menu.js';
import { runGallery } from './render/gallery.js';
import { store } from './storage.js';

const chosen = store.get('sbrPlayer');
if (location.search.includes('galeria')) runGallery();
else if (!chosen || !getRacer(chosen)) showMenu(id => { store.remove('sbrCamp'); store.set('sbrPlayer', id); location.reload(); });
else import('./game.js');
