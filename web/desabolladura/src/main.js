import { arrastrar, automatico, cuandoAcerque, soloImagen } from './motor-escenas.js';
import { AVANCE, ETAPAS, PORTADA } from './autos.js';
import fotoRecibido from './img/recibido.webp';
import fotoTrabajo from './img/trabajo.webp';
import fotoListo from './img/listo.webp';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const opciones = new URLSearchParams(location.search);
/** Cuadros 3D pedidos; lo lee el medidor (?medir). */
export const cuenta = { cuadros: 0 };

/** Corta el arranque en tareas cortas para que la página responda entre medio. */
const respiro = () => new Promise(r => { setTimeout(r); });

/** Monta un auto en su hueco cuando se acerca. Con ahorro de datos, sin WebGL o con ?3d=no queda el póster. */
function auto3D(hueco, datos, giro, estados, alMontar) {
  cuandoAcerque(hueco, async () => {
    if (soloImagen() || opciones.get('3d') === 'no') return;
    try {
      const { montar3D, puede3D } = await import('./lienzo-3d.js');
      if (puede3D()) alMontar(montar3D(hueco, datos, () => ({ giro: giro(), estados: estados() }), () => { cuenta.cuadros++; }));
    } catch { /* sin red a mitad de camino: queda el póster */ }
  });
}

/* Al bajar la página con el dedo sobre un deslizador, Android ya le cambió el valor: se devuelve. */
$$('input[type=range]').forEach(barra => {
  let antes;
  barra.addEventListener('pointerdown', () => { antes = barra.value; });
  barra.addEventListener('pointercancel', () => {
    barra.value = antes;
    barra.dispatchEvent(new Event('input', { bubbles: true }));
  });
});

/* 1 · Portada */
{
  const hueco = $('#auto-portada'), barra = $('#giro-portada'), botones = $$('.fichas button');
  let giro = 0, fase = 'pendiente', vista, relojes = [];
  const poner = f => {
    fase = f;
    botones.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fase === f)));
    vista?.pedir();
  };
  const cortar = () => { relojes.forEach(clearTimeout); relojes = []; };
  botones.forEach(b => b.addEventListener('click', () => { cortar(); poner(b.dataset.fase); }));
  barra.addEventListener('input', () => { giro = barra.valueAsNumber; vista?.pedir(); });
  arrastrar(hueco, dx => {
    giro += dx * .5;
    barra.valueAsNumber = ((giro + 180) % 360 + 360) % 360 - 180;
    vista?.pedir();
  });
  auto3D(hueco, PORTADA, () => giro, () => ({ capot: fase }), v => {
    vista = v;
    // La reparación se cuenta una sola vez (3 s) al aparecer el 3D; después la GPU queda en reposo.
    const ojo = new MutationObserver(() => {
      if (!hueco.classList.contains('en-vivo')) return;
      ojo.disconnect();
      if (automatico() && fase === 'pendiente') relojes = [setTimeout(poner, 1200, 'proceso'), setTimeout(poner, 2700, 'listo')];
    });
    ojo.observe(hueco, { attributeFilter: ['class'] });
  });
}

await respiro();
/* 2 · Pasos: pestañas con flechas del teclado */
{
  const tabs = $$('.pasos-lista button'), paneles = $$('.pasos-detalle li');
  $('.pasos-detalle').setAttribute('role', 'presentation');
  paneles.forEach(p => { p.setAttribute('role', 'tabpanel'); });
  const elegir = (i, foco) => {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    paneles.forEach((p, k) => p.classList.toggle('activo', k === i));
    if (foco) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elegir(i));
    t.addEventListener('keydown', e => {
      const n = tabs.length;
      const a = { ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i + n - 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
      if (a !== undefined) { e.preventDefault(); elegir(a, true); }
    });
  });
  elegir(0);
}

await respiro();
/* 3 · Avance */
{
  const hueco = $('#auto-avance'), barra = $('#avance-barra'), foto = $('#foto-avance');
  const fotos = { recibido: fotoRecibido, trabajo: fotoTrabajo, listo: fotoListo };
  let giro = 0, etapa = ETAPAS[0], vista;
  const aviso = n => (n < 25 ? 'Hola. Recibimos tu auto. El presupuesto ya está en tu portal.'
    : n < 100 ? `Hola. Tu auto avanzó a ${n} %. ${etapa.texto} Mira las fotos en tu portal.`
      : 'Hola. Tu auto está listo para retirar. Puedes verlo en 3D en tu portal.');
  const mostrar = () => {
    const n = barra.valueAsNumber;
    etapa = ETAPAS.find(e => n <= e.hasta);
    $('#pct').textContent = `${n} %`;
    $('#etapa').textContent = etapa.texto;
    $('#aviso').textContent = aviso(n);
    const src = fotos[etapa.foto];
    if (foto.getAttribute('src') !== src) foto.src = src;
    vista?.pedir();
  };
  barra.addEventListener('input', mostrar);
  barra.addEventListener('change', () => { $('#avance-dicho').textContent = etapa.texto; });
  arrastrar(hueco, dx => { giro += dx * .5; vista?.pedir(); });
  auto3D(hueco, AVANCE, () => giro, () => etapa.e, v => { vista = v; });
  mostrar();
}

await respiro();
/* 5 · Costo por hora: misma fórmula que desabolladura/src/lib/costos.ts (calculoMes) */
{
  const HORAS_SEMANA = 42, RECARGO = .12, OCUPACION = .8, SEMANAS_MES = 52 / 12;
  const plata = n => `$${Math.round(n).toLocaleString('es-CL')}`;
  const calcular = () => {
    const n = $('#c-n').valueAsNumber, sueldo = $('#c-s').valueAsNumber, gastos = $('#c-g').valueAsNumber;
    const hora = (n * sueldo * (1 + RECARGO) + gastos) / (n * HORAS_SEMANA * SEMANAS_MES * OCUPACION);
    $('#o-n').textContent = n; $('#o-s').textContent = plata(sueldo); $('#o-g').textContent = plata(gastos);
    $('#hora').textContent = plata(hora);
  };
  $('#calc').addEventListener('input', calcular);
  $('#calc').addEventListener('change', () => { $('#hora-dicha').textContent = `${$('#hora').textContent} por hora`; });
  $('#calc').addEventListener('submit', e => e.preventDefault());
  calcular();
}

await respiro();
/* 6 · Quién ve qué */
$('.perfiles').addEventListener('change', e => { $('.ve-cuerpo').dataset.perfil = e.target.value; });

/* Barra fija del celular: se oculta si ya hay un botón de la demo a la vista */
{
  const barra = $('#barra-fija'), vistos = new Set();
  barra.classList.add('oculta');
  const io = new IntersectionObserver(es => {
    es.forEach(e => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)));
    barra.classList.toggle('oculta', vistos.size > 0);
  });
  $$('main .cta-demo').forEach(b => io.observe(b));
}

/* Sofía se descarga solo al pedirla. Su API acepta únicamente el dominio real: fuera de él, el enlace abre el correo. */
if (/(^|\.)solucionesconia\.cl$/.test(location.hostname)) {
  let cargando = false;
  const pedir = () => window.SolucionesconiaVendedorIA.open();
  /** El chat escucha un instante después de cargar: se insiste hasta que avisa «sofia:abierto» (tope 5 s). */
  const abrirAlEstarListo = siNoAbre => {
    let intentos = 0;
    const reloj = setInterval(() => {
      if (++intentos > 50) { listo(); siNoAbre(); } else pedir();
    }, 100);
    const listo = () => { clearInterval(reloj); cargando = false; removeEventListener('sofia:abierto', listo); };
    addEventListener('sofia:abierto', listo);
  };
  $$('[data-sofia]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    if (cargando) return;                         // doble toque: el widget se pide una sola vez
    if (window.SolucionesconiaVendedorIA) { pedir(); return; }
    cargando = true;
    const correo = () => { cargando = false; location.href = a.href; };
    const s = document.createElement('script');
    s.src = 'https://admin.solucionesconia.cl/widget/vendedor-ia-v17.js?v=20261014-embudo';
    s.onload = () => abrirAlEstarListo(correo);
    s.onerror = () => { s.remove(); correo(); };
    document.body.append(s);
  }));
}

if (opciones.has('medir')) import('./medidor.js');
