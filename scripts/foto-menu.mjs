// Fotos del menú (perfil nuevo o con dinero). Uso: VW=390 VH=844 OUT=capturas node scripts/foto-menu.mjs
import { createServer } from 'vite'; import { chromium } from 'playwright';
const W = +process.env.VW || 1280, H = +process.env.VH || 720, OUT = process.env.OUT || 'capturas';
const server = await createServer({ server: { port: 5191, strictPort: false }, logLevel: 'error' }); await server.listen();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = [];
try { const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 900, isMobile: W < 900 })).newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && !/GPU stall|ERR_|Failed to load/.test(m.text()) && errs.push(m.text().slice(0, 200)));
  await p.goto(server.resolvedUrls.local[0]); await p.waitForSelector('#go'); await p.waitForTimeout(2500); await p.screenshot({ path: `${OUT}/menu-${W}.png` });
  if (process.env.PANEL) { await p.evaluate(t => [...document.querySelectorAll('.pie button')].find(x => x.textContent === t)?.click(), process.env.PANEL); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/menu-${W}-${process.env.PANEL}.png` }); }
} finally { console.log(errs.length ? 'ERRORES: ' + errs.slice(0, 5).join(' | ') : 'sin errores'); await b.close(); await server.close(); }
