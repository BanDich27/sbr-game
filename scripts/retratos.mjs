// Genera los retratos de los 11 corredores (public/retratos/<id>.webp) a partir de sus propios modelos de bloques. Ejecutar al cambiar un modelo.
import { createServer } from 'vite'; import { chromium } from 'playwright'; import { mkdirSync, writeFileSync } from 'node:fs';
const server = await createServer({ server: { port: 5294 }, logLevel: 'error' }); await server.listen(); const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto(server.resolvedUrls.local[0]); mkdirSync('public/retratos', { recursive: true });
const ids = await p.evaluate(async () => (await import('/src/data/racers.js')).RACERS.map(r => r.id));
for (const id of ids) { const u = await p.evaluate(async id => {
  const THREE = await import('/node_modules/three/build/three.module.js').catch(() => null) || await import('three'); const { buildRacer, animateRacer } = await import('/src/render/characters.js'), { getRacer } = await import('/src/data/racers.js'); void THREE;
  const T = await import('/src/ui/retratoFoto.js'); return T.foto(buildRacer(getRacer(id), { detalle: 'alto' }), animateRacer); }, id);
  writeFileSync(`public/retratos/${id}.webp`, Buffer.from(u.split(',')[1], 'base64')); console.log(id, Math.round(u.length * 0.75 / 1024) + ' KB'); }
await b.close(); await server.close();
