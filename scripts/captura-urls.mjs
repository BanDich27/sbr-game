// Capturas sueltas de la galería por URL (revisión de parecido): node scripts/captura-urls.mjs nombre='?galeria&stands&id=d4c' ...
// Salida: capturas/<nombre>.png. Mismo arranque que captura.mjs.
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const out = new URL('../capturas/', import.meta.url); mkdirSync(out, { recursive: true });
const server = await createServer({ server: { port: 5179, strictPort: false }, logLevel: 'error' }); await server.listen();
const base = server.resolvedUrls.local[0], logs = [];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const arg of process.argv.slice(2)) {
    const i = arg.indexOf('='), nombre = arg.slice(0, i), ruta = arg.slice(i + 1);
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('console', m => { if (m.type() === 'error') logs.push(`[${nombre}] ${m.text()}`); }); page.on('pageerror', e => logs.push(`[${nombre}] pageerror: ${e.message}`));
    await page.goto(base + ruta); await page.waitForTimeout(3000);
    await page.screenshot({ path: fileURLToPath(new URL(`${nombre}.png`, out)) }); console.log('captura:', nombre); await page.close();
  }
} finally { writeFileSync(new URL('consola-urls.txt', out), logs.join('\n') || '(sin errores)'); console.log(logs.join('\n') || 'consola limpia'); await browser.close(); await server.close(); }
