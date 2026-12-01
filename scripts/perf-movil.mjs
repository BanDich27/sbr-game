// BB4: rendimiento medido en móvil simulado (390×844 táctil, CPU ×4). Uso: node scripts/perf-movil.mjs [etapas 1-7 separadas por comas] [segundos]
// Imprime por etapa: FPS medio, ms de frame p95, draw calls y triángulos medios (eliminatoria, 11 corredores, W pulsada). Con WebGL por software (SwiftShader) la GPU no es la del móvil: sirve para comparar antes/después.
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
const etapas = (process.argv[2] || '1,4,7').split(','), seg = +process.argv[3] || 20;
const server = await createServer({ server: { port: 5185, strictPort: false }, logLevel: 'error' });
await server.listen(); const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: ['/usr/bin/google-chrome'].find(existsSync), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const filas = [];
try {
  for (const e of etapas) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.addInitScript(([et]) => { sessionStorage.setItem('sbrPlayer', 'johnny'); sessionStorage.setItem('sbrModo', 'eliminatoria'); sessionStorage.setItem('sbrEtapa', String(et - 1)); }, [+e]);
    await page.addInitScript(cal => { addEventListener('blur', ev => ev.stopImmediatePropagation(), true); localStorage.setItem('sbrOpts', JSON.stringify({ calidad: cal })); }, process.env.CALIDAD || 'alta'); // calidad fija 'alta' por defecto (la automática puede recargar la página); CALIDAD=auto mide la resolución dinámica
    await page.goto(base + '?debug&sinpres');
    await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 240000 });
    await page.keyboard.down('KeyW');
    const r = await page.evaluate(s => new Promise(res => { const dts = [], calls = [], tris = []; let t0 = performance.now(), ini = t0; const f = () => { const t = performance.now(); dts.push(t - t0); t0 = t; if (window.__perf) { calls.push(window.__perf.calls); tris.push(window.__perf.tris); } if (t - ini < s * 1000) requestAnimationFrame(f); else res({ dts, calls, tris }); }; requestAnimationFrame(f); }), seg);
    const med = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), p95 = [...r.dts].sort((a, b) => a - b)[Math.floor(r.dts.length * 0.95)] || 0;
    filas.push({ etapa: 'E' + e, fps: (1000 / med(r.dts)).toFixed(1), p95: p95.toFixed(0), calls: Math.round(med(r.calls)), tris: Math.round(med(r.tris) / 1000) + ' k' });
    await ctx.close();
  }
} finally { await browser.close(); await server.close(); }
console.log('| etapa | FPS medio | frame p95 (ms) | draw calls | triángulos |\n|---|---|---|---|---|\n' + filas.map(f => `| ${f.etapa} | ${f.fps} | ${f.p95} | ${f.calls} | ${f.tris} |`).join('\n'));
