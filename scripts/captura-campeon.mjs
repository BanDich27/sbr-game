// R6: captura de la pantalla de campeón (podio, trofeo de bloques y confeti) sin jugar el campeonato entero.
// Uso: node scripts/captura-campeon.mjs [idGanador idSegundo idTercero]  -> capturas/campeon.png (falla si hay errores de consola)
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
mkdirSync('capturas', { recursive: true });
const ids = process.argv.length > 4 ? process.argv.slice(2, 5) : ['johnny', 'gyro', 'diego'];
const server = await createServer({ server: { port: 5185, strictPort: false }, logLevel: 'error' });
await server.listen(); const base = server.resolvedUrls.local[0];
const exe = ['/usr/bin/google-chrome'].find(existsSync);
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && !m.text().includes('404') && errs.push(m.text()));
  await page.goto(base + 'src/ui/champion.js'); // cualquier documento del servidor de Vite que no arranque el juego
  await page.evaluate(async ids => {
    document.body.innerHTML = '';
    const { showChampion } = await import('/src/ui/champion.js');
    const camp = { general: () => ids.map((id, i) => ({ id, puntos: 60 - i * 12, tiempoTotal: 1500 + i * 30 })) };
    showChampion(camp, ids[0], [], { onNuevo() {}, onMenu() {} });
  }, ids);
  await page.waitForTimeout(+process.env.ESPERA || 2500);
  await page.screenshot({ path: 'capturas/campeon.png' }); console.log('captura: campeon');
} finally { await browser.close(); await server.close(); }
if (errs.length) { console.error('errores:\n' + errs.join('\n')); process.exit(1); }
console.log('sin errores');
