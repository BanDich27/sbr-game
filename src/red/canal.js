// Canal de una sala: todos los que tienen el mismo código se oyen entre sí. No hay servidor propio: se usa un punto de encuentro MQTT público.
// Como es público, el tema es un resumen del código y los mensajes van cifrados (AES-GCM) con una clave sacada del código.
import { abrirMqtt } from './mqtt.js';
export const SERVIDORES = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
export const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin I, L, O, 0 ni 1: se confunden al dictarlo
export const LARGO_CODIGO = 5;
export const limpiaCodigo = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, LARGO_CODIGO);
export const codigoValido = c => c.length === LARGO_CODIGO && [...c].every(x => LETRAS.includes(x));
export const servidorDe = (c, n) => LETRAS.indexOf(c[0]) % n; // la primera letra dice en qué servidor está la sala
export function nuevoCodigo(srv, n, rnd = Math.random) { const l = [...LETRAS].filter((_, i) => i % n === srv), s = [l[Math.floor(rnd() * l.length)]]; while (s.length < LARGO_CODIGO) s.push(LETRAS[Math.floor(rnd() * LETRAS.length)]); return s.join(''); }
export function servidores() { // en local se puede apuntar a otro (pruebas)
  try { if (['localhost', '127.0.0.1'].includes(location.hostname)) { const l = JSON.parse(localStorage.getItem('sbrServidores')); if (Array.isArray(l) && l.length) return l; } } catch {} return SERVIDORES;
}
const bytes = s => new TextEncoder().encode(s);
async function claves(codigo) {
  const S = crypto.subtle, h = new Uint8Array(await S.digest('SHA-256', bytes('sbr-tema-' + codigo)));
  return { tema: 'sbrfg/2/' + [...h.slice(0, 12)].map(b => b.toString(16).padStart(2, '0')).join(''), clave: await S.importKey('raw', await S.digest('SHA-256', bytes('sbr-clave-' + codigo)), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
export class Canal {
  // alMensaje(objeto con .de), alEstado('conectado' | 'caido')
  constructor({ codigo, id, alMensaje, alEstado, lista = servidores(), WS }) { Object.assign(this, { codigo, id, alMensaje, alEstado, lista, WS }); this.vivo = true; this.dentro = false; this.sal = Promise.resolve(); this.ent = Promise.resolve(); this.intentos = 0; }
  abrir() { // promesa: true si entra a la primera; después se reconecta solo
    return new Promise(async ok => { this.k ||= await claves(this.codigo); if (!this.vivo) return ok(false); this.vigila(); this.une(ok); });
  }
  // Al volver de otra app (p. ej. de mandar el código) la conexión suele estar muerta aunque no lo diga: se abre otra al momento.
  vigila() { if (typeof document === 'undefined') return; let t = 0; this._vis = () => { if (document.hidden) t = Date.now(); else if (t && Date.now() - t > 4000 && this.vivo && this.k) { t = 0; this.con?.cerrar(); this.dentro = false; this.insiste = true; this.intentos = 0; this.une(); } }; document.addEventListener('visibilitychange', this._vis); }
  une(ok) {
    this.con = abrirMqtt(this.lista[servidorDe(this.codigo, this.lista.length)], this.k.tema, { WS: this.WS,
      alEntrar: () => { this.dentro = true; this.intentos = 0; this.alEstado?.('conectado'); ok?.(true); ok = null; },
      alMensaje: d => { this.ent = this.ent.then(async () => { let m; try { m = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.subarray(0, 12) }, this.k.clave, d.subarray(12)))); } catch { return; } if (this.vivo && m && typeof m.de === 'string' && m.de !== this.id) { try { this.alMensaje?.(m); } catch (e) { console.warn('red', e); } } }); },
      alCaer: () => { const antes = this.dentro; this.dentro = false; if (antes) this.alEstado?.('caido'); ok?.(false); ok = null; if (this.vivo && (antes || this.insiste)) { this.insiste = true; setTimeout(() => this.vivo && this.une(), Math.min(5000, 500 * ++this.intentos)); } },
    });
  }
  enviar(m) {
    if (!this.dentro) return; const t = bytes(JSON.stringify({ ...m, de: this.id }));
    this.sal = this.sal.then(async () => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.k.clave, t)), d = new Uint8Array(12 + c.length); d.set(iv); d.set(c, 12); this.con.enviar(d); }).catch(() => {});
    return this.sal;
  }
  cerrar() { this.vivo = false; if (this._vis) document.removeEventListener('visibilitychange', this._vis); this.dentro = false; this.sal.then(() => this.con?.cerrar()); }
}
