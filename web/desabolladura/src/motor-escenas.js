const reducido = matchMedia('(prefers-reduced-motion: reduce)');
const tactil = matchMedia('(pointer: coarse)').matches;
const red = navigator.connection;               // Safari y Firefox no lo informan
const nucleos = navigator.hardwareConcurrency || 4;
const memoria = navigator.deviceMemory || 8;    // solo Chromium lo informa

const ESCALONES = [
  { dpr: 1.75, auto: true },
  { dpr: 1.5, auto: true },
  { dpr: 1.25, auto: true },
  { dpr: 1, auto: true },
  { dpr: 1, auto: false },
  { dpr: 0, auto: false },                      // solo póster
];
let paso = memoria <= 2 ? 2 : nucleos <= 4 || memoria <= 4 ? 1 : 0;

const oyentes = new Set();

export const calidad = () => ({ paso, ...ESCALONES[paso] });
/** ¿Se permite el movimiento que nadie pidió? (giros, flotación, bucles) */
export const automatico = () => ESCALONES[paso].auto && !reducido.matches;
/** Ahorro de datos, 2G o equipo que no pudo: no se descarga ni se dibuja 3D. */
export const soloImagen = () =>
  ESCALONES[paso].dpr === 0 || !!red?.saveData || /(^|-)2g$/.test(red?.effectiveType ?? '');
export const alCambiarCalidad = fn => { oyentes.add(fn); return () => oyentes.delete(fn); };

/** Densidad de dibujo para un lienzo de w×h, con tope de píxeles por cuadro. */
export function densidad(w, h) {
  const tope = tactil ? 1_000_000 : 2_100_000;
  const porArea = Math.sqrt(tope / Math.max(1, w * h));
  return Math.max(1, Math.min(devicePixelRatio || 1, ESCALONES[paso].dpr, porArea));
}

function avisar() { oyentes.forEach(fn => fn()); }

let muestras = [], anterior = 0, topeSistema = false;
/** Tiempo entre dos cuadros 3D seguidos: si el equipo no da, baja la calidad. */
export function medir(dt) {
  if (topeSistema || paso === ESCALONES.length - 1) return;
  muestras.push(dt);
  if (muestras.length < 40) return;
  const mediana = muestras.sort((a, b) => a - b)[20];
  muestras = [];
  if (mediana <= 28) { anterior = 0; return; }
  if (anterior && mediana > anterior * .9 && mediana <= 36) { topeSistema = true; return; }
  anterior = mediana;
  paso = Math.min(ESCALONES.length - 1, paso + (mediana > 60 ? 2 : 1));
  avisar();
}

reducido.addEventListener('change', avisar);
document.addEventListener('visibilitychange', () => { muestras = []; });

/** Ejecuta «fn» una vez, con la página ya cargada, cuando «el» está por entrar en pantalla. */
export function cuandoAcerque(el, fn, margen = '600px') {
  const mirar = () => {
    const io = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); }
    }, { rootMargin: margen });
    io.observe(el);
  };
  const libre = () => ('requestIdleCallback' in window
    ? requestIdleCallback(mirar, { timeout: 1500 }) : setTimeout(mirar, 300));
  if (document.readyState === 'complete') libre(); else addEventListener('load', libre, { once: true });
}

/** Arrastre horizontal con dedo o mouse. El gesto vertical sigue bajando la página. */
export function arrastrar(el, alMover) {
  let x = null;
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.target.closest('a, button, input, label')) return;
    x = e.clientX; el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (x === null || !e.isPrimary) return;
    alMover(e.clientX - x); x = e.clientX;
  });
  for (const fin of ['pointerup', 'pointercancel']) el.addEventListener(fin, () => { x = null; });
}
