// QA-87: mide buffers WebGL vivos tras N reinicios. Uso: node scripts/fuga.mjs [etapa]
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { RACERS } from '../src/data/racers.js';
const server = await createServer({ server: { port: 5181, strictPort: false }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
  await page.addInitScript(([j, m, e]) => { sessionStorage.setItem('sbrPlayer', j); sessionStorage.setItem('sbrModo', m); sessionStorage.setItem('sbrEtapa', e); const P = WebGL2RenderingContext.prototype, c = P.createBuffer, d = P.deleteBuffer; window.__b = 0; window.__m = new Map(); P.createBuffer = function () { window.__b++; const b = c.apply(this, arguments); window.__m.set(b, window.__trazar ? new Error().stack.split('\n').slice(2, 7).join(' | ') : ''); return b; }; P.deleteBuffer = function (b) { if (b) { window.__b--; window.__m.delete(b); } return d.apply(this, arguments); }; }, [RACERS[0].id, 'contrarreloj', process.argv[2] || '0']);
  await page.addInitScript(() => addEventListener('blur', e => e.stopImmediatePropagation(), true));
  await page.goto(server.resolvedUrls.local[0] + '?debug&sinpres');
  await page.waitForFunction(() => window.__sbr && document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 90000 });
  const v = []; v.push(await page.evaluate(() => window.__b));
  for (let i = 0; i < 6; i++) { await page.evaluate(() => window.__sbr.start()); await page.waitForTimeout(1500); v.push(await page.evaluate(() => window.__b)); }
  if (process.env.TRAZA) { await page.evaluate(() => { window.__m.clear(); window.__trazar = true; }); await page.evaluate(() => window.__sbr.start()); await page.waitForTimeout(1500); console.log((await page.evaluate(() => [...window.__m.values()])).join('\n')); }
  console.log('buffers vivos:', v.join(' → '));
} finally { await browser.close(); await server.close(); }
