// Cliente MQTT 3.1.1 mínimo sobre WebSocket (solo QoS 0: conectar, suscribirse, publicar y latido). Sin dependencias.
const enc = new TextEncoder(), dec = new TextDecoder();
const texto = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
function paquete(tipo, cuerpo, carga) {
  const n = cuerpo.length + (carga ? carga.length : 0), largo = []; let q = n; do { let b = q % 128; q = Math.floor(q / 128); if (q) b |= 128; largo.push(b); } while (q);
  const p = new Uint8Array(1 + largo.length + n); p[0] = tipo; p.set(largo, 1); p.set(cuerpo, 1 + largo.length); if (carga) p.set(carga, 1 + largo.length + cuerpo.length); return p;
}
export const conectar = (id, latido = 30) => paquete(0x10, [...texto('MQTT'), 4, 2, latido >> 8, latido & 255, ...texto(id)]);
export const suscribir = tema => paquete(0x82, [0, 1, ...texto(tema), 0]);
export const publicar = (tema, datos) => paquete(0x30, texto(tema), datos);
// Junta los trozos que llegan y entrega paquetes enteros: { tipo, cuerpo }.
export class Lector {
  constructor() { this.b = new Uint8Array(0); }
  mete(trozo) {
    const t = new Uint8Array(this.b.length + trozo.length); t.set(this.b); t.set(trozo, this.b.length); this.b = t; const out = [];
    for (;;) {
      let n = 0, m = 1, i = 1, ok = false; for (; i < this.b.length && i < 5; i++) { n += (this.b[i] & 127) * m; m *= 128; if (!(this.b[i] & 128)) { i++; ok = true; break; } }
      if (!ok || this.b.length < i + n) return out; out.push({ tipo: this.b[0] >> 4, cuerpo: this.b.slice(i, i + n) }); this.b = this.b.slice(i + n);
    }
  }
}
export const leePublicado = c => { const n = c[0] << 8 | c[1]; return { tema: dec.decode(c.subarray(2, 2 + n)), datos: c.slice(2 + n) }; };
// Abre la conexión. alEntrar() cuando ya está suscrito, alMensaje(Uint8Array), alCaer() una sola vez.
export function abrirMqtt(url, tema, { alEntrar, alMensaje, alCaer, WS = globalThis.WebSocket, espera = 7000 }) {
  let vivo = true, latido = null, ultimo = Date.now(); const L = new Lector(); let ws;
  const cae = () => { if (!vivo) return; vivo = false; clearInterval(latido); clearTimeout(tope); try { ws.close(); } catch {} alCaer?.(); };
  const tope = setTimeout(cae, espera);
  try { ws = new WS(url, 'mqtt'); } catch { setTimeout(cae, 0); return { enviar: () => false, cerrar() {} }; }
  ws.binaryType = 'arraybuffer'; ws.onclose = ws.onerror = cae;
  ws.onopen = () => ws.send(conectar('sbr' + Math.random().toString(36).slice(2, 14)));
  ws.onmessage = e => { ultimo = Date.now(); for (const p of L.mete(new Uint8Array(e.data))) {
    if (p.tipo === 2) { if (p.cuerpo[1]) return cae(); ws.send(suscribir(tema)); }
    else if (p.tipo === 9) { if (p.cuerpo[2] & 128) return cae(); clearTimeout(tope); latido = setInterval(() => { if (Date.now() - ultimo > 50000) return cae(); try { ws.send(new Uint8Array([0xC0, 0])); } catch { cae(); } }, 15000); alEntrar?.(); }
    else if (p.tipo === 3) alMensaje?.(leePublicado(p.cuerpo).datos);
  } };
  return { enviar: d => { if (!vivo || ws.readyState !== 1 || ws.bufferedAmount > 60000) return false; ws.send(publicar(tema, d)); return true; }, cerrar: () => { if (!vivo) return; vivo = false; clearInterval(latido); clearTimeout(tope); setTimeout(() => { try { ws.close(); } catch {} }, 150); } };
}
