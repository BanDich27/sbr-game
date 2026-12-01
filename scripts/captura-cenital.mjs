// Capturas cenitales de las etapas (directiva «Mapas mejores y más coherentes», MC0).
// Uso: node scripts/captura-cenital.mjs [etapas 0-6 separadas por comas] → capturas/cenital-e<N>.png (etapa entera)
//      y capturas/cenital-e<N>-<a|b|c>.png (tercios a 320 u de altura). Sin niebla; el jugador va al centro del tramo.
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
mkdirSync('capturas', { recursive: true });
const etapas = (process.argv[2] || '0,1,2,3,4,5,6').split(',').map(Number);
const server = await createServer({ server: { port: 5184, strictPort: false }, logLevel: 'error' });
await server.listen(); const base = server.resolvedUrls.local[0];
const exe = ['/usr/bin/google-chrome'].find(existsSync);
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
try {
  for (const e of etapas) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('pageerror', x => errs.push(`E${e + 1}: ${x.message}`));
    await page.addInitScript(v => { sessionStorage.setItem('sbrPlayer', 'johnny'); sessionStorage.setItem('sbrModo', 'rapida'); sessionStorage.setItem('sbrEtapa', v); }, String(e));
    await page.addInitScript(() => addEventListener('blur', x => x.stopImmediatePropagation(), true));
    await page.goto(base + '?debug&sinpres');
    await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 120000 });
    await page.evaluate(() => { for (const el of document.querySelectorAll('body > div')) el.style.visibility = 'hidden'; });
    const L = await page.evaluate(() => window.__sbr.track.limites);
    const tomas = [['', (L.zMin + L.zMax) / 2, Math.max(L.zMax - L.zMin, (L.xMax - L.xMin) * 1.8) * 0.56]];
    for (const [i, f] of ['a', 'b', 'c'].entries()) tomas.push(['-' + f, L.zMin + (L.zMax - L.zMin) * (i * 2 + 1) / 6, 320]);
    for (const [suf, zc, h] of tomas) {
      await page.evaluate(([zc, h, xc]) => { const s = window.__sbr, p = s.player, cam = s.camera, sc = s.scene;
        p.x = xc; p.z = zc; p.speed = 0; p.heading = 0;
        cam.far = 6000; cam.updateProjectionMatrix();
        sc.onBeforeRender = () => { cam.up.set(-1, 0, 0); cam.position.set(xc, h, zc); cam.lookAt(xc, 0, zc + 0.01); cam.updateMatrixWorld(); if (sc.fog) { sc.fog.near = 1e5; sc.fog.far = 2e5; } };
      }, [zc, h, (L.xMin + L.xMax) / 2]);
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `capturas/cenital-e${e + 1}${suf}.png` }); console.log('captura:', `cenital-e${e + 1}${suf}`);
    }
    await page.close();
  }
} finally { console.log(errs.join('\n') || 'sin errores'); await browser.close(); await server.close(); }
