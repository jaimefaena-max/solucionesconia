# Desabolladura Premium · página de venta interactiva

Código de `solucionesconia.cl/desabolladura/`, con las 8 escenas del guion aprobado en [`docs/brief-web-desabolladura.md`](../../docs/brief-web-desabolladura.md). `npm run build` compila a `desabolladura/` en la raíz del repo, que es lo que publica `deploy.sh`. **No editar `desabolladura/` a mano:** cambiar aquí, compilar y versionar las dos carpetas. Si cambia el nombre de algún archivo compilado, `deploy.sh` pedirá `--permitir-borrado` por el anterior.

## Verla

```bash
npm install
npm run build
npm run preview   # http://localhost:4180
```

| Dirección | Para qué |
|---|---|
| `/` | La página |
| `/?medir` | Recuadro con cuadros por segundo, escalón de calidad y tiempo |
| `/?3d=no` | Solo pósters: sirve para comparar calor y fluidez |

## Auto 3D

Los dos autos son el modelo **por piezas**, código propio copiado de `desabolladura/src/three/carModel.ts`.
Si cambian colores, ángulos o encuadre, regenerar los pósters de `src/img/` con `herramientas/posters.html` (deja las cuatro imágenes en `window.posters`).

## Cómo se mantiene ágil

- **El 3D corre en un hilo aparte** (`src/taller-3d.js`, `OffscreenCanvas`): la página no espera a three.js ni a la GPU.
- **Las secciones lejanas no se componen** hasta acercarse (`content-visibility`).
- **Tipografía sin cambio a mitad de carga** (`font-display: optional`): con red lenta, la primera visita puede verse con la letra de respaldo.
- En iPhone con iOS 16 o anterior queda la foto del auto en vez del 3D.

## Medido el 2026-12-23

Chrome en el PC, celular emulado de 360 px, CPU frenada 4× y red de 1,6 Mbps. Mediana de 7 cargas alternadas.

| Medida | Actual | Nueva | Límite |
|---|---|---|---|
| Texto o imagen principal visible (LCP) | 1,35 s | 1,06 s | 2,5 s ✅ |
| Saltos de contenido (CLS) | 0,001 | 0 | 0,1 ✅ |
| Bloqueo al cargar | 206 ms | **33 ms** (peor: 72) | 200 ms ✅ |

- El bloqueo suma lo que pasa de 50 ms en cada tarea larga, desde que se abre hasta 6,5 s después. Antes de estos cambios era 546 ms (mediana de 3). No se midió con Lighthouse.
- También probado: un solo canvas, cero dibujos en 5 s de reposo, movimiento reducido, ahorro de datos (no baja el 3D), sin JavaScript, teclado, y sin desborde de 360 a 1920 px.
- **Sin probar en un celular modesto** (3 a 4 GB). Solo se probó en uno de gama alta, ver abajo.

### Celular real: Xiaomi 11T Pro, Android 13 (2026-12-23)

Probado **antes** de pasar el 3D a un hilo aparte; hay que repetir una pasada corta.

| Prueba | Resultado | Cómo se sabe |
|---|---|---|
| Girar el auto | 61 c/s, peor cuadro 17 ms, escalón 0 | Captura del recuadro |
| Bajar la página apenas abre | Sin trabas | Observado por Jaime, sin captura |
| Deslizar partiendo sobre el auto y sobre un deslizador | La página baja y el valor no cambia | Observado por Jaime |
| Calor al usarlo | No se calienta | Observado por Jaime |

Es un equipo de gama alta: este resultado no garantiza la fluidez en uno modesto.

## Prueba en un Android real

Mejor un equipo modesto (3 a 4 GB). Batería sobre 30 %, sin cargador, sin ahorro de energía, brillo a la mitad. Abrir en Chrome con `/?medir`. El recuadro también muestra el `bloqueo` acumulado: apenas aparece el auto, y sin tocar nada, debe estar bajo 200 ms.

### 1. Fluidez del scroll

| Qué hacer | Está bien si | Anotar |
|---|---|---|
| Abrir y bajar de inmediato, sin esperar | A lo más un tirón corto cuando aparece el 3D | ¿Se traba? ¿Cuánto? |
| Bajar y subir la página completa tres veces | `página` queda cerca de 60 c/s (o 90/120) | El número más bajo |
| Pasar rápido entre los dos autos | Nunca se ve un cuadro negro ni vacío | Si parpadea |
| Dejar el auto quieto 5 segundos | `3D` marca 0 c/s | Si no llega a 0 |

### 2. Tacto

| Qué hacer | Está bien si |
|---|---|
| Arrastrar el auto hacia el lado | Gira pegado al dedo y la página no se mueve |
| Poner el dedo **sobre el auto** y deslizar hacia arriba | La página baja normal |
| Deslizar hacia arriba partiendo **sobre un deslizador** | La página baja y el valor no cambia |
| Mover el avance de 0 a 100 | Cambian piezas, porcentaje y mensaje, sin saltos |
| Usar todo con el pulgar de una mano | Ningún botón cuesta ni se toca el vecino |

### 3. Calor

| Qué hacer | Está bien si |
|---|---|
| Girar los autos sin parar 2 minutos | Tibio, nunca incómodo; `escalón` se mantiene o baja solo |
| Dejar la página abierta y quieta 3 minutos | No se calienta |
| Si se calienta, repetir con `/?3d=no` | Si ahí no calienta, el culpable es el 3D |

Mandar: modelo del celular, una captura del recuadro girando el auto y otra bajando la página, y lo que haya fallado.
