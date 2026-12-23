// Hilo aparte: aquí viven three.js, el único contexto WebGL y su reloj. La página nunca espera al 3D.
import { WebGLRenderer } from 'three';
import { crearAuto } from './escena-auto.ts';

const escenas = new Map();          // id → { datos, giro, estados, promesa, lista }
let renderer, activa = null, visible = false, sucio = false, auto = true, raf = 0, previo = 0;
let medidas = { w: 1, h: 1, dpr: 1 };

function ajustar(e) {
  const { w, h, dpr } = medidas, { camera } = e.lista;
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  e.lista.ajustar(w, h);
}

function agendar() { if (!raf && visible && sucio && activa?.lista) raf = requestAnimationFrame(tic); }

function tic(ahora) {
  raf = 0;
  const e = activa;
  if (!visible || !e?.lista) { previo = 0; return; }
  const dt = previo && ahora - previo < 1000 ? ahora - previo : 0;   // 0 = venía de reposo: no se mide
  sucio = e.lista.actualizar(Math.min(dt || 1000 / 60, 100), auto) === true;
  renderer.render(e.lista.scene, e.lista.camera);
  postMessage({ t: 'cuadro', id: e.id, dt });
  previo = sucio ? ahora : 0;
  agendar();
}

async function activar(id) {
  const e = activa = escenas.get(id);
  previo = 0;
  e.promesa ??= crearAuto(renderer, { ...e.datos, giro: () => e.giro, estados: () => e.estados });
  const lista = await e.promesa;
  if (activa !== e) return;
  await renderer.compileAsync(lista.scene, lista.camera).catch(() => {});
  if (activa !== e) return;
  e.lista = lista;
  ajustar(e);
  sucio = true; agendar();
}

const fallar = () => postMessage({ t: 'fallo' });

onmessage = async ({ data: m }) => {
  try {
    if (m.t === 'iniciar') {
      // Con suavizado: sin él, las juntas entre piezas se ven punteadas en densidad 1,5 a 1,75.
      renderer = new WebGLRenderer({ canvas: m.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      m.canvas.addEventListener('webglcontextlost', fallar);
    } else if (m.t === 'estado') {
      const e = escenas.get(m.id) ?? { id: m.id };
      escenas.set(m.id, Object.assign(e, m.v));
      if (e === activa) { sucio = true; agendar(); }
    } else if (m.t === 'medidas') {
      medidas = m.v;
      if (activa?.lista) { ajustar(activa); sucio = true; agendar(); }
    } else if (m.t === 'ver') {
      visible = m.v; auto = m.auto; agendar();
    } else if (m.t === 'activar') await activar(m.id);
  } catch { fallar(); }
};
