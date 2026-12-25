// TALLER: calcula las muestras de sonido fuera del hilo principal para que la carrera no dé tirones.
import { MELODICOS, PERCUSION, CASCOS, silbatoTren, traqueteo, aleteo } from './instrumentos.js';
const EFECTOS = { silbatoTren, traqueteo, aleteo };
self.onmessage = ({ data }) => { for (const [k, tipo, a, b] of data) { try { const d = tipo === 'nota' ? MELODICOS[a][0](b) : tipo === 'golpe' ? PERCUSION[a]() : tipo === 'casco' ? CASCOS[a](b) : EFECTOS[a](); self.postMessage([k, d, tipo], [d.buffer]); } catch (e) { self.postMessage([k, null, String(e)]); } } };
