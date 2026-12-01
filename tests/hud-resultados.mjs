// QA-167 / Z5: la pantalla de resultados del campeonato no debe lanzar ReferenceError/TypeError (p. ej. `camp` fuera de ámbito).
// Sin DOM real: se usa un stub permisivo (Proxy) para document/window/storage y un race falso en estado 'resultados'.
const mk = () => { const f = function () {}; return new Proxy(f, {
  get: (t, k) => { if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === Symbol.iterator) return function* () {}; if (!(k in t)) t[k] = mk(); return t[k]; },
  set: (t, k, v) => { t[k] = v; return true; }, apply: () => mk(), construct: () => mk() }); };
const store = new Map(); const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear() };
globalThis.document = mk(); globalThis.window = mk(); globalThis.localStorage = storage; globalThis.sessionStorage = storage;
globalThis.location = { search: '', reload() {}, href: '' }; globalThis.requestAnimationFrame = () => 0; globalThis.performance = globalThis.performance || { now: () => 0 };
globalThis.addEventListener = () => {}; globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1; Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'node', maxTouchPoints: 0 }, configurable: true });
const { Hud } = await import('../src/ui/hud.js');
const { Campeonato } = await import('../src/race/stageRun.js');
sessionStorage.setItem('sbrModo', 'campeonato'); sessionStorage.setItem('sbrPlayer', 'diego');
const ids = ['diego', 'magent', 'ringo', 'blackmore'];
const racers = ids.map((id, i) => ({ id, ai: id !== 'diego', eliminado: false, finished: true, time: 100 + i * 5, t: 1000 - i, partes: 0, sprintPts: 0, sprintsOro: 0, stamina: 1, aciertos: 0, zonaGolpes: 0, def: { id, nombre: id, look: { ropa: 0xffffff } }, ...{} }));
const track = { meta: { x: 0, z: 0 }, pts: [{ x: 0, z: 0 }, { x: 40, z: 0 }, { x: 40, z: 40 }, { x: 0, z: 40 }], len: 160 };
const race = { state: 'resultados', time: 120, track, racers, partes: [], stands: [], clock: 0, label: 'X', jefe: null,
  results: () => racers.slice(), position: () => 1 };
racers.forEach(r => { r.st = null; });
const camp = new Campeonato(ids, { semilla: 5, etapaActual: 0 });
const player = { x: 0, z: 0, heading: 0, def: { id: 'diego', look: { ropa: 0xffffff } }, st: null, finished: true, time: 100 };
let errores = [];
try {
  const hud = new Hud('Etapa de prueba', () => {}, camp, track);
  hud.update(race, player, 0.016, null);
  if (!hud.shown) throw new Error('la pantalla de resultados no se mostró');
} catch (e) { errores.push(e); }
if (errores.length) { console.error('FALLO hud resultados:', errores[0].stack.split('\n').slice(0, 4).join('\n')); process.exit(1); }
console.log('OK: resultados del campeonato sin ReferenceError (hud.js)');
