// Fase 16: capturas a mitad de carrera (eliminatoria, jugador Gyro) en las etapas 4 y 7 + posiciones de todos. Uso: node scripts/captura-mitad.mjs capturas
import { createServer } from 'vite';
import { chromium } from 'playwright';
const server = await createServer({ server: { port: 5192, strictPort: false }, logLevel: 'error' }); await server.listen(); const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [], out = process.argv[2];
try {
  for (const et of ['3', '6']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('pageerror', e => errs.push(e.message));
    await page.addInitScript(e => { sessionStorage.setItem('sbrPlayer', 'gyro'); sessionStorage.setItem('sbrModo', 'eliminatoria'); sessionStorage.setItem('sbrEtapa', e); localStorage.setItem('sbrEtapa', e); addEventListener('blur', ev => ev.stopImmediatePropagation(), true); }, et);
    await page.goto(base + '?debug&sinpres');
    await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 120000 });
    await page.keyboard.down('KeyW'); await page.waitForTimeout(70000);
    const info = await page.evaluate(() => { const s = window.__sbr, R = s.race(); return { etapa: R.stage?.nombre, t: R.time, rs: R.racers.map(r => [r.def.id, Math.round(r.x), Math.round(r.z), (r.t ?? 0).toFixed(3)]) }; });
    console.log(JSON.stringify(info));
    await page.screenshot({ path: `${out}/mid-${et}.png` });
    await page.keyboard.up('KeyW'); await page.close();
  }
} finally { console.log(errs.join('\n') || 'sin errores'); await browser.close(); await server.close(); }
