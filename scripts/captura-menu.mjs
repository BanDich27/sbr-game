// R9: capturas del menú en móvil (390×844 y 360×640) sin desplazar. Uso: OUT=capturas node scripts/captura-menu.mjs
import { createServer } from 'vite';
import { chromium } from 'playwright';
const OUT = process.env.OUT || 'capturas';
const server = await createServer({ server: { port: 5184, strictPort: false }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const [w, h] of [[390, 844], [360, 640]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true }); await page.goto(server.resolvedUrls.local[0]); await page.waitForTimeout(3500);
    await page.screenshot({ path: `${OUT}/menu-${w}x${h}.png` });
    const vis = await page.evaluate(() => ['#go', '.modos', '.dif'].map(s => { const r = document.querySelector('#menu ' + s)?.getBoundingClientRect(); return s + ':' + (r ? Math.round(r.top) + '-' + Math.round(r.bottom) : 'no'); }).join(' '));
    console.log(w + 'x' + h, vis); await page.close();
  }
} finally { await browser.close(); await server.close(); }
