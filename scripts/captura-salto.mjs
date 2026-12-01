// R8: capturas del salto del barranco (N4a): aproximación a la rampa y en pleno vuelo. Uso: ETAPA=1 node scripts/captura-salto.mjs → capturas/salto-e<N>-{a,b}.png
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
mkdirSync('capturas', { recursive: true });
const E = process.env.ETAPA || '1';
const server = await createServer({ server: { port: 5184, strictPort: false }, logLevel: 'error' });
await server.listen(); const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
try {
  const page = await browser.newPage({ viewport: { width: +process.env.VW || 1280, height: +process.env.VH || 720 } });
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await page.addInitScript(e => { sessionStorage.setItem('sbrPlayer', 'johnny'); sessionStorage.setItem('sbrModo', 'rapida'); sessionStorage.setItem('sbrEtapa', e); }, E);
  await page.addInitScript(() => addEventListener('blur', e => e.stopImmediatePropagation(), true));
  await page.goto(base + '?debug&sinpres');
  await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 120000 });
  const info = await page.evaluate(() => { const s = window.__sbr, p = s.player, b = s.track.bandas.find(b => b.tipo === 'barranco' && b.saltos?.length); if (!b) return 'sin salto';
    const sl = b.saltos[0], v = -(b.ancho / 2 + 40), x = b.cx + b.dx * sl.u + b.nx * v, z = b.cz + b.dz * sl.u + b.nz * v; p.x = x; p.z = z; p.heading = Math.atan2(b.nx, b.nz); p.speed = 0;
    return `barranco ancho ${b.ancho} salto u=${sl.u} ancho ${sl.ancho}`; });
  console.log(info);
  await page.waitForTimeout(1500); await page.screenshot({ path: `capturas/salto-e${E}-a.png` });
  await page.evaluate(() => { const p = window.__sbr.player; p.speed = p.maxSpeed(false); });
  await page.keyboard.down('KeyW'); await page.waitForTimeout(+process.env.T || 2600); await page.screenshot({ path: `capturas/salto-e${E}-b.png` });
  await page.waitForTimeout(1500); await page.screenshot({ path: `capturas/salto-e${E}-c.png` });
  console.log(await page.evaluate(() => { const p = window.__sbr.player; return `saltos ${p.saltosBarranco || 0} caídas ${p.cayoBarranco || 0}`; }));
} finally { console.log(errs.join('\n') || 'sin errores'); await browser.close(); await server.close(); }
