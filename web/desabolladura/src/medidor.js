// Solo con ?medir: recuadro con datos para la prueba en un celular real.
import { calidad } from './motor-escenas.js';
import { cuenta } from './main.js';

const caja = document.createElement('div');
caja.setAttribute('aria-hidden', 'true');
caja.style.cssText = 'position:fixed;top:60px;left:8px;z-index:40;padding:6px 10px;border-radius:8px;background:#000c;color:#fff;font:600 13px/1.5 monospace;white-space:pre;pointer-events:none';
document.body.append(caja);

let bloqueo = 0;
new PerformanceObserver(l => l.getEntries().forEach(e => { bloqueo += Math.max(0, e.duration - 50); })).observe({ type: 'longtask', buffered: true });
let cuadros = 0, peor = 0, previo = performance.now(), desde = previo, antes3D = 0;
const inicio = previo;
function tic(t) {
  cuadros++; peor = Math.max(peor, t - previo); previo = t;
  if (t - desde >= 1000) {
    const c = calidad(), vivo = document.querySelector('.en-vivo'), lienzo = document.querySelector('.lienzo-3d');
    caja.textContent = [
      `página ${Math.round(cuadros * 1000 / (t - desde))} c/s  peor ${Math.round(peor)} ms`,
      `3D ${cuenta.cuadros - antes3D} c/s  ${vivo ? 'vivo' : 'póster'}`,
      `escalón ${c.paso}  ${lienzo ? lienzo.dataset.medida : 'sin lienzo'}`,
      `bloqueo ${Math.round(bloqueo)} ms`,
      `${Math.floor((t - inicio) / 60000)} min ${Math.floor((t - inicio) / 1000) % 60} s`,
    ].join('\n');
    cuadros = 0; peor = 0; desde = t; antes3D = cuenta.cuadros;
  }
  requestAnimationFrame(tic);
}
requestAnimationFrame(tic);
