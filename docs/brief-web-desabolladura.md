---
titulo: Brief y guion — versión interactiva de /desabolladura/
fecha: 2026-12-23
skill: web-interactiva-agil (primer caso real)
estado: aprobado por Jaime el 2026-12-23; reemplaza la página de venta ese mismo día. Código en web/desabolladura/
---

# Brief: Desabolladura Premium

Página que se rehace: `https://www.solucionesconia.cl/desabolladura/` (reemplazada el 2026-12-23).
Fuentes: **[P]** página actual `desabolladura/index.html` · **[E]** su plano `docs/specs/2026-11-25-pagina-desabolladura.md` · **[A]** repo de la app `desabolladura` · **[J]** decisión de Jaime.
Estados: ✅ confirmado · 🟡 por confirmar, no se publica · ⛔ falta.

## Resumen

```text
Promesa:    Cada auto del taller, a la vista: de la recepción al cobro.
Acción:     Probar la demo → https://taller.solucionesconia.cl/ (responde 200 el 2026-12-23)
Hechos:     El cliente ve su auto en 3D con patente y código · el trabajador no ve precios ·
            el adicional pide aprobación antes de seguir
Duda clave: 🟡 «¿Mis clientes van a dejar de llamar para saber cómo va su auto?»
Falta:      Ver «Pendientes»
```

## 1. Negocio y objetivo

| Campo | Respuesta | Fuente | Estado |
|---|---|---|---|
| 🔒 Qué vende | App que ordena un taller de desabolladura y pintura: recibe, repara, avisa y cobra | [P] | ✅ |
| 🔒 A quién y qué problema | Dueños y administradores de talleres, de 35 a 60 años, que trabajan con compañías de seguros y pierden horas respondiendo «¿cómo va mi auto?» | [A] `docs/spec-video-publicitario.md` §1 | ✅ |
| 🔒 Acción principal | Probar la demo | [P] | ✅ |
| 🔒 Destino real | `https://taller.solucionesconia.cl/`, pestaña nueva | [P], comprobado | ✅ |
| Acción secundaria | «Conversar con Sofía» (chat; respaldo: Cal.com y correo) | [P] | ✅ |
| Precio | Sin cifra: «depende del tamaño del taller y de lo que haya que adaptar» | [P], [E] §3 | ✅ |
| Zona | Santiago y Región de Valparaíso, como foco comercial | [A] spec del video | 🟡 |
| De dónde llega la gente | Portada de la agencia, sección Demos | [P] | ✅ |
| Cómo se sabrá si funcionó | Hoy **no se mide**: la página está fuera del embudo (`data-embudo="no"`) | [E] C7 | ⛔ |

## 2. Por qué comprar aquí

| Campo | Respuesta | Fuente | Estado |
|---|---|---|---|
| 🔒 Hecho 1 | El cliente entra con su patente y un código, ve su auto en 3D y aprueba el presupuesto | [A] `README.md`, `src/pages/Cliente.tsx` | ✅ |
| 🔒 Hecho 2 | Solo el administrador ve montos | [A] `README.md`, [J] | ✅ |
| 🔒 Hecho 3 | Lo que aparece al desarmar vuelve a pedir aprobación | [A] `src/lib/adicionales.ts` | ✅ |
| Dudas de los talleres | Seis preguntas de la página actual. Las escribimos nosotros, no salen de talleres reales | [P] | 🟡 |
| Qué no hace | El aviso de WhatsApp queda escrito, pero **lo envía una persona** | [A] spec del video §4 | ✅ |
| Qué no hace | Lo publicado es una **demo sin servidor**: guarda en el navegador. La versión para un taller se implementa con el cliente | [A] `README.md`, «Límites» | ✅ |
| Garantía | «Pagas cuando funciona» está aprobado para la agencia; no está en esta página | [J] | 🟡 |

## 3. Pruebas

| Prueba | Material | Permiso | Estado |
|---|---|---|---|
| Testimonios, casos, logos de talleres | No hay talleres clientes | — | ⛔ **La página no lleva esta sección** |
| Cifras propias | No hay | — | ⛔ No se publican |
| Capturas reales de la app, con datos ficticios | `assets/desabolladura/*-20261125-*.webp` | Propias | ✅ con el rótulo «datos de ejemplo» |

## 4. Marca y material

| Campo | Respuesta | Fuente | Estado |
|---|---|---|---|
| 🔒 Marca | Soluciones con IA: fondo noche, acento cian, tipografía Inter. El naranja del taller marca solo las piezas por reparar | `DESIGN.md`, [A] | ✅ |
| 🔒 Imágenes propias | Cinco capturas y las fotos del 3D | [P], [A] | ✅ |
| 3D por piezas | Hecho en código: cada pieza se pinta sola. 12 KB más la librería | [A] `src/three/carModel.ts` | ✅ |

## 5. Técnica y legal

| Campo | Respuesta | Fuente | Estado |
|---|---|---|---|
| 🔒 Repo y publicación | `solucionesconia`, a mano con `deploy.sh`. Un push **no** publica | `CLAUDE.md` | ✅ |
| 🔒 Lugar del prototipo | `web/desabolladura/`; compila a `desabolladura/`, que está en la lista `PUBLICAR` de `deploy.sh` | `deploy.sh:41` | ✅ |
| CSP | `script-src 'self' 'unsafe-inline'`; `three` va servido desde el propio dominio | [E] | ✅ |
| Datos personales | La página no pide ninguno. La calculadora corre en el navegador y no envía nada | Diseño | ✅ |
| Rubro regulado | No. Se cita el plazo de 30 días de las facturas (Ley 19.983) | [A] `src/lib/cobranza.ts` | ✅ |
| Formato | Estándar: 8 escenas | [J] | ✅ |

---

# Guion: 8 escenas

| # | Id | Mensaje | Interacción | Versión quieta | Fuente | Peso |
|---|---|---|---|---|---|---|
| 1 | A1 | Cada auto, a la vista: de la recepción al cobro | Girar el auto por piezas; el capot pasa de «por reparar» a «reparado» | Foto del auto, promesa y botón | [P], [A] `HeroAuto.tsx` | W |
| 2 | E1 | Cuatro pasos, desde que entra hasta que se cobra | Tocar recepción, presupuesto, reparación o cobro | Los cuatro pasos en lista | [P] «Cómo funciona» | L |
| 3 | D4 | Tu cliente ve su auto, no te llama | Mover el avance de 0 a 100 %: cambian las piezas del auto, la etapa y el aviso que recibe | Tres momentos con foto y texto | [A] `Landing.tsx`, etapas | W |
| 4 | C1 | Lo que antes dependía de la memoria queda registrado | Ninguna: tres hechos y la captura de cobranza | La misma | Hechos 1 a 3 | L |
| 5 | D2 | ¿Cuánto te cuesta una hora de taller? | Trabajadores, sueldo bruto y gastos del mes → costo por hora | Un caso resuelto, rotulado como ejemplo | [A] `src/lib/costos.ts:311-315` | L |
| 6 | C5 | Cada uno ve lo suyo, y solo lo suyo | Elegir trabajador, administrador o cliente: qué ve y qué no ve | Las tres listas, con sus capturas | [P] «Tres miradas» | L |
| 7 | F2 | Tus dudas, resueltas | Abrir cada pregunta | Funciona sin JavaScript | [P], seis preguntas | L |
| 8 | F3 | Pruébala ahora, con datos de ejemplo | Botón «Probar la demo» y enlace a Sofía | La misma | [P] | L |

- **Acción principal:** «Probar la demo», en las escenas 1, 3 y 8. En el celular, barra fija que se oculta si ya hay un botón a la vista.
- **3D:** 2 escenas (1 y 3), separadas, con un solo canvas compartido.
- **Escena 5:** misma fórmula de la app. Muestra sus supuestos (42 h semanales, 12 % de recargo sobre el sueldo, 80 % de horas productivas) y dice «estimación».

## Diferencias con la página actual

| Actual | Nueva |
|---|---|
| Ocho secciones para leer | Ocho escenas; cinco se tocan |
| El 3D se ve en una captura | El 3D se gira y cambia con el avance |
| «¿Te suena?»: cuatro problemas en tarjetas | Cada problema abre la escena que lo resuelve |
| Ocho tarjetas de funciones | Repartidas entre los pasos y lo que ve cada uno |

## Pendientes

Ninguno bloquea el prototipo.

| Dato | Mientras tanto |
|---|---|
| Dudas reales de los talleres | Se mantienen las seis actuales |
| «Pagas cuando funciona» en esta página | No se incluye |
| Cómo medir el resultado | Sin medición, igual que hoy |

## Evidencia usada

| Práctica | Caso | Solidez | En la página |
|---|---|---|---|
| Página rápida | [Rakuten 24](https://web.dev/case-studies/rakuten): +33 % de conversión | Prueba A/B | 3D en un hilo aparte; la foto se ve primero |
| Botón fijo en el celular | [Zipify](https://zipify.com/mobile-sticky-button-split-test-results/): +9 % de pedidos | Prueba A/B publicada por el proveedor | «Probar la demo» siempre a mano |
| Producto en 3D | [Rebecca Minkoff](https://www.shopify.com/case-studies/rebecca-minkoff): 27 % más probabilidad de compra entre quienes lo usan | Correlación, no prueba causa | Dos autos que se giran y cambian |

Son resultados de otras empresas: no predicen el nuestro y no se citan en la página.
