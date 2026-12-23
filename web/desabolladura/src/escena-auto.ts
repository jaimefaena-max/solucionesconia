import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildCar, paintFor, respiro } from './carModel';
import type { Carroceria, EstadoPieza, Estados, PiezaId } from './tipos';

const ACENTO = '#ff7a2f';   // naranja de la app: pieza por reparar
const PRIMER = '#6b7078';   // imprimación gris: pieza en trabajo

interface Opciones {
  carroceria: Carroceria;
  color: string;
  /** Ángulo inicial en grados; 0 = lateral derecho. */
  angulo: number;
  /** Lo que la persona giró, en grados. */
  giro: () => number;
  estados: () => Estados;
}

/** Estudio con luces largas que dibujan la línea del auto. Se calcula una vez por renderer. */
const entornos = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
function entorno(renderer: THREE.WebGLRenderer) {
  let t = entornos.get(renderer);
  if (t) return t;
  const escena = new THREE.Scene();
  escena.background = new THREE.Color(0x0b0d10);
  const caja = (w: number, h: number, pos: [number, number, number], luz: number, tinte = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(tinte).multiplyScalar(luz), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, .6, 0); escena.add(m);
  };
  for (const s of [1, -1]) {
    caja(22, 2, [0, 11, 2.6 * s], 6);
    caja(20, 1.1, [0, 8, 7.5 * s], 9);
    caja(1.6, 7, [13 * s, 4, 0], 4.5);
    caja(26, 3.4, [0, 3.4, 14 * s], 3.4, 0xdfe8f2);
    caja(26, 1.2, [0, .9, 13 * s], 1.5, 0xc9d3de);
  }
  caja(30, 30, [0, -3, 0], .42, 0xc6ccd4);
  const pm = new THREE.PMREMGenerator(renderer);
  t = pm.fromScene(escena, .012).texture;
  pm.dispose();
  escena.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
  entornos.set(renderer, t);
  return t;
}

/** Une las mallas que comparten material: de más de 100 llamadas de dibujo a menos de 30. */
async function unir(grupo: THREE.Group) {
  grupo.updateMatrixWorld(true);
  const porMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
  grupo.traverse(o => {
    if (!(o instanceof THREE.Mesh)) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    porMaterial.set(o.material, [...(porMaterial.get(o.material) ?? []), g]);
    o.geometry.dispose();
  });
  await respiro();
  const unido = new THREE.Group();
  for (const [mat, gs] of porMaterial) {
    unido.add(new THREE.Mesh(mergeGeometries(gs), mat));
    gs.forEach(g => g.dispose());
  }
  return unido;
}

let texturaSombra: THREE.Texture | undefined;
/** Sombra de contacto: se dibuja y se sube a la GPU una sola vez. */
function sombra() {
  if (texturaSombra) return texturaSombra;
  const w = 256, c = new OffscreenCanvas(w, w), x = c.getContext('2d')!;
  const g = x.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(0,0,0,.92)'); g.addColorStop(.55, 'rgba(0,0,0,.66)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, w);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return (texturaSombra = t);
}

export async function crearAuto(renderer: THREE.WebGLRenderer, o: Opciones) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  scene.environment = entorno(renderer);
  await respiro();
  const camera = new THREE.PerspectiveCamera(26, 3 / 2, .1, 60);

  const auto = await buildCar(o.carroceria, o.color);
  await respiro();
  const grupo = await unir(auto.group);
  await respiro();
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(auto.largo * 1.2, auto.largo * .7),
    new THREE.MeshBasicMaterial({ map: sombra(), transparent: true, depthWrite: false }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = .002;
  grupo.add(piso);
  scene.add(grupo);

  const base = paintFor(o.color), acento = new THREE.Color(ACENTO), negro = new THREE.Color(0);
  const gris = acento.clone().lerp(new THREE.Color(PRIMER), .72), brillo = acento.clone().multiplyScalar(.28);
  const META: Record<EstadoPieza, { color: THREE.Color; emissive: THREE.Color; metalness: number; roughness: number; clearcoat: number }> = {
    pendiente: { color: acento, emissive: brillo, metalness: .05, roughness: .5, clearcoat: .3 },
    proceso: { color: gris, emissive: negro, metalness: 0, roughness: .8, clearcoat: .02 },
    listo: { color: base.color, emissive: negro, metalness: base.metalness, roughness: base.roughness, clearcoat: base.clearcoat },
  };
  /** Acerca cada pieza a su estado. Devuelve true mientras falte. */
  const pintar = (k: number) => {
    const estados = o.estados();
    let falta = false;
    auto.piezas.forEach(({ mat }, id: PiezaId) => {
      const m = META[estados[id] ?? 'listo'];
      const d = Math.abs(m.color.r - mat.color.r) + Math.abs(m.color.g - mat.color.g) + Math.abs(m.color.b - mat.color.b)
        + Math.abs(m.roughness - mat.roughness);
      const f = d < .01 ? 1 : k;
      if (f < 1) falta = true;
      mat.color.lerp(m.color, f); mat.emissive.lerp(m.emissive, f);
      for (const p of ['metalness', 'roughness', 'clearcoat'] as const) mat[p] += (m[p] - mat[p]) * f;
    });
    return falta;
  };
  pintar(1);
  grupo.rotation.y = THREE.MathUtils.degToRad(o.giro());

  return {
    scene, camera,
    ajustar(w: number, h: number) {
      // El largo del auto cabe completo en cualquier giro.
      const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const d = Math.max((auto.largo * .5) / (t * (w / h)), (auto.alto * .82) / t) + .5;
      const a = THREE.MathUtils.degToRad(o.angulo);
      camera.position.set(Math.sin(a) * d, auto.alto * .5 + d * .17, Math.cos(a) * d);
      camera.lookAt(0, auto.alto * .42, 0);
    },
    actualizar(dt: number, auto_: boolean) {
      const meta = THREE.MathUtils.degToRad(o.giro()), falta = meta - grupo.rotation.y;
      const girando = Math.abs(falta) > .002;
      grupo.rotation.y = girando ? grupo.rotation.y + falta * (1 - Math.exp(-dt / 80)) : meta;
      const pintando = pintar(auto_ ? 1 - Math.exp(-dt / 160) : 1);   // sin movimiento propio, el color cambia de una vez
      return girando || pintando;
    },
    soltar() {
      grupo.traverse(m => { if (m instanceof THREE.Mesh) m.geometry.dispose(); });
      (piso.material as THREE.Material).dispose();
      auto.dispose();
    },
  };
}
