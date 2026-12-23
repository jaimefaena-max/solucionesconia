import { CanvasTexture, SRGBColorSpace, WebGLRenderer } from 'three';
import {
  alCambiarCalidad, automatico, densidad, lienzoCacheado, registrar, soloImagen,
} from './motor-escenas.js';

const MINIMO = .35;   // parte del hueco que debe verse para encender su escena
const VIVAS = 2;      // escenas que se guardan en memoria a la vez
const puestos = new Set();
let renderer = null, activo = null, apagado = false;

function encender() {
  renderer = new WebGLRenderer({
    // Distinto de la skill: sin suavizado, las juntas entre piezas se ven punteadas en densidad 1,5 a 1,75.
    antialias: true, alpha: true, powerPreference: 'high-performance',
  });
  renderer.domElement.className = 'lienzo-3d';
  renderer.domElement.setAttribute('aria-hidden', 'true');   // el texto y el póster ya lo describen
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); apagar(); });
}

function ajustar(p) {
  const w = p.hueco.clientWidth || 1, h = p.hueco.clientHeight || 1;
  const { camera } = p.escena;
  renderer.setPixelRatio(densidad(w, h));
  renderer.setSize(w, h, false);
  if (camera.isPerspectiveCamera) camera.aspect = w / h;
  camera.updateProjectionMatrix();
  p.escena.ajustar?.(w, h);
}

const pintar = p => renderer.render(p.escena.scene, p.escena.camera);

function liberar(p) {
  const promesa = p.promesa;
  p.promesa = p.escena = null;
  promesa?.then(e => e.soltar?.(), () => {});
}

async function activar(p) {
  activo?.hueco.classList.remove('en-vivo');
  activo = p;
  const promesa = p.promesa ??= (async () => {
    if (!renderer) encender();
    return p.crear(renderer);
  })();
  try {
    const escena = await promesa;
    if (activo !== p || p.promesa !== promesa) return;
    p.hueco.append(renderer.domElement);        // el único canvas se muda a esta escena
    await renderer.compileAsync(escena.scene, escena.camera).catch(() => {});
    if (activo !== p || p.promesa !== promesa) return;
    p.escena = escena; p.uso = performance.now();
    ajustar(p);
    [...puestos].filter(o => o.escena && o !== p).sort((a, b) => b.uso - a.uso)
      .slice(VIVAS - 1).forEach(liberar);
    p.vista.pedir();
  } catch {                                     // sin WebGL o modelo caído: queda el póster
    p.fallo = true; p.promesa = null;
    if (activo === p) { activo = null; elegir(); }
  }
}

function elegir() {
  if (apagado || activo?.razon >= MINIMO) return;
  let mejor = null;
  for (const p of puestos) {
    if (!p.fallo && p.razon >= MINIMO && p.razon > (mejor?.razon ?? 0)) mejor = p;
  }
  if (mejor && mejor !== activo) activar(mejor);
}

/** Vuelve a los pósters y devuelve la memoria. No se reintenta en esta visita. */
export function apagar() {
  if (apagado) return;
  apagado = true;
  for (const p of puestos) { p.hueco.classList.remove('en-vivo'); liberar(p); }
  activo = null;
  if (renderer) { renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); }
  renderer = null;
}

alCambiarCalidad(() => {
  if (soloImagen()) apagar();
  else if (activo?.escena) ajustar(activo);     // el motor pide el cuadro siguiente
});

/**
 * «crear(renderer)» devuelve, o promete:
 * { scene, camera, actualizar?(dt, auto) → true si sigue moviéndose, ajustar?(w, h), soltar?() }
 */
export function montar3D(hueco, crear) {
  const p = { hueco, crear, razon: 0, escena: null, promesa: null, uso: 0, fallo: false };
  p.vista = registrar(hueco, dt => {
    if (activo !== p || !p.escena) return false;
    const sigue = p.escena.actualizar?.(dt, automatico()) === true;
    pintar(p);
    hueco.classList.add('en-vivo');
    return sigue;
  });
  const io = new IntersectionObserver(es => { p.razon = es.at(-1).intersectionRatio; elegir(); },
    { threshold: [0, MINIMO, .6, .9] });
  const ro = new ResizeObserver(() => {
    if (activo === p && p.escena) { ajustar(p); pintar(p); }   // redimensionar borra el canvas
  });
  puestos.add(p); io.observe(hueco); ro.observe(hueco);
  return {
    pedir: p.vista.pedir,
    desmontar() {
      io.disconnect(); ro.disconnect(); p.vista.soltar(); puestos.delete(p);
      hueco.classList.remove('en-vivo');
      if (activo === p) { activo = null; renderer?.domElement.remove(); }
      liberar(p); elegir();
    },
  };
}

const texturas = new Map();
/** Textura dibujada en canvas: se dibuja y se sube a la GPU una sola vez por clave. */
export function texturaCacheada(clave, ancho, alto, dibujar) {
  let t = texturas.get(clave);
  if (!t) {
    t = new CanvasTexture(lienzoCacheado(clave, ancho, alto, dibujar));
    t.colorSpace = SRGBColorSpace;
    texturas.set(clave, t);
  }
  return t;
}
/** Para textos que cambian (nombre, precio): soltar la clave vieja al pasar a la nueva. */
export function soltarTextura(clave) { texturas.get(clave)?.dispose(); texturas.delete(clave); }
