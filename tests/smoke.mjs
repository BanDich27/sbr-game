// Smoke test: el build debe existir y contener el HTML principal.
import { existsSync, readFileSync } from 'node:fs';
if (!existsSync('dist/index.html')) { console.error('FALLO: dist/index.html no existe (ejecuta npm run build)'); process.exit(1); }
if (!readFileSync('dist/index.html', 'utf8').includes('Steel Ball Run')) { console.error('FALLO: index.html inesperado'); process.exit(1); }
console.log('OK: build correcto');
