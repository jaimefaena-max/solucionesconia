// Lado de la página: decide qué hueco lleva el único canvas y le avisa al hilo del 3D (taller-3d.js).
import { alCambiarCalidad, automatico, densidad, medir, soloImagen } from './motor-escenas.js';

const MINIMO = .35;   // parte del hueco que debe verse para encender su escena
const puestos = new Set();
let hilo = null, lienzo = null, activo = null, apagado = false;

/** Sin canvas en segundo plano (iPhone con iOS 16 o anterior, navegadores viejos) queda el póster. */
export const puede3D = () => 'OffscreenCanvas' in window && 'transferControlToOffscreen' in HTMLCanvasElement.prototype;

function encender() {
  lienzo = document.createElement('canvas');
  lienzo.className = 'lienzo-3d';
  lienzo.setAttribute('aria-hidden', 'true');   // el texto y el póster ya lo describen
  hilo = new Worker(new URL('./taller-3d.js', import.meta.url), { type: 'module' });
  hilo.onerror = apagar;
  hilo.onmessage = ({ data: m }) => {
    if (m.t === 'fallo') { apagar(); return; }
    if (activo?.id !== m.id) return;
    activo.hueco.classList.add('en-vivo');
    activo.alDibujar?.();
    if (m.dt) medir(m.dt);
  };
  const canvas = lienzo.transferControlToOffscreen();
  hilo.postMessage({ t: 'iniciar', canvas }, [canvas]);
}

function medidas(p) {
  const w = p.hueco.clientWidth || 1, h = p.hueco.clientHeight || 1, dpr = densidad(w, h);
  lienzo.dataset.medida = `${Math.floor(w * dpr)}×${Math.floor(h * dpr)}`;
  hilo.postMessage({ t: 'medidas', v: { w, h, dpr } });
}
const ver = () => hilo?.postMessage({ t: 'ver', v: !!activo && activo.razon > 0, auto: automatico() });

function elegir() {
  if (apagado || activo?.razon >= MINIMO) return;
  let mejor = null;
  for (const p of puestos) if (p.razon >= MINIMO && p.razon > (mejor?.razon ?? 0)) mejor = p;
  if (!mejor || mejor === activo) return;
  if (!hilo) encender();
  activo?.hueco.classList.remove('en-vivo');
  activo = mejor;
  activo.hueco.append(lienzo);                  // el único canvas se muda a esta escena
  medidas(activo);
  activo.pedir();
  hilo.postMessage({ t: 'activar', id: activo.id });
}

/** Vuelve a los pósters y devuelve la memoria. No se reintenta en esta visita. */
export function apagar() {
  if (apagado) return;
  apagado = true; activo = null;
  for (const p of puestos) p.hueco.classList.remove('en-vivo');
  hilo?.terminate(); lienzo?.remove();
  hilo = lienzo = null;
}

alCambiarCalidad(() => {
  if (soloImagen()) apagar();
  else if (activo) { medidas(activo); ver(); }
});

/** «datos» describe el auto; «leer()» entrega { giro, estados } cada vez que se llama a pedir(). */
export function montar3D(hueco, datos, leer, alDibujar) {
  const p = {
    id: hueco.id, hueco, razon: 0, alDibujar,
    pedir() { hilo?.postMessage({ t: 'estado', id: p.id, v: { datos, ...leer() } }); },
  };
  puestos.add(p);
  new IntersectionObserver(es => { p.razon = es.at(-1).intersectionRatio; elegir(); if (p === activo) ver(); },
    { threshold: [0, MINIMO, .6, .9] }).observe(hueco);
  new ResizeObserver(() => { if (p === activo) medidas(p); }).observe(hueco);
  return p;
}
