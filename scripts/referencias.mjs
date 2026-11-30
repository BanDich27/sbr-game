// Descarga imágenes de REFERENCIA (solo para mirarlas al modelar) de JoJo Wiki a referencias/ (en .gitignore:
// nunca se suben ni se publican; el juego no las usa). Uso: npm run referencias [-- id ...]
// Opus abre luego cada imagen (Read) y la compara con la captura del modelo. Ver DIRECTIVES.md.
import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { RACERS } from '../src/data/racers.js';
import { STANDS } from '../src/data/stands.js';

const API = 'https://jojowiki.com/api.php', UA = { 'User-Agent': 'sbr-fan-game-referencias/1.0' };
const out = new URL('../referencias/', import.meta.url); mkdirSync(out, { recursive: true });
// Título de la página en la wiki cuando no coincide con el nombre del juego.
const TITULO = { norisuke: 'Norisuke Higashikata IV', sandman: 'Sandman', valentine: 'Funny Valentine', twentieth_century_boy: '20th Century Boy' };
const lista = [
  ...RACERS.map(r => [r.id, TITULO[r.id] || r.nombre]),
  ...Object.entries(STANDS).map(([id, s]) => [id, TITULO[id] || s.nombre]),
  ['ringo', 'Ringo Roadagain'], ['blackmore', 'Blackmore'],
];
const filtro = process.argv.slice(2);
const api = async q => (await fetch(API + '?format=json&' + new URLSearchParams(q), { headers: UA })).json();

for (const [id, titulo] of lista.filter(([id]) => !filtro.length || filtro.includes(id))) {
  try {
    const p = Object.values((await api({ action: 'query', titles: titulo, redirects: 1, prop: 'images|pageimages', imlimit: 'max' })).query.pages)[0];
    if (!p || p.missing !== undefined) { console.log('✗', id, '(sin página:', titulo + ')'); continue; }
    const imgs = (p.images || []).map(i => i.title)
      .filter(t => /infobox|manga|act ?\d|color/i.test(t) && !/icon|logo|sign|chapter|volume|cover|anime|game|asb|eoh|asbr|\.gif/i.test(t));
    if (p.pageimage) imgs.unshift('File:' + p.pageimage);
    const elegidas = [...new Set(imgs)].slice(0, 5);
    if (!elegidas.length) { console.log('✗', id, '(sin imágenes)'); continue; }
    const info = await api({ action: 'query', titles: elegidas.join('|'), prop: 'imageinfo', iiprop: 'url', iiurlwidth: 700 });
    let n = 0;
    for (const f of Object.values(info.query.pages)) {
      const url = f.imageinfo?.[0]?.thumburl || f.imageinfo?.[0]?.url; if (!url) continue;
      const ext = (url.match(/\.(png|jpe?g|webp)(?:$|\?)/i)?.[1] || 'png').toLowerCase();
      const dest = new URL(`${id}_${++n}.${ext}`, out);
      if (existsSync(dest)) continue;
      writeFileSync(dest, Buffer.from(await (await fetch(url, { headers: UA })).arrayBuffer()));
    }
    console.log('✓', id, n, 'imágenes —', elegidas.map(e => e.replace('File:', '')).join(', '));
  } catch (e) { console.log('✗', id, e.message); }
}
