// R10: perfil nuevo (localStorage vacío) → menú → «Carrera rápida» → tutorial (W, Shift, E) → arco de meta → resultados → «Otra».
// Uso: VW=390 VH=844 OUT=capturas/r10 node scripts/captura-rapida.mjs  (sin VW = 1280×720). Salida: rap-<w>-*.png
import { createServer } from 'vite';
import { chromium } from 'playwright';
const OUT = process.env.OUT || 'capturas', W = +process.env.VW || 1280, H = +process.env.VH || 720;
const server = await createServer({ server: { port: 5186, strictPort: false }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [], f = n => `${OUT}/rap-${W}-${n}.png`;
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, hasTouch: !!process.env.VW });
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await page.addInitScript(() => addEventListener('blur', e => e.stopImmediatePropagation(), true));
  await page.goto(server.resolvedUrls.local[0] + '?debug'); await page.waitForTimeout(3500);
  console.log('modo seleccionado:', await page.evaluate(() => document.querySelector('#menu .modos .sel')?.textContent));
  await page.screenshot({ path: f('menu') });
  await page.click('#go');
  await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA') || window.__sbr?.race?.().state === 'carrera', null, { timeout: 120000 }).catch(() => {});
  await page.keyboard.press('Space').catch(() => {}); // por si queda la presentación
  await page.waitForFunction(() => window.__sbr?.race?.().state === 'carrera', null, { timeout: 120000 });
  await page.waitForTimeout(900); await page.screenshot({ path: f('tuto1') });
  await page.keyboard.down('KeyW'); await page.waitForTimeout(1500); await page.screenshot({ path: f('tuto2') });
  await page.keyboard.down('ShiftLeft'); await page.waitForTimeout(1500); await page.screenshot({ path: f('tuto3') });
  await page.keyboard.up('ShiftLeft'); await page.keyboard.press('KeyE'); await page.waitForTimeout(800); await page.screenshot({ path: f('tuto4') });
  await page.waitForTimeout(4000); await page.screenshot({ path: f('carrera') });
  console.log('largo:', await page.evaluate(() => { const s = window.__sbr; return s.track.stage.id + ' ' + s.track.stage.largo + ' meta ' + JSON.stringify(s.track.meta).slice(0, 80); }));
  await page.evaluate(() => { const s = window.__sbr, m = s.track.meta, pl = s.player; pl.x = m.x + 10; pl.z = m.z - 120; pl.heading = 0; });
  await page.waitForTimeout(1500); await page.screenshot({ path: f('arco') });
  await page.evaluate(() => { const s = window.__sbr, m = s.track.meta, pl = s.player; pl.x = m.x; pl.z = m.z; pl.t = 0.999; });
  await page.waitForFunction(() => window.__sbr.race().state === 'resultados', null, { timeout: 60000 });
  await page.waitForTimeout(1200); await page.screenshot({ path: f('res1') });
  await page.waitForTimeout(2500); await page.screenshot({ path: f('res2') });
  console.log('scroll:', await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight].join('x')));
} finally { console.log(errs.length ? 'ERRORES: ' + errs.slice(0, 5).join(' | ') : 'sin errores'); await browser.close(); await server.close(); }
