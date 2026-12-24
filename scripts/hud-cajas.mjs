// R7b: el HUD en carrera no se pisa. Mide las cajas reales (getBoundingClientRect) de los textos del HUD y falla si dos se intersecan.
// Uso: node scripts/hud-cajas.mjs [tamaños WxH separados por comas]  (por defecto 390x844,360x640,844x390,1280x720)
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
const tamanos = (process.argv[2] || '390x844,360x640,844x390,1280x720').split(',').map(t => t.split('x').map(Number));
const server = await createServer({ server: { port: 5186, strictPort: false, hmr: false }, logLevel: 'error' }); await server.listen(); const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: ['/usr/bin/google-chrome'].find(existsSync), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const SEL = { titulo: '#h-st', tiempo: '#h-t', pos: '#h-pos', meta: '#h-meta em', vel: '#h-vel', barra: '#h-bar', spin: '#h-spin', minimapa: '.h-mini', poderes: '#hp', herraduras: '#hf-herr', pausa: '#b-pausa', bE: '#tq-e', bQ: '#tq-q', bF: '#tq-ult', bSalto: '#tq-salto', bSprint: '#tq-sprint' };
let fallos = 0;
try {
  for (const [w, h] of tamanos) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900 }), page = await ctx.newPage();
    await page.addInitScript(() => { sessionStorage.setItem('sbrPlayer', 'johnny'); sessionStorage.setItem('sbrModo', 'campeonato'); sessionStorage.setItem('sbrEtapa', '0'); addEventListener('blur', e => e.stopImmediatePropagation(), true); localStorage.setItem('sbrOpts', JSON.stringify({ calidad: 'baja' })); });
    await page.goto(base + '?debug&sinpres'); await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 240000 }); await page.waitForTimeout(2500);
    const cajas = await page.evaluate(sel => { const out = {}; for (const [k, s] of Object.entries(sel)) { const e = document.querySelector(s); if (!e) continue; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || r.width < 2 || r.height < 2 || +cs.opacity === 0) continue; out[k] = [r.left, r.top, r.right, r.bottom].map(Math.round); } return out; }, SEL);
    const ks = Object.keys(cajas), cruces = [];
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const a = cajas[ks[i]], b = cajas[ks[j]]; if (a[0] < b[2] - 2 && b[0] < a[2] - 2 && a[1] < b[3] - 2 && b[1] < a[3] - 2) cruces.push(ks[i] + '×' + ks[j]); }
    for (const [k, c] of Object.entries(cajas)) if (c[0] < -1 || c[1] < -1 || c[2] > w + 1 || c[3] > h + 1) cruces.push(k + ' fuera de la pantalla');
    console.log(`${w}×${h}: ${ks.length} cajas medidas, ${cruces.length ? 'FALLO ' + cruces.join(', ') : 'sin solapes'}`); fallos += cruces.length; await ctx.close();
  }
} finally { await browser.close(); await server.close(); }
if (fallos) { console.error('FALLO hud-cajas: ' + fallos + ' solapes'); process.exit(1); }
console.log('OK: HUD sin solapes en todos los tamaños');
