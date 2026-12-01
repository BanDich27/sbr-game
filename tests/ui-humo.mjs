// AA1b: humo de pantallas sin navegador.
// Sin DOM real: se usa un stub permisivo (Proxy) para document/window/storage y un race falso en estado 'resultados'.
const mk = () => { const f = function () {}; return new Proxy(f, {
  get: (t, k) => { if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === Symbol.iterator) return function* () {}; if (!(k in t)) t[k] = mk(); return t[k]; },
  set: (t, k, v) => { t[k] = v; return true; }, apply: () => mk(), construct: () => mk() }); };
const store = new Map(); const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear() };
globalThis.document = mk(); globalThis.window = mk(); globalThis.localStorage = storage; globalThis.sessionStorage = storage;
globalThis.location = { search: '', reload() {}, href: '' }; globalThis.requestAnimationFrame = () => 0; globalThis.performance = globalThis.performance || { now: () => 0 };
globalThis.addEventListener = () => {}; globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1; Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'node', maxTouchPoints: 0 }, configurable: true });

// AA1b: prueba de humo de pantallas sin navegador: los módulos de UI se importan y se ejecutan con un DOM de mentira; solo un ReferenceError (variable sin definir/importar) hace fallar,
// porque los TypeError del stub no son bugs reales (los cubre el e2e con navegador: npm run e2e:todo).
const referencias = [];
const prueba = async (nombre, fn) => { try { await fn(); } catch (e) { if (e instanceof ReferenceError) referencias.push(nombre + ': ' + e.message); } };
const { RACERS } = await import('../src/data/racers.js'), { Campeonato } = await import('../src/race/stageRun.js');
await prueba('menu.js', async () => { const { showMenu } = await import('../src/ui/menu.js'); showMenu(() => {}, null, null); });
await prueba('ayuda.js', async () => { const m = await import('../src/ui/ayuda.js'); for (const f of Object.values(m)) if (typeof f === 'function') { try { f(); } catch (e) { if (e instanceof ReferenceError) throw e; } } });
await prueba('optionsPanel.js', async () => { const m = await import('../src/ui/optionsPanel.js'); for (const f of Object.values(m)) if (typeof f === 'function') { try { f(() => {}); } catch (e) { if (e instanceof ReferenceError) throw e; } } });
await prueba('champion.js', async () => { const { showChampion } = await import('../src/ui/champion.js'); const ids = RACERS.map(r => r.id), c = new Campeonato(ids, { semilla: 1, etapaActual: 4 }); showChampion(c, ids[0], [], { onNuevo() {}, onMenu() {}, fanfare() {} }); });
await prueba('letreros/podio/mapaGrande', async () => { await import('../src/ui/letreros.js'); await import('../src/ui/podio.js'); await import('../src/ui/mapaGrande.js'); await import('../src/ui/etiquetas.js'); await import('../src/ui/touch.js'); });
if (referencias.length) { console.error('FALLO ui-humo (ReferenceError):\n' + referencias.join('\n')); process.exit(1); }
console.log('OK: pantallas (menú, ayuda, opciones, campeón) sin ReferenceError');
