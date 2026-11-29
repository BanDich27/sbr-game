// Capturas del juego con navegador headless (Playwright) para revisar los modelos a ojo.
// Uso: npm run captura            -> galería, galería de Stands y carrera (jugador = primer corredor)
//      npm run captura -- gyro    -> igual, con ese corredor en la carrera y solo él en la galería
//      npm run captura -- gyro 'rot=0.8&vel=0' solo -> solo la galería con parámetros extra (rot, vel, pose, cerca…)
// Requiere una vez: npx playwright install chromium
// Salida: capturas/*.png (ignorada por git). Errores de consola en capturas/consola.txt.
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { RACERS } from '../src/data/racers.js';

const id = process.argv[2] || RACERS[0].id, extra = process.argv[3] ? '&' + process.argv[3] : '', soloGaleria = process.argv[4] === 'solo';
const out = new URL('../capturas/', import.meta.url);
mkdirSync(out, { recursive: true });

const server = await createServer({ server: { port: 5178, strictPort: false }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
// Si Playwright no pudo descargar su Chromium, usa el Chrome del sistema (CHROME_PATH o /usr/bin/google-chrome).
const sistema = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p));
let exe; try { exe = existsSync(chromium.executablePath()) ? undefined : sistema; } catch { exe = sistema; }
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const logs = [];

async function shot(nombre, ruta, { espera = 4000, jugador } = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${nombre}] ${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => logs.push(`[${nombre}] pageerror: ${e.message}`));
  if (jugador) await page.addInitScript(j => { sessionStorage.setItem('sbrPlayer', j); sessionStorage.setItem('sbrModo', 'campeonato'); }, jugador);
  await page.goto(base + ruta);
  await page.waitForTimeout(espera);
  const f = new URL(`${nombre}.png`, out);
  await page.screenshot({ path: fileURLToPath(f) });
  console.log('captura:', fileURLToPath(f));
  await page.close();
}

try {
  await shot('galeria', `?galeria${process.argv[2] ? '&id=' + id : ''}${extra}`);
  if (!soloGaleria) {
    await shot('galeria-stands', '?galeria&stands');
    await shot('carrera', '', { jugador: id, espera: 7000 });
  }
} finally {
  writeFileSync(new URL('consola.txt', out), logs.join('\n') || '(sin errores)');
  console.log(logs.length ? `${logs.length} avisos/errores de consola en capturas/consola.txt` : 'consola limpia');
  await browser.close();
  await server.close();
}
