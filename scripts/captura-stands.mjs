// R2: capturas de Stands activos en carrera (rival pegado delante, E y luego Q/F) y de la pantalla de resultados.
// VW/VH: tamaño de ventana (táctil). Uso: JUGS='diego magent' MODO=campeonato|arena OUT=capturas node scripts/captura-stands.mjs -> <jug>-e.png, <jug>-q.png, resultados.png, menu.png
import { createServer } from 'vite';
import { chromium } from 'playwright';
const OUT = process.env.OUT || 'capturas', JUGS = (process.env.JUGS || 'diego').split(' '), MODO = process.env.MODO || 'campeonato';
const server = await createServer({ server: { port: 5183, strictPort: false }, logLevel: 'error' });
await server.listen(); const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
try {
  for (const [n, j] of JUGS.entries()) {
    const page = await browser.newPage({ viewport: { width: +process.env.VW || 1280, height: +process.env.VH || 720 }, hasTouch: !!process.env.VW });
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await page.addInitScript(([j, m]) => { sessionStorage.setItem('sbrPlayer', j); sessionStorage.setItem('sbrModo', m); }, [j, MODO]);
    if (process.env.MAESTRIA) await page.addInitScript(m => { const p = JSON.parse(localStorage.getItem('sbrPerfil') || '{}'); p.maestria = Object.fromEntries(['tusk', 'ball_breaker', 'd4c', 'scary_monsters', 'twentieth_century_boy', 'oh_lonesome_me', 'hey_ya', 'cream_starter', 'mandom', 'catch_the_rainbow'].map(k => [k, m])); localStorage.setItem('sbrPerfil', JSON.stringify(p)); }, +process.env.MAESTRIA); // R5: MAESTRIA=150 → aura dorada
    await page.addInitScript(() => addEventListener('blur', e => e.stopImmediatePropagation(), true));
    await page.goto(base + '?debug&sinpres');
    await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 120000 });
    await page.keyboard.down('KeyW'); await page.waitForTimeout(2500);
    const pegar = () => page.evaluate(() => { const s = window.__sbr, R = s.race(), p = s.player, r = R.racers.find(o => o !== p && !o.eliminado); r.x = p.x + Math.sin(p.heading) * 3.5; r.z = p.z + Math.cos(p.heading) * 3.5; r.heading = p.heading; r.speed = p.speed; });
    for (const k of ['KeyE', 'KeyQ', 'KeyF']) {
      await pegar(); await page.keyboard.press(k); await page.waitForTimeout(450);
      await page.screenshot({ path: `${OUT}/${j}-${k.slice(3).toLowerCase()}.png` }); await page.waitForTimeout(900);
    }
    if (n === 0 && MODO !== 'arena') {
      await page.evaluate(() => { const s = window.__sbr, m = s.track.meta, pl = s.player; pl.x = m.x; pl.z = m.z; pl.t = 0.999; });
      await page.waitForFunction(() => window.__sbr.race().state === 'resultados', null, { timeout: 60000 }); await page.waitForTimeout(2500);
      await page.screenshot({ path: `${OUT}/resultados.png` });
    }
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); await page.goto(base); await page.waitForTimeout(3500); await page.screenshot({ path: `${OUT}/menu.png` });
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(800); await page.screenshot({ path: `${OUT}/menu-movil.png` });
} finally { console.log(errs.join('\n') || 'sin errores'); await browser.close(); await server.close(); }
