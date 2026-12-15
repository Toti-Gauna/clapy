<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Transiciones

Pases de una escena a otra, a pantalla completa y con sonido.

[← Catálogo](README.md) · 40 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Portal de píxeles](#tr-pixel-portal) | `tr-pixel-portal` | 3 s | glitch, whoosh, hit |
| [Iris circular](#tr-circle-iris) | `tr-circle-iris` | 3 s | whoosh-reverse, pop, swoosh |
| [Franjas diagonales](#tr-stripes) | `tr-stripes` | 3 s | whoosh, swoosh |
| [Persiana](#tr-shutter) | `tr-shutter` | 3 s | shutter |
| [Pantalla partida](#tr-split) | `tr-split` | 3 s | tick, whoosh |
| [Empuje con barra](#tr-push-bar) | `tr-push-bar` | 3 s | swoosh |
| [Corte glitch](#tr-glitch-cut) | `tr-glitch-cut` | 3 s | glitch, hit |
| [Destello invertido](#tr-flash-invert) | `tr-flash-invert` | 3 s | tick, impact |
| [Mosaico](#tr-mosaic) | `tr-mosaic` | 3 s | type, pop |
| [Mancha de tinta](#tr-ink-blob) | `tr-ink-blob` | 3 s | pop, whoosh |
| [Barrido con forma](#tr-shape-wipe) | `tr-shape-wipe` | 3 s | pop, whoosh |
| [Paneo látigo](#tr-whip-pan) | `tr-whip-pan` | 3 s | swoosh |
| [Barrido de luz](#tr-light-sweep) | `tr-light-sweep` | 3 s | whoosh, sparkle |
| [Zoom a través](#tr-zoom-through) | `tr-zoom-through` | 3 s | whoosh, hit |
| [Barrido de reloj](#tr-clock-wipe) | `tr-clock-wipe` | 3 s | whoosh, tick |
| [Chevrones](#tr-chevrons) | `tr-chevrons` | 3 s | swoosh, whoosh |
| [Persiana 3D](#tr-blinds-3d) | `tr-blinds-3d` | 3 s | swoosh, click, whoosh |
| [Grilla de cartas](#tr-grid-flip) | `tr-grid-flip` | 3 s | type, swoosh, whoosh |
| [Cubo 3D](#tr-cube) | `tr-cube` | 3 s | whoosh, click |
| [Vuelta de página](#tr-page-turn) | `tr-page-turn` | 3 s | swoosh, whoosh |
| [Molinete](#tr-pinwheel) | `tr-pinwheel` | 3 s | swoosh, pop, whoosh |
| [Papel rasgado](#tr-paper-tear) | `tr-paper-tear` | 3 s | swoosh, hit, click, whoosh |
| [Trama de puntos](#tr-halftone) | `tr-halftone` | 3 s | swish-up, pop, whoosh |
| [Zigzag](#tr-zigzag) | `tr-zigzag` | 3 s | swoosh, whoosh |
| [Código de barras](#tr-barcode) | `tr-barcode` | 3 s | type, ding, swoosh |
| [Onda](#tr-ripple) | `tr-ripple` | 3 s | pop, ding, whoosh |
| [Hexágonos](#tr-hexagons) | `tr-hexagons` | 3 s | pop, swoosh |
| [Palabra portal](#tr-type-mask) | `tr-type-mask` | 3 s | swoosh, pop, whoosh |
| [Palabras en carrera](#tr-word-wipe) | `tr-word-wipe` | 3 s | swoosh, whoosh |
| [Tarjetas](#tr-card-stack) | `tr-card-stack` | 3 s | click, swoosh, pop |
| [Giro 3D](#tr-flip-3d) | `tr-flip-3d` | 3 s | whoosh, click |
| [Puertas](#tr-doors) | `tr-doors` | 3 s | swoosh, hit, click, whoosh |
| [Giro con estela](#tr-spin) | `tr-spin` | 3 s | whoosh, swoosh |
| [Deslizamiento elástico](#tr-elastic-slide) | `tr-elastic-slide` | 3 s | swoosh, pop |
| [Caída con rebote](#tr-drop-bounce) | `tr-drop-bounce` | 3 s | whoosh, impact, hit, tick |
| [Separación RGB](#tr-rgb-split) | `tr-rgb-split` | 3 s | whoosh, glitch |
| [Arrastre de píxeles](#tr-pixel-sort) | `tr-pixel-sort` | 3 s | swoosh, whoosh, glitch |
| [Apagado de tele](#tr-tv-off) | `tr-tv-off` | 3 s | click, whoosh-reverse, pop, swish-up |
| [Filtración de luz](#tr-light-leak) | `tr-light-leak` | 3 s | whoosh-reverse, sparkle, swoosh |
| [Rollo de película](#tr-film-roll) | `tr-film-roll` | 3 s | shutter, swoosh, click, tick |

---

<a id="tr-pixel-portal"></a>

### Portal de píxeles

`tr-pixel-portal` · 3 s · paleta de muestra `cinetica` · sonido: glitch, whoosh, hit

![Portal de píxeles en 16:9, 9:16 y 1:1](../previews/tr-pixel-portal.jpg)

La transición insignia: la escena que sale se rompe en píxeles, un anillo dentado de bloques de color se abre desde un punto con la escena nueva adentro, los bloques vuelan hacia la cámara y la imagen nueva se enfoca.

![Secuencia de Portal de píxeles](../previews/tr-pixel-portal.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `seed` | `{"x":0.5,"y":0.5}` | Punto donde se abre el portal, de 0 a 1 ({ x: 0.5, y: 0.5 } es el centro). Ponelo sobre lo importante de la escena que entra. |
| `blockSize` | `36` | Tamaño de los bloques de píxel, en u (36 por defecto; 24 es más fino, 60 más grueso). |
| `sound` | `true` | Si suenan el glitch, el whoosh y el golpe en los cuadros justos de la transición. |

**Consejos**

- Funciona mejor entre dos escenas muy distintas (un título y una cámara, una pantalla y una cara): el anillo de color tapa el corte.
- Poné la semilla sobre la cara o el objeto de la escena nueva, así lo primero que se ve adentro del portal es lo importante.
- Usalo una o dos veces por video, en los cambios de tema; para cortes rápidos dentro del mismo tema, mejor un corte glitch o un empuje.

**Código:** [`src/elements/transitions/PixelPortal.tsx`](../../src/elements/transitions/PixelPortal.tsx) · exporta `PIXEL_PORTAL_DEFAULTS`, `pixelPortalTiming`, `pixelPortal`, `pixelPortalEntry`

```bash
npx remotion render src/index.ts tr-pixel-portal out/tr-pixel-portal.mp4 --props='{"preset":"vertical-1080","palette":"cinetica"}'
```

> **Pedíselo a Claude:** Sumá **Portal de píxeles** (`tr-pixel-portal`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `cinetica`.

---

<a id="tr-circle-iris"></a>

### Iris circular

`tr-circle-iris` · 3 s · paleta de muestra `amarillo-negro` · sonido: whoosh-reverse, pop, swoosh

![Iris circular en 16:9, 9:16 y 1:1](../previews/tr-circle-iris.jpg)

El clásico iris de cine: la escena se cierra en un círculo con un anillo de tinta que persigue el borde, queda un punto que late y la escena nueva se abre desde ahí.

![Secuencia de Iris circular](../previews/tr-circle-iris.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `seed` | `{"x":0.5,"y":0.5}` | Centro del iris, de 0 a 1 ({ x: 0.5, y: 0.5 } es el centro). Ponelo sobre la cara o el objeto que querés señalar. |
| `ringWidth` | `26` | Grosor del anillo de tinta, en u. |
| `mode` | `"close-open"` | close-open: cierra sobre la escena que sale y abre la nueva (28 cuadros). open: solo abre la nueva encima de la vieja (mejor con unos 20 cuadros). |
| `sound` | `true` | Si suenan el whoosh de cierre, el pop del punto y el swoosh de apertura. |

**Consejos**

- Cerrá sobre algo concreto (una cara, un botón, un logo) moviendo la semilla: el iris dirige la mirada.
- Queda muy bien al cerrar un capítulo o antes de un remate; para cortes frecuentes usá el modo open, que es más corto.

**Código:** [`src/elements/transitions/CircleIris.tsx`](../../src/elements/transitions/CircleIris.tsx) · exporta `CIRCLE_IRIS_DEFAULTS`, `circleIrisTiming`, `circleIris`, `circleIrisEntry`

```bash
npx remotion render src/index.ts tr-circle-iris out/tr-circle-iris.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"mode":"close-open"}}'
```

> **Pedíselo a Claude:** Sumá **Iris circular** (`tr-circle-iris`) de Clapy entre la escena 1 y la 2, con `mode` = "close-open". Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="tr-stripes"></a>

### Franjas diagonales

`tr-stripes` · 3 s · paleta de muestra `rojo-negro` · sonido: whoosh, swoosh

![Franjas diagonales en 16:9, 9:16 y 1:1](../previews/tr-stripes.jpg)

Franjas en diagonal, de colores alternados, cruzan la pantalla una detrás de otra y dejan la escena nueva a su paso. Gráfica, rápida y muy de afiche.

![Secuencia de Franjas diagonales](../previews/tr-stripes.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"right"` | Hacia dónde viajan las franjas: left, right, up o down. |
| `count` | `6` | Cantidad de franjas (4 a 8 queda bien). Cada una lleva una franja fina del otro color. |
| `tilt` | `24` | Inclinación de las franjas, en grados (0 = rectas, 24 por defecto). |
| `sound` | `true` | Si suenan el whoosh y el swoosh de las franjas. |

**Consejos**

- En una paleta de dos colores las franjas alternan tinta y papel: el momento en que tapan todo es un fondo rayado muy gráfico.
- Usá la misma dirección en todo el video para que los cambios de escena se lean como avance.

**Código:** [`src/elements/transitions/Stripes.tsx`](../../src/elements/transitions/Stripes.tsx) · exporta `STRIPES_DEFAULTS`, `stripesTiming`, `stripes`, `stripesEntry`

```bash
npx remotion render src/index.ts tr-stripes out/tr-stripes.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"direction":"right"}}'
```

> **Pedíselo a Claude:** Sumá **Franjas diagonales** (`tr-stripes`) de Clapy entre la escena 1 y la 2, con `direction` = "right". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="tr-shutter"></a>

### Persiana

`tr-shutter` · 3 s · paleta de muestra `azul-blanco` · sonido: shutter

![Persiana en 16:9, 9:16 y 1:1](../previews/tr-shutter.jpg)

Como una persiana americana: las láminas giran y se cierran sobre la escena una tras otra, y al abrirse ya está la escena nueva. Seco y con ritmo, con sonido de obturador.

![Secuencia de Persiana](../previews/tr-shutter.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `slats` | `8` | Cantidad de láminas (6 a 12). |
| `axis` | `"auto"` | Dirección de las láminas: auto (horizontales en apaisado y cuadrado, verticales en vertical), horizontal o vertical. |
| `sound` | `true` | Si suena el obturador al cerrar y al abrir. |

**Consejos**

- Va muy bien con cortes al ritmo de la música: el cierre cae en un golpe y la apertura en el siguiente.
- Con pocas láminas (5 o 6) se siente más pesado y teatral; con 12 o más, más nervioso.

**Código:** [`src/elements/transitions/Shutter.tsx`](../../src/elements/transitions/Shutter.tsx) · exporta `SHUTTER_DEFAULTS`, `shutterTiming`, `shutter`, `shutterEntry`

```bash
npx remotion render src/index.ts tr-shutter out/tr-shutter.mp4 --props='{"preset":"vertical-1080","palette":"azul-blanco","props":{"axis":"auto"}}'
```

> **Pedíselo a Claude:** Sumá **Persiana** (`tr-shutter`) de Clapy entre la escena 1 y la 2, con `axis` = "auto". Formato vertical 1080 y paleta `azul-blanco`.

---

<a id="tr-split"></a>

### Pantalla partida

`tr-split` · 3 s · paleta de muestra `crema-tinta` · sonido: tick, whoosh

![Pantalla partida en 16:9, 9:16 y 1:1](../previews/tr-split.jpg)

Una línea fina destella en el medio, la escena se parte en dos mitades que se abren hacia los costados y en el hueco aparece la escena nueva.

![Secuencia de Pantalla partida](../previews/tr-split.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `axis` | `"auto"` | Dirección del corte: auto (vertical en apaisado y cuadrado, horizontal en vertical), vertical u horizontal. |
| `tilt` | `0` | Inclinación del corte en grados: 0 es recto; entre 8 y 15 queda una diagonal con más energía. |
| `sound` | `true` | Si suenan el tic de la línea y el whoosh de la apertura. |

**Consejos**

- Ideal para pasar de una presentación a un tema nuevo: se siente como abrir una puerta.
- Mientras se abren las mitades, la escena que sale se dibuja dos veces: si tiene audio propio, ponelo en una pista aparte para que no se duplique.

**Código:** [`src/elements/transitions/Split.tsx`](../../src/elements/transitions/Split.tsx) · exporta `SPLIT_DEFAULTS`, `splitTiming`, `split`, `splitEntry`

```bash
npx remotion render src/index.ts tr-split out/tr-split.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta","props":{"axis":"auto"}}'
```

> **Pedíselo a Claude:** Sumá **Pantalla partida** (`tr-split`) de Clapy entre la escena 1 y la 2, con `axis` = "auto". Formato vertical 1080 y paleta `crema-tinta`.

---

<a id="tr-push-bar"></a>

### Empuje con barra

`tr-push-bar` · 3 s · paleta de muestra `lima-negro` · sonido: swoosh

![Empuje con barra en 16:9, 9:16 y 1:1](../previews/tr-push-bar.jpg)

La escena nueva empuja a la vieja fuera del cuadro, encabezada por una barra sólida con filetes, como una franja de carrera, que se estira con la velocidad. Directo, limpio y con mucha energía.

![Secuencia de Empuje con barra](../previews/tr-push-bar.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"left"` | Hacia dónde se mueve todo: left, right, up o down. |
| `barWidth` | `90` | Grosor de la barra principal en reposo, en u (los filetes se calculan a partir de ella y todo se estira casi al doble en el momento más rápido). |
| `sound` | `true` | Si suena el swoosh del empuje. |

**Consejos**

- Mantené la misma dirección para avanzar (left) y la contraria para volver atrás: el espectador lo lee como navegación.
- En vertical queda muy bien con direction up, como si se deslizara al siguiente video.

**Código:** [`src/elements/transitions/PushBar.tsx`](../../src/elements/transitions/PushBar.tsx) · exporta `PUSH_BAR_DEFAULTS`, `pushBarTiming`, `pushBar`, `pushBarEntry`

```bash
npx remotion render src/index.ts tr-push-bar out/tr-push-bar.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"direction":"left"}}'
```

> **Pedíselo a Claude:** Sumá **Empuje con barra** (`tr-push-bar`) de Clapy entre la escena 1 y la 2, con `direction` = "left". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="tr-glitch-cut"></a>

### Corte glitch

`tr-glitch-cut` · 3 s · paleta de muestra `cian-negro` · sonido: glitch, hit

![Corte glitch en 16:9, 9:16 y 1:1](../previews/tr-glitch-cut.jpg)

Un corte de 12 cuadros con error digital: la imagen se desgarra en franjas corridas, aparecen copias desfasadas en dos colores, un destello y la escena nueva entra impresa en negativo antes de asentarse.

![Secuencia de Corte glitch](../previews/tr-glitch-cut.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `slices` | `7` | Cantidad de franjas que se corren en cada cuadro. |
| `shift` | `90` | Corrimiento máximo de una franja, en u. |
| `sound` | `true` | Si suenan el glitch y el golpe del destello. |

**Consejos**

- Es un corte, no un pase largo: usalo para cambios bruscos, remates o saltos de tema.
- Combina con textos y overlays de estética tecnológica; no lo uses en momentos emotivos o lentos.

**Código:** [`src/elements/transitions/GlitchCut.tsx`](../../src/elements/transitions/GlitchCut.tsx) · exporta `GLITCH_CUT_DEFAULTS`, `glitchCutTiming`, `glitchCut`, `glitchCutEntry`

```bash
npx remotion render src/index.ts tr-glitch-cut out/tr-glitch-cut.mp4 --props='{"preset":"vertical-1080","palette":"cian-negro"}'
```

> **Pedíselo a Claude:** Sumá **Corte glitch** (`tr-glitch-cut`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `cian-negro`.

---

<a id="tr-flash-invert"></a>

### Destello invertido

`tr-flash-invert` · 3 s · paleta de muestra `rosa-negro` · sonido: tick, impact

![Destello invertido en 16:9, 9:16 y 1:1](../previews/tr-flash-invert.jpg)

Estrobo en dos colores para los drops: dos o tres cuadros sueltos se imprimen en negativo con un golpe de zoom y el corte cae justo en uno de ellos.

![Secuencia de Destello invertido](../previews/tr-flash-invert.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `flashes` | `3` | Cuántos cuadros invertidos: 1 (solo el corte), 2 o 3. |
| `punch` | `0.05` | Zoom extra en los cuadros invertidos (0.05 = 5 %; 0 lo apaga). |
| `sound` | `true` | Si suenan el tic previo y el impacto del corte. |

**Consejos**

- Poné el cuadro 4 de la transición justo en el golpe de la música: el corte y el impacto caen juntos.
- Usalo pocas veces y solo en los picos de energía; repetido pierde fuerza y cansa la vista.
- Los destellos rápidos pueden molestar a personas sensibles a la luz: no encadenes muchos seguidos.

**Código:** [`src/elements/transitions/FlashInvert.tsx`](../../src/elements/transitions/FlashInvert.tsx) · exporta `FLASH_INVERT_DEFAULTS`, `flashInvertTiming`, `flashInvert`, `flashInvertEntry`

```bash
npx remotion render src/index.ts tr-flash-invert out/tr-flash-invert.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro"}'
```

> **Pedíselo a Claude:** Sumá **Destello invertido** (`tr-flash-invert`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `rosa-negro`.

---

<a id="tr-mosaic"></a>

### Mosaico

`tr-mosaic` · 3 s · paleta de muestra `blanco-negro` · sonido: type, pop

![Mosaico en 16:9, 9:16 y 1:1](../previews/tr-mosaic.jpg)

La pantalla se vuelve una grilla de baldosas: en una ola que sale de un punto, cada una entra girando como un cuadrado sólido en damero de dos colores y se da vuelta como una carta para mostrar la escena nueva.

![Secuencia de Mosaico](../previews/tr-mosaic.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `cell` | `120` | Tamaño de cada baldosa, en u (entre 60 y 200 queda bien; más chico, más textura). |
| `seed` | `{"x":0.12,"y":0.2}` | Punto donde arranca la ola, de 0 a 1 en x e y ({ x: 0.5, y: 0.5 } es el centro). |
| `scatter` | `0.35` | Cuánto desorden hay en el orden de las baldosas: 0 es una ola limpia desde el punto, 1 es puro ruido. |
| `sound` | `true` | Si suenan los clics de las baldosas y el pop del medio. |

**Consejos**

- Poné el punto de inicio donde está la acción de la escena que sale: la ola parece nacer de ahí.
- Con scatter en 0 se lee como una onda prolija; entre 0.6 y 1 se siente más digital y nervioso.
- Las baldosas grandes (160 u o más) quedan mejor en pantallas chicas y en vertical.

**Código:** [`src/elements/transitions/Mosaic.tsx`](../../src/elements/transitions/Mosaic.tsx) · exporta `MOSAIC_DEFAULTS`, `mosaicTiming`, `mosaic`, `mosaicEntry`

```bash
npx remotion render src/index.ts tr-mosaic out/tr-mosaic.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro"}'
```

> **Pedíselo a Claude:** Sumá **Mosaico** (`tr-mosaic`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `blanco-negro`.

---

<a id="tr-ink-blob"></a>

### Mancha de tinta

`tr-ink-blob` · 3 s · paleta de muestra `violeta-crema` · sonido: pop, whoosh

![Mancha de tinta en 16:9, 9:16 y 1:1](../previews/tr-ink-blob.jpg)

Una mancha orgánica de tinta se expande desde un punto, tira gotas que después se traga y deja ver la escena nueva adentro, con un filo del otro color (en paletas multicolor, en capas de dos acentos). Suave, líquida y muy gráfica.

![Secuencia de Mancha de tinta](../previews/tr-ink-blob.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `seed` | `{"x":0.36,"y":0.58}` | Punto donde cae la tinta, de 0 a 1 en x e y ({ x: 0.5, y: 0.5 } es el centro). |
| `wobble` | `0.7` | Qué tan irregular es el borde: 0 es casi un círculo, 1 es muy líquido. |
| `drops` | `8` | Cantidad de gotas que salpica alrededor (0 a 16). |
| `sound` | `true` | Si suenan el pop de la gota y el whoosh de la expansión. |

**Consejos**

- Hacé caer la tinta donde está el foco de la escena que entra: la mancha parece abrir una ventana justo ahí.
- Con wobble bajo (0.2 a 0.4) queda elegante y suave; arriba de 0.8 se vuelve más divertido y caricaturesco.

**Código:** [`src/elements/transitions/InkBlob.tsx`](../../src/elements/transitions/InkBlob.tsx) · exporta `INK_BLOB_DEFAULTS`, `inkBlobTiming`, `inkBlob`, `inkBlobEntry`

```bash
npx remotion render src/index.ts tr-ink-blob out/tr-ink-blob.mp4 --props='{"preset":"vertical-1080","palette":"violeta-crema"}'
```

> **Pedíselo a Claude:** Sumá **Mancha de tinta** (`tr-ink-blob`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `violeta-crema`.

---

<a id="tr-shape-wipe"></a>

### Barrido con forma

`tr-shape-wipe` · 3 s · paleta de muestra `naranja-tinta` · sonido: pop, whoosh

![Barrido con forma en 16:9, 9:16 y 1:1](../previews/tr-shape-wipe.jpg)

Tres formas anidadas aparecen de un golpe en un punto (dos de color y, adentro, la escena nueva) y la cámara se zambulle en ellas hasta que la de adentro cubre todo el cuadro. Círculo, triángulo, estrella, chevrón o cuadrado.

![Secuencia de Barrido con forma](../previews/tr-shape-wipe.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `shape` | `"triangle"` | Forma: circle, triangle, star, chevron o square. |
| `seed` | `{"x":0.5,"y":0.5}` | Punto donde aparecen las formas, de 0 a 1 en x e y ({ x: 0.5, y: 0.5 } es el centro). |
| `spin` | `120` | Cuántos grados giran las formas durante la transición (0 las deja quietas; negativo gira al revés). |
| `sound` | `true` | Si suenan el pop de las formas y el whoosh de la zambullida. |

**Consejos**

- Elegí la forma por el tono del video: chevron para avanzar o pasar de tema, triangle o square para algo más gráfico, circle para algo más amable.
- Ubicá el punto sobre algo importante de la escena que sale: la cámara parece meterse ahí.
- La estrella es divertida pero muy retro: usala con intención (humor, guiño noventoso).

**Código:** [`src/elements/transitions/ShapeWipe.tsx`](../../src/elements/transitions/ShapeWipe.tsx) · exporta `SHAPE_WIPE_DEFAULTS`, `shapeWipeTiming`, `shapeWipe`, `shapeWipeEntry`

```bash
npx remotion render src/index.ts tr-shape-wipe out/tr-shape-wipe.mp4 --props='{"preset":"vertical-1080","palette":"naranja-tinta","props":{"shape":"triangle"}}'
```

> **Pedíselo a Claude:** Sumá **Barrido con forma** (`tr-shape-wipe`) de Clapy entre la escena 1 y la 2, con `shape` = "triangle". Formato vertical 1080 y paleta `naranja-tinta`.

---

<a id="tr-whip-pan"></a>

### Paneo látigo

`tr-whip-pan` · 3 s · paleta de muestra `menta-tinta` · sonido: swoosh

![Paneo látigo en 16:9, 9:16 y 1:1](../previews/tr-whip-pan.jpg)

La cámara pega un latigazo de costado de una escena a la otra, con desenfoque de movimiento que sigue la velocidad y líneas de velocidad encima. El clásico de los videos con energía.

![Secuencia de Paneo látigo](../previews/tr-whip-pan.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"left"` | Hacia dónde se va la imagen: left, right, up o down. |
| `blur` | `1` | Fuerza del desenfoque de movimiento: 0 lo apaga, 1 es lo normal, hasta 2. |
| `lines` | `12` | Cantidad de líneas de velocidad encima (0 las apaga; 8 a 16 queda bien). |
| `sound` | `true` | Si suena el swoosh del latigazo. |

**Consejos**

- Encadená varios en la misma dirección para un montaje rápido; alterná left y right para un ida y vuelta.
- Queda más natural si las dos escenas ya tienen algo de movimiento hacia el mismo lado.
- En vertical probá direction up: se siente como deslizar al siguiente video.

**Código:** [`src/elements/transitions/WhipPan.tsx`](../../src/elements/transitions/WhipPan.tsx) · exporta `WHIP_PAN_DEFAULTS`, `whipPanTiming`, `whipPan`, `whipPanEntry`

```bash
npx remotion render src/index.ts tr-whip-pan out/tr-whip-pan.mp4 --props='{"preset":"vertical-1080","palette":"menta-tinta","props":{"direction":"left"}}'
```

> **Pedíselo a Claude:** Sumá **Paneo látigo** (`tr-whip-pan`) de Clapy entre la escena 1 y la 2, con `direction` = "left". Formato vertical 1080 y paleta `menta-tinta`.

---

<a id="tr-light-sweep"></a>

### Barrido de luz

`tr-light-sweep` · 3 s · paleta de muestra `neon` · sonido: whoosh, sparkle

![Barrido de luz en 16:9, 9:16 y 1:1](../previews/tr-light-sweep.jpg)

Una banda de luz brillante, teñida con la paleta, cruza el cuadro en diagonal y la escena nueva aparece justo detrás, como si la luz la fuera revelando. Elegante, ideal para marcas y momentos premium.

![Secuencia de Barrido de luz](../previews/tr-light-sweep.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `tilt` | `20` | Inclinación de la banda respecto de la vertical, en grados (0 es vertical; 15 a 30 queda bien). |
| `direction` | `"right"` | Hacia dónde viaja la luz: right o left. |
| `width` | `360` | Ancho de la banda con su brillo, en u. |
| `sound` | `true` | Si suenan el whoosh suave y el brillo. |

**Consejos**

- Brilla más en paletas oscuras (neon, aura, cinética invertida): sobre fondos claros se lee como un destello que lava la imagen.
- Combina muy bien con logos y títulos: el reflejo pasa por encima como sobre una superficie pulida.

**Código:** [`src/elements/transitions/LightSweep.tsx`](../../src/elements/transitions/LightSweep.tsx) · exporta `LIGHT_SWEEP_DEFAULTS`, `lightSweepTiming`, `lightSweep`, `lightSweepEntry`

```bash
npx remotion render src/index.ts tr-light-sweep out/tr-light-sweep.mp4 --props='{"preset":"vertical-1080","palette":"neon","props":{"direction":"right"}}'
```

> **Pedíselo a Claude:** Sumá **Barrido de luz** (`tr-light-sweep`) de Clapy entre la escena 1 y la 2, con `direction` = "right". Formato vertical 1080 y paleta `neon`.

---

<a id="tr-zoom-through"></a>

### Zoom a través

`tr-zoom-through` · 3 s · paleta de muestra `aura` · sonido: whoosh, hit

![Zoom a través en 16:9, 9:16 y 1:1](../previews/tr-zoom-through.jpg)

La cámara se zambulle en un punto de la escena que sale, cada vez más rápido, y sale de la escena nueva por el mismo punto, con líneas de velocidad radiales y un destello en el corte.

![Secuencia de Zoom a través](../previews/tr-zoom-through.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `seed` | `{"x":0.5,"y":0.5}` | Punto en el que se mete la cámara, de 0 a 1 en x e y ({ x: 0.5, y: 0.5 } es el centro). |
| `depth` | `5` | Qué tan profundo es el zoom: 2 es suave, 5 es fuerte, hasta 10. |
| `lines` | `30` | Cantidad de líneas de velocidad radiales (0 las apaga). |
| `sound` | `true` | Si suenan el whoosh y el golpe del corte. |

**Consejos**

- Elegí como punto algo que tenga sentido atravesar: una palabra, un ícono, el centro de un gráfico.
- Muchos creadores evitan hacer zoom sobre video filmado: al ampliar tanto se nota la pérdida de calidad. Funciona mejor sobre gráficos, texto o capturas nítidas, o con depth bajo (2 a 3).
- Con el corte en el beat de la música pega el doble: el golpe cae justo en el medio de la transición.

**Código:** [`src/elements/transitions/ZoomThrough.tsx`](../../src/elements/transitions/ZoomThrough.tsx) · exporta `ZOOM_THROUGH_DEFAULTS`, `zoomThroughTiming`, `zoomThrough`, `zoomThroughEntry`

```bash
npx remotion render src/index.ts tr-zoom-through out/tr-zoom-through.mp4 --props='{"preset":"vertical-1080","palette":"aura"}'
```

> **Pedíselo a Claude:** Sumá **Zoom a través** (`tr-zoom-through`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `aura`.

---

<a id="tr-clock-wipe"></a>

### Barrido de reloj

`tr-clock-wipe` · 3 s · paleta de muestra `naranja-tinta` · sonido: whoosh, tick

![Barrido de reloj en 16:9, 9:16 y 1:1](../previews/tr-clock-wipe.jpg)

Una aguja gruesa sale del centro y da una vuelta entera: a su paso descubre la escena nueva, como un radar, mientras se encienden las marcas de un reloj alrededor del cuadro. Ideal para cuentas regresivas, agendas y todo lo que hable de tiempo.

![Secuencia de Barrido de reloj](../previews/tr-clock-wipe.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"clockwise"` | Hacia dónde gira la aguja: clockwise (como las agujas del reloj) o counterclockwise (al revés). |
| `startAngle` | `0` | Dónde arranca la aguja, en grados: 0 son las doce, 90 las tres, 180 las seis y 270 las nueve. |
| `sound` | `true` | Si suenan el whoosh del giro y un tic en cada cuarto de vuelta. |

**Consejos**

- Usalo para saltos de tiempo: «una hora después», el día siguiente, el paso de una etapa a otra.
- Si el foco de la escena que entra está a la derecha, arrancá en 0 con clockwise: la aguja lo descubre primero.
- Con counterclockwise se lee como volver atrás en el tiempo: queda bien para un recuerdo o un flashback.

**Código:** [`src/elements/transitions/ClockWipe.tsx`](../../src/elements/transitions/ClockWipe.tsx) · exporta `CLOCK_WIPE_DEFAULTS`, `clockWipeTiming`, `clockWipe`, `clockWipeEntry`

```bash
npx remotion render src/index.ts tr-clock-wipe out/tr-clock-wipe.mp4 --props='{"preset":"vertical-1080","palette":"naranja-tinta","props":{"direction":"clockwise"}}'
```

> **Pedíselo a Claude:** Sumá **Barrido de reloj** (`tr-clock-wipe`) de Clapy entre la escena 1 y la 2, con `direction` = "clockwise". Formato vertical 1080 y paleta `naranja-tinta`.

---

<a id="tr-chevrons"></a>

### Chevrones

`tr-chevrons` · 3 s · paleta de muestra `amarillo-negro` · sonido: swoosh, whoosh

![Chevrones en 16:9, 9:16 y 1:1](../previews/tr-chevrons.jpg)

Tres a cinco flechas en forma de chevrón (>>>) cruzan disparadas una detrás de otra y se estiran con la velocidad. La última, la más ancha, trae la escena nueva pegada atrás. Directa y con mucha energía.

![Secuencia de Chevrones](../previews/tr-chevrons.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"right"` | Hacia dónde apuntan y viajan las flechas: left, right, up o down. |
| `count` | `4` | Cantidad de flechas, de 3 a 5. |
| `sound` | `true` | Si suenan el swoosh de las primeras flechas y el whoosh de la última. |

**Consejos**

- Usá right para avanzar y left para volver: las flechas le dicen al espectador hacia dónde va el relato.
- Queda muy bien en videos de deportes, ofertas y listas: pasá de un ítem al siguiente con las flechas.
- Con 3 flechas se siente más limpio; con 5, más urgente.

**Código:** [`src/elements/transitions/Chevrons.tsx`](../../src/elements/transitions/Chevrons.tsx) · exporta `CHEVRONS_DEFAULTS`, `chevronsTiming`, `chevrons`, `chevronsEntry`

```bash
npx remotion render src/index.ts tr-chevrons out/tr-chevrons.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"direction":"right"}}'
```

> **Pedíselo a Claude:** Sumá **Chevrones** (`tr-chevrons`) de Clapy entre la escena 1 y la 2, con `direction` = "right". Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="tr-blinds-3d"></a>

### Persiana 3D

`tr-blinds-3d` · 3 s · paleta de muestra `rosa-negro` · sonido: swoosh, click, whoosh

![Persiana 3D en 16:9, 9:16 y 1:1](../previews/tr-blinds-3d.jpg)

Láminas sólidas con grosor real giran en perspectiva, en ola: aparecen de canto, se ponen de frente para tapar la escena y siguen girando hasta mostrar la nueva detrás. Con luces y sombras, se sienten objetos de verdad.

![Secuencia de Persiana 3D](../previews/tr-blinds-3d.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `axis` | `"auto"` | Dirección de las láminas: auto (horizontales en apaisado y cuadrado, verticales en vertical), horizontal o vertical. |
| `count` | `7` | Cantidad de láminas, de 3 a 16 (entre 5 y 9 se ve mejor el giro). |
| `sound` | `true` | Si suenan el swoosh del cierre, el clic de las láminas cerradas y el whoosh de la apertura. |

**Consejos**

- Con pocas láminas (4 o 5) el giro en 3D se luce más; con muchas se lee como una textura que ondula.
- Queda muy bien entre dos tomas de un mismo lugar: se siente como abrir y cerrar una ventana.
- Las láminas son del color tinta de la paleta (en las de varios colores, un acento). Si tus escenas tienen mucho de ese color, invertí la paleta o probá otra.

**Código:** [`src/elements/transitions/Blinds3D.tsx`](../../src/elements/transitions/Blinds3D.tsx) · exporta `BLINDS_3D_DEFAULTS`, `blinds3DTiming`, `blinds3D`, `blinds3DEntry`

```bash
npx remotion render src/index.ts tr-blinds-3d out/tr-blinds-3d.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro","props":{"axis":"auto"}}'
```

> **Pedíselo a Claude:** Sumá **Persiana 3D** (`tr-blinds-3d`) de Clapy entre la escena 1 y la 2, con `axis` = "auto". Formato vertical 1080 y paleta `rosa-negro`.

---

<a id="tr-grid-flip"></a>

### Grilla de cartas

`tr-grid-flip` · 3 s · paleta de muestra `menta-tinta` · sonido: type, swoosh, whoosh

![Grilla de cartas en 16:9, 9:16 y 1:1](../previews/tr-grid-flip.jpg)

La pantalla se llena de cartas sólidas que se dan vuelta en 3D, en una ola diagonal que sale de una esquina: la primera ola tapa la escena y la segunda las da vuelta, mostrando su otro color, mientras se achican y dejan la escena nueva.

![Secuencia de Grilla de cartas](../previews/tr-grid-flip.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `corner` | `"top-left"` | Esquina de donde salen las olas: top-left, top-right, bottom-left o bottom-right. |
| `cells` | `5` | Cantidad de cartas a lo largo del lado corto de la pantalla, de 2 a 12 (el otro lado se calcula solo). |
| `sound` | `true` | Si suenan los clics de las cartas, el swoosh de la primera ola y el whoosh de la segunda. |

**Consejos**

- Hacé salir la ola de la esquina donde termina la acción de la escena vieja: el movimiento sigue la mirada.
- Con pocas cartas (3 o 4) el giro en 3D se luce más; con 8 o más se vuelve una textura fina.

**Código:** [`src/elements/transitions/GridFlip.tsx`](../../src/elements/transitions/GridFlip.tsx) · exporta `GRID_FLIP_DEFAULTS`, `gridFlipTiming`, `gridFlip`, `gridFlipEntry`

```bash
npx remotion render src/index.ts tr-grid-flip out/tr-grid-flip.mp4 --props='{"preset":"vertical-1080","palette":"menta-tinta","props":{"corner":"top-left"}}'
```

> **Pedíselo a Claude:** Sumá **Grilla de cartas** (`tr-grid-flip`) de Clapy entre la escena 1 y la 2, con `corner` = "top-left". Formato vertical 1080 y paleta `menta-tinta`.

---

<a id="tr-cube"></a>

### Cubo 3D

`tr-cube` · 3 s · paleta de muestra `cian-negro` · sonido: whoosh, click

![Cubo 3D en 16:9, 9:16 y 1:1](../previews/tr-cube.jpg)

Las dos escenas son dos caras de un cubo que gira 90°: la vieja se va de costado y la nueva entra desde el otro lado, con luz y sombra en cada cara y un brillo en la arista. El cubo se aleja un poco en medio del giro, así se lee como un objeto.

![Secuencia de Cubo 3D](../previews/tr-cube.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"left"` | Hacia dónde se va la escena vieja: left, right, up o down. La nueva entra desde el lado contrario. |
| `sound` | `true` | Si suenan el whoosh del giro y el clic al asentarse. |

**Consejos**

- Ideal para pasar entre secciones de una presentación o entre pasos de un tutorial: se lee como dar vuelta una cara.
- Con up o down queda muy bien en vertical, como un carrusel de historias.
- Si las dos escenas tienen un fondo parecido, el brillo de la arista ayuda a que se vea el cubo.

**Código:** [`src/elements/transitions/Cube.tsx`](../../src/elements/transitions/Cube.tsx) · exporta `CUBE_DEFAULTS`, `cubeTiming`, `cube`, `cubeEntry`

```bash
npx remotion render src/index.ts tr-cube out/tr-cube.mp4 --props='{"preset":"vertical-1080","palette":"cian-negro","props":{"direction":"left"}}'
```

> **Pedíselo a Claude:** Sumá **Cubo 3D** (`tr-cube`) de Clapy entre la escena 1 y la 2, con `direction` = "left". Formato vertical 1080 y paleta `cian-negro`.

---

<a id="tr-page-turn"></a>

### Vuelta de página

`tr-page-turn` · 3 s · paleta de muestra `crema-tinta` · sonido: swoosh, whoosh

![Vuelta de página en 16:9, 9:16 y 1:1](../previews/tr-page-turn.jpg)

La escena vieja se levanta como la hoja de un libro: empieza por una esquina, se dobla sobre sí misma hacia el lomo y deja ver la escena nueva abajo. El dorso de la hoja tiene un brillo donde se curva y proyecta sombras que se mueven con ella.

![Secuencia de Vuelta de página](../previews/tr-page-turn.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `edge` | `"left"` | El lomo de la hoja, el borde que queda fijo: left, right, top o bottom. La hoja se levanta desde el lado opuesto. |
| `sound` | `true` | Si suenan el swoosh al levantar la hoja y el whoosh de la vuelta. |

**Consejos**

- Perfecta para pasar de capítulo, de receta o de nota: con el lomo a la izquierda se lee como avanzar en un libro.
- Con edge en right la hoja vuelve hacia atrás: usala para regresar a algo que ya se vio.
- En paletas claras (crema-tinta) el dorso parece papel de verdad.

**Código:** [`src/elements/transitions/PageTurn.tsx`](../../src/elements/transitions/PageTurn.tsx) · exporta `PAGE_TURN_DEFAULTS`, `pageTurnTiming`, `pageTurn`, `pageTurnEntry`

```bash
npx remotion render src/index.ts tr-page-turn out/tr-page-turn.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta","props":{"edge":"left"}}'
```

> **Pedíselo a Claude:** Sumá **Vuelta de página** (`tr-page-turn`) de Clapy entre la escena 1 y la 2, con `edge` = "left". Formato vertical 1080 y paleta `crema-tinta`.

---

<a id="tr-pinwheel"></a>

### Molinete

`tr-pinwheel` · 3 s · paleta de muestra `cinetica` · sonido: swoosh, pop, whoosh

![Molinete en 16:9, 9:16 y 1:1](../previews/tr-pinwheel.jpg)

Aspas de colores con los bordes apenas curvados salen girando del centro y se abren como un abanico hasta tapar la escena; en el medio aparece el eje, y las aspas siguen girando y se cierran sobre sí mismas para mostrar la escena nueva. Alegre y con mucho movimiento.

![Secuencia de Molinete](../previews/tr-pinwheel.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `slices` | `8` | Cantidad de aspas, de 3 a 16 (con un número par, en las paletas de dos colores alternan prolijo). |
| `sound` | `true` | Si suenan el swoosh de la apertura, el pop del eje y el whoosh del cierre. |

**Consejos**

- Con una paleta multicolor (cinetica, neon) cada aspa sale de un color distinto: ideal para contenido infantil, fiestas y sorteos.
- Pocas aspas (4 a 6) se leen más gráficas; 12 o más se sienten como un remolino.

**Código:** [`src/elements/transitions/Pinwheel.tsx`](../../src/elements/transitions/Pinwheel.tsx) · exporta `PINWHEEL_DEFAULTS`, `pinwheelTiming`, `pinwheel`, `pinwheelEntry`

```bash
npx remotion render src/index.ts tr-pinwheel out/tr-pinwheel.mp4 --props='{"preset":"vertical-1080","palette":"cinetica"}'
```

> **Pedíselo a Claude:** Sumá **Molinete** (`tr-pinwheel`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `cinetica`.

---

<a id="tr-paper-tear"></a>

### Papel rasgado

`tr-paper-tear` · 3 s · paleta de muestra `aura` · sonido: swoosh, hit, click, whoosh

![Papel rasgado en 16:9, 9:16 y 1:1](../previews/tr-paper-tear.jpg)

Una hoja de papel con el borde rasgado y una línea de fibras barre la pantalla y la tapa; enseguida se raja en diagonal y las dos mitades salen volando con un leve giro, dejando ver la escena nueva. Artesanal y con textura.

![Secuencia de Papel rasgado](../previews/tr-paper-tear.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"right"` | Hacia dónde entra la hoja: left, right, up o down. La rajadura corre en esa misma dirección. |
| `sound` | `true` | Si suenan el swoosh de la hoja, el golpe al apoyarse, el clic de la rotura y el whoosh de las mitades. |

**Consejos**

- Va muy bien en videos con estética de collage, recortes o scrapbook, y para revelar una sorpresa.
- Con paletas de dos colores la hoja es del color papel y las fibras del color tinta; con las de varios colores la hoja toma un acento y las fibras quedan claras, como un papel de color de verdad.

**Código:** [`src/elements/transitions/PaperTear.tsx`](../../src/elements/transitions/PaperTear.tsx) · exporta `PAPER_TEAR_DEFAULTS`, `paperTearTiming`, `paperTear`, `paperTearEntry`

```bash
npx remotion render src/index.ts tr-paper-tear out/tr-paper-tear.mp4 --props='{"preset":"vertical-1080","palette":"aura","props":{"direction":"right"}}'
```

> **Pedíselo a Claude:** Sumá **Papel rasgado** (`tr-paper-tear`) de Clapy entre la escena 1 y la 2, con `direction` = "right". Formato vertical 1080 y paleta `aura`.

---

<a id="tr-halftone"></a>

### Trama de puntos

`tr-halftone` · 3 s · paleta de muestra `lima-negro` · sonido: swish-up, pop, whoosh

![Trama de puntos en 16:9, 9:16 y 1:1](../previews/tr-halftone.jpg)

Puntos de imprenta crecen en ola desde un costado, una esquina o el centro hasta tapar todo, y después se achican en la misma dirección para dejar ver la escena nueva. Dos tramas de colores distintos se cruzan en el frente de la ola: funciona perfecto con paletas de dos colores.

![Secuencia de Trama de puntos](../previews/tr-halftone.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `origin` | `"left"` | Desde dónde crecen los puntos: left, right, top, bottom, una esquina (top-left, top-right, bottom-left, bottom-right) o center. |
| `dotSize` | `44` | Distancia entre puntos, en u (entre 30 y 70 queda bien; más grande, más pop art). |
| `sound` | `true` | Si suenan el barrido de subida, el pop del medio y el whoosh de la salida. |

**Consejos**

- Con dotSize grande (70 o más) se vuelve pop art de historieta; con 30 o menos parece una textura de imprenta fina.
- Desde center queda muy bien para revelar un producto o un título que está en el medio.

**Código:** [`src/elements/transitions/Halftone.tsx`](../../src/elements/transitions/Halftone.tsx) · exporta `HALFTONE_DEFAULTS`, `halftoneTiming`, `halftone`, `halftoneEntry`

```bash
npx remotion render src/index.ts tr-halftone out/tr-halftone.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"origin":"left"}}'
```

> **Pedíselo a Claude:** Sumá **Trama de puntos** (`tr-halftone`) de Clapy entre la escena 1 y la 2, con `origin` = "left". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="tr-zigzag"></a>

### Zigzag

`tr-zigzag` · 3 s · paleta de muestra `rojo-negro` · sonido: swoosh, whoosh

![Zigzag en 16:9, 9:16 y 1:1](../previews/tr-zigzag.jpg)

Tres bandas con bordes en zigzag cruzan la pantalla una detrás de otra hasta taparla y después se van en orden inverso; la escena nueva aparece detrás de la última. Cada banda tiene dientes de otro tamaño y proyecta una sombra corta sobre la de abajo.

![Secuencia de Zigzag](../previews/tr-zigzag.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"left"` | Hacia dónde viajan las bandas: left, right, up o down. |
| `sound` | `true` | Si suenan el swoosh de entrada y el whoosh de salida. |

**Consejos**

- Usá up o down en videos verticales: las bandas cruzan el lado largo y el movimiento se luce más.
- Con paletas de varios colores cada banda toma un acento distinto; con las de dos colores se alternan tinta y papel.

**Código:** [`src/elements/transitions/Zigzag.tsx`](../../src/elements/transitions/Zigzag.tsx) · exporta `ZIGZAG_DEFAULTS`, `zigzagTiming`, `zigzag`, `zigzagEntry`

```bash
npx remotion render src/index.ts tr-zigzag out/tr-zigzag.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"direction":"left"}}'
```

> **Pedíselo a Claude:** Sumá **Zigzag** (`tr-zigzag`) de Clapy entre la escena 1 y la 2, con `direction` = "left". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="tr-barcode"></a>

### Código de barras

`tr-barcode` · 3 s · paleta de muestra `blanco-negro` · sonido: type, ding, swoosh

![Código de barras en 16:9, 9:16 y 1:1](../previews/tr-barcode.jpg)

Barras verticales de anchos al azar bajan o suben en barrido hasta armar un código de barras que tapa todo. Pasa una línea de escaneo y las barras siguen de largo para dejar ver la escena nueva.

![Secuencia de Código de barras](../previews/tr-barcode.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `bars` | `30` | Cuántas barras (de 12 a 80). Menos barras se ve más gráfico; más barras, más fino. |
| `sound` | `true` | Si suenan el tecleo de las barras, el pitido del escaneo y el swoosh de salida. |

**Consejos**

- Ideal para pasar a una oferta, un precio o un producto: el pitido del escaneo ya vende la idea.
- Con bars entre 20 y 40 se ve como un código de verdad; con 12 queda más bold y gráfico.

**Código:** [`src/elements/transitions/Barcode.tsx`](../../src/elements/transitions/Barcode.tsx) · exporta `BARCODE_DEFAULTS`, `barcodeTiming`, `barcode`, `barcodeEntry`

```bash
npx remotion render src/index.ts tr-barcode out/tr-barcode.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro"}'
```

> **Pedíselo a Claude:** Sumá **Código de barras** (`tr-barcode`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `blanco-negro`.

---

<a id="tr-ripple"></a>

### Onda

`tr-ripple` · 3 s · paleta de muestra `violeta-crema` · sonido: pop, ding, whoosh

![Onda en 16:9, 9:16 y 1:1](../previews/tr-ripple.jpg)

La escena nueva se abre en anillos concéntricos desde un punto, como una piedra en el agua: cada anillo nace finito y se ensancha hasta tocar a sus vecinos. Dos anillos de contorno corren adelante del frente de la onda.

![Secuencia de Onda](../previews/tr-ripple.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `origin` | `{"x":0.5,"y":0.5}` | Dónde nace la onda, de 0 a 1 en cada eje ({ x: 0.5, y: 0.5 } es el centro). Ponelo sobre un botón o un objeto para que la escena salga de ahí. |
| `sound` | `true` | Si suenan la gota del inicio, el ding y el whoosh de la expansión. |

**Consejos**

- Poné el origin donde está el foco de la escena que sale (un botón, una cara, un logo genérico) y la onda nace ahí.
- Con el origin en una esquina, por ejemplo { x: 0, y: 1 }, la onda barre la pantalla en diagonal.

**Código:** [`src/elements/transitions/Ripple.tsx`](../../src/elements/transitions/Ripple.tsx) · exporta `RIPPLE_DEFAULTS`, `rippleTiming`, `ripple`, `rippleEntry`

```bash
npx remotion render src/index.ts tr-ripple out/tr-ripple.mp4 --props='{"preset":"vertical-1080","palette":"violeta-crema"}'
```

> **Pedíselo a Claude:** Sumá **Onda** (`tr-ripple`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `violeta-crema`.

---

<a id="tr-hexagons"></a>

### Hexágonos

`tr-hexagons` · 3 s · paleta de muestra `neon` · sonido: pop, swoosh

![Hexágonos en 16:9, 9:16 y 1:1](../previews/tr-hexagons.jpg)

Un panal de hexágonos se expande desde un punto: en cada celda salta primero un hexágono de color, después uno más chico de otro color adentro, y al final la escena nueva aparece como un hexágono que crece hasta unirse con los vecinos. Cada salto rebota y se endereza.

![Secuencia de Hexágonos](../previews/tr-hexagons.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `origin` | `{"x":0.2,"y":0.75}` | Dónde arranca el panal, de 0 a 1 en cada eje ({ x: 0.5, y: 0.5 } es el centro). |
| `size` | `70` | Tamaño de cada hexágono (del centro a una punta), en u. Entre 50 y 110 queda bien. |
| `sound` | `true` | Si suenan los pops de los hexágonos y el swoosh del medio. |

**Consejos**

- Con size grande (100 o más) se ve bold y gráfico; con 40 parece una textura tech.
- Poné el origin en el mismo lugar donde termina la acción de la escena que sale, así el panal nace de ahí.

**Código:** [`src/elements/transitions/Hexagons.tsx`](../../src/elements/transitions/Hexagons.tsx) · exporta `HEXAGONS_DEFAULTS`, `hexagonsTiming`, `hexagons`, `hexagonsEntry`

```bash
npx remotion render src/index.ts tr-hexagons out/tr-hexagons.mp4 --props='{"preset":"vertical-1080","palette":"neon"}'
```

> **Pedíselo a Claude:** Sumá **Hexágonos** (`tr-hexagons`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `neon`.

---

<a id="tr-type-mask"></a>

### Palabra portal

`tr-type-mask` · 3 s · paleta de muestra `amarillo-negro` · sonido: swoosh, pop, whoosh

![Palabra portal en 16:9, 9:16 y 1:1](../previews/tr-type-mask.jpg)

Una palabra gigante en letra condensada aparece en el medio y deja ver la escena nueva a través de sus letras; después la cámara se zambulle en una letra hasta que el trazo llena el cuadro.

![Secuencia de Palabra portal](../previews/tr-type-mask.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `word` | `"AHORA"` | La palabra que abre el portal. Va en mayúsculas y se ajusta al ancho: una sola palabra corta (4 a 8 letras) se lee mejor. |
| `outline` | `true` | Si las letras llevan un filete fino alrededor, para que la palabra se lea sobre cualquier imagen. |
| `sound` | `true` | Si suenan el swoosh de entrada, el pop de las letras y el whoosh de la zambullida. |

**Consejos**

- Usá una palabra que anticipe lo que viene (AHORA, LUEGO, CAPÍTULO 2, el nombre del tema): se lee un instante y te lleva adentro.
- Las letras gruesas y anchas (A, H, M, O) dejan ver más de la escena nueva; con palabras de una o dos letras la zambullida es más corta y directa.
- Queda mejor si la escena nueva tiene algo interesante en el centro, que es lo primero que se ve por las letras.

**Código:** [`src/elements/transitions/TypeMask.tsx`](../../src/elements/transitions/TypeMask.tsx) · exporta `TYPE_MASK_DEFAULTS`, `typeMaskTiming`, `typeMask`, `typeMaskEntry`

```bash
npx remotion render src/index.ts tr-type-mask out/tr-type-mask.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"word":"AHORA"}}'
```

> **Pedíselo a Claude:** Sumá **Palabra portal** (`tr-type-mask`) de Clapy entre la escena 1 y la 2, con `word` = "AHORA". Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="tr-word-wipe"></a>

### Palabras en carrera

`tr-word-wipe` · 3 s · paleta de muestra `cinetica` · sonido: swoosh, whoosh

![Palabras en carrera en 16:9, 9:16 y 1:1](../previews/tr-word-wipe.jpg)

Franjas de colores cruzan el cuadro en bandas alternadas, de un lado y del otro, llevando palabras enormes en letra condensada. Tapan la escena vieja, frenan un instante para que se lean y se van dejando la nueva detrás.

![Secuencia de Palabras en carrera](../previews/tr-word-wipe.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `words` | `["VAMOS","AHORA","YA"]` | Las palabras que llevan las franjas, en mayúsculas: 2 o 3 palabras cortas. Cada banda toma la siguiente. |
| `bands` | `0` | Cantidad de bandas. 0 es automático: 3 en horizontal y cuadrado, hasta 7 en vertical. |
| `direction` | `"right"` | Hacia dónde corre la primera banda: right o left. Las demás alternan. |
| `sound` | `true` | Si suenan los swooshes de entrada y el whoosh de salida. |

**Consejos**

- Las palabras se leen un instante: elegí 2 o 3 que anuncien lo que viene (YA, AHORA, NUEVO) o que repitan el título de la escena.
- En vertical las bandas se multiplican y queda como un cartel en movimiento; si preferís menos texto, fijá bands en 3 o 4.
- Se luce con música rápida: poné el momento en que todo queda tapado (cerca de la mitad) sobre un golpe.

**Código:** [`src/elements/transitions/WordWipe.tsx`](../../src/elements/transitions/WordWipe.tsx) · exporta `WORD_WIPE_DEFAULTS`, `wordWipeTiming`, `wordWipe`, `wordWipeEntry`

```bash
npx remotion render src/index.ts tr-word-wipe out/tr-word-wipe.mp4 --props='{"preset":"vertical-1080","palette":"cinetica","props":{"direction":"right"}}'
```

> **Pedíselo a Claude:** Sumá **Palabras en carrera** (`tr-word-wipe`) de Clapy entre la escena 1 y la 2, con `direction` = "right". Formato vertical 1080 y paleta `cinetica`.

---

<a id="tr-card-stack"></a>

### Tarjetas

`tr-card-stack` · 3 s · paleta de muestra `crema-tinta` · sonido: click, swoosh, pop

![Tarjetas en 16:9, 9:16 y 1:1](../previews/tr-card-stack.jpg)

La escena se achica en una tarjeta con esquinas redondeadas y sombra suave, arriba de un mazo. La tarjeta sale volando con un giro, el mazo sube un lugar y la escena nueva crece desde su tarjeta hasta ocupar todo el cuadro.

![Secuencia de Tarjetas](../previews/tr-card-stack.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"left"` | Hacia dónde sale volando la tarjeta vieja: left, right, up o down. |
| `cards` | `2` | Cuántas tarjetas de repuesto asoman debajo de la nueva, de 0 a 3. |
| `sound` | `true` | Si suenan el clic al levantar la tarjeta, el swoosh del vuelo y el pop al acomodarse. |

**Consejos**

- Ideal para pasar de un ítem al siguiente en una lista, un ranking o un catálogo: se siente como deslizar tarjetas en una app.
- Alterná direction entre left y right en cortes seguidos para que no se vuelva monótono.
- Con paletas de fondo claro (crema-tinta) la sombra se lee mejor; en fondos oscuros el filo claro de la tarjeta es el que marca el borde.

**Código:** [`src/elements/transitions/CardStack.tsx`](../../src/elements/transitions/CardStack.tsx) · exporta `CARD_STACK_DEFAULTS`, `cardStackTiming`, `cardStack`, `cardStackEntry`

```bash
npx remotion render src/index.ts tr-card-stack out/tr-card-stack.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta","props":{"direction":"left"}}'
```

> **Pedíselo a Claude:** Sumá **Tarjetas** (`tr-card-stack`) de Clapy entre la escena 1 y la 2, con `direction` = "left". Formato vertical 1080 y paleta `crema-tinta`.

---

<a id="tr-flip-3d"></a>

### Giro 3D

`tr-flip-3d` · 3 s · paleta de muestra `azul-blanco` · sonido: whoosh, click

![Giro 3D en 16:9, 9:16 y 1:1](../previews/tr-flip-3d.jpg)

La escena retrocede y da media vuelta en 3D como una tarjeta, con una franja de luz que le cruza la cara y un destello en el canto cuando queda de perfil. Del otro lado está la escena nueva, que se asienta con un pequeño rebote.

![Secuencia de Giro 3D](../previews/tr-flip-3d.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `axis` | `"y"` | Eje del giro: y gira como una puerta giratoria (de costado); x, como una hoja de calendario (de arriba a abajo). |
| `reverse` | `false` | Si gira para el otro lado. |
| `sheen` | `true` | Si se ve la franja de luz que cruza las caras y el destello del canto. |
| `sound` | `true` | Si suenan el whoosh del giro y el clic al asentarse. |

**Consejos**

- En horizontal queda mejor el eje y; en vertical (9:16) probá axis x, que aprovecha la altura del cuadro.
- Para ir y volver entre dos escenas, usá reverse en la vuelta: se lee como dar vuelta la misma tarjeta.
- Con sheen en false el giro queda más sobrio, ideal para contenidos serios o institucionales.

**Código:** [`src/elements/transitions/Flip3D.tsx`](../../src/elements/transitions/Flip3D.tsx) · exporta `FLIP_3D_DEFAULTS`, `flip3dTiming`, `flip3d`, `flip3dEntry`

```bash
npx remotion render src/index.ts tr-flip-3d out/tr-flip-3d.mp4 --props='{"preset":"vertical-1080","palette":"azul-blanco","props":{"axis":"y"}}'
```

> **Pedíselo a Claude:** Sumá **Giro 3D** (`tr-flip-3d`) de Clapy entre la escena 1 y la 2, con `axis` = "y". Formato vertical 1080 y paleta `azul-blanco`.

---

<a id="tr-doors"></a>

### Puertas

`tr-doors` · 3 s · paleta de muestra `rojo-negro` · sonido: swoosh, hit, click, whoosh

![Puertas en 16:9, 9:16 y 1:1](../previews/tr-doors.jpg)

Dos hojas entran desde los bordes y se cierran de golpe sobre la escena, con rebote y sacudón de cámara. Después de un instante se destraban y se abren en 3D hacia la cámara, girando sobre sus bisagras, y detrás aparece la escena nueva.

![Secuencia de Puertas](../previews/tr-doors.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `seam` | `"auto"` | Dónde se juntan las hojas: vertical (izquierda y derecha), horizontal (arriba y abajo) o auto (vertical, salvo en cuadros muy altos como 9:16). |
| `handles` | `true` | Si las hojas llevan manijas y molduras. En false quedan lisas. |
| `sound` | `true` | Si suenan el swoosh del cierre, el golpe, el clic al destrabarse y el whoosh al abrirse. |

**Consejos**

- Sirve para revelar algo importante: un producto, un resultado, el título de una sección. El golpe del cierre marca el corte.
- En formatos verticales, auto cierra las hojas de arriba y abajo; si querés puertas de verdad, forzá seam vertical.
- Con handles en false las hojas quedan lisas y la transición se siente más gráfica que literal.

**Código:** [`src/elements/transitions/Doors.tsx`](../../src/elements/transitions/Doors.tsx) · exporta `DOORS_DEFAULTS`, `doorsTiming`, `doors`, `doorsEntry`

```bash
npx remotion render src/index.ts tr-doors out/tr-doors.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"seam":"auto"}}'
```

> **Pedíselo a Claude:** Sumá **Puertas** (`tr-doors`) de Clapy entre la escena 1 y la 2, con `seam` = "auto". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="tr-spin"></a>

### Giro con estela

`tr-spin` · 3 s · paleta de muestra `rosa-negro` · sonido: whoosh, swoosh

![Giro con estela en 16:9, 9:16 y 1:1](../previews/tr-spin.jpg)

La escena acelera en un giro y la nueva sale de ese mismo giro hasta frenar en su lugar. Arriba, estelas curvas en los colores de la paleta acompañan la vuelta: más largas y brillantes cuanto más rápido gira.

![Secuencia de Giro con estela](../previews/tr-spin.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"clockwise"` | Sentido del giro: clockwise (horario) o counterclockwise (antihorario). |
| `streaks` | `22` | Cuántas estelas acompañan el giro, de 0 a 40. Con 0, gira sin estelas. |
| `sound` | `true` | Si suena el whoosh del giro. |

**Consejos**

- Pega fuerte entre escenas con mucho movimiento o en un drop musical: el centro del giro es el pico del whoosh.
- Alterná direction en cortes seguidos para que el ritmo no se vuelva repetitivo.
- Para contenidos sobrios bajá streaks a 6 u 8: el giro sigue leyéndose y la pantalla queda más limpia.

**Código:** [`src/elements/transitions/Spin.tsx`](../../src/elements/transitions/Spin.tsx) · exporta `SPIN_DEFAULTS`, `spinTiming`, `spin`, `spinEntry`

```bash
npx remotion render src/index.ts tr-spin out/tr-spin.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro","props":{"direction":"clockwise"}}'
```

> **Pedíselo a Claude:** Sumá **Giro con estela** (`tr-spin`) de Clapy entre la escena 1 y la 2, con `direction` = "clockwise". Formato vertical 1080 y paleta `rosa-negro`.

---

<a id="tr-elastic-slide"></a>

### Deslizamiento elástico

`tr-elastic-slide` · 3 s · paleta de muestra `lima-negro` · sonido: swoosh, pop

![Deslizamiento elástico en 16:9, 9:16 y 1:1](../previews/tr-elastic-slide.jpg)

La escena nueva entra deslizándose con un resorte: se pasa un poco y vuelve a su lugar. El borde delantero se curva con la velocidad y la imagen se estira apenas, como si fuera elástica; la escena vieja se corre más despacio y se oscurece bajo la sombra del borde.

![Secuencia de Deslizamiento elástico](../previews/tr-elastic-slide.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"left"` | Hacia dónde se mueve la escena nueva (entra por el lado opuesto): left, right, up o down. |
| `bounce` | `0.5` | Cuánto rebota, de 0 (firme, casi sin pasarse) a 1 (muy elástico). |
| `sound` | `true` | Si suenan el swoosh de la entrada y el pop del rebote. |

**Consejos**

- Queda muy bien en contenidos livianos o de producto: el rebote le da un toque lúdico sin ser exagerado.
- En vertical (9:16) usá direction up para que se sienta como pasar al siguiente video.
- Con bounce en 0 el movimiento queda firme y elegante; arriba de 0.7 ya es claramente caricaturesco.

**Código:** [`src/elements/transitions/ElasticSlide.tsx`](../../src/elements/transitions/ElasticSlide.tsx) · exporta `ELASTIC_SLIDE_DEFAULTS`, `elasticSlideTiming`, `elasticSlide`, `elasticSlideEntry`

```bash
npx remotion render src/index.ts tr-elastic-slide out/tr-elastic-slide.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"direction":"left"}}'
```

> **Pedíselo a Claude:** Sumá **Deslizamiento elástico** (`tr-elastic-slide`) de Clapy entre la escena 1 y la 2, con `direction` = "left". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="tr-drop-bounce"></a>

### Caída con rebote

`tr-drop-bounce` · 3 s · paleta de muestra `naranja-tinta` · sonido: whoosh, impact, hit, tick

![Caída con rebote en 16:9, 9:16 y 1:1](../previews/tr-drop-bounce.jpg)

La escena nueva cae desde arriba con gravedad y aplasta a la vieja, que se achata y se oscurece en el hueco que le queda. Golpea el piso con un sacudón y un destello, rebota un par de veces y se asienta.

![Secuencia de Caída con rebote](../previews/tr-drop-bounce.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `bounce` | `0.5` | Cuánto rebota al caer, de 0 (golpe seco) a 1 (rebote vivo). |
| `sound` | `true` | Si suenan el whoosh de la caída, el impacto y los golpecitos de los rebotes. |

**Consejos**

- Ideal para remates: un precio, un dato o un título que cae con peso propio.
- Con bounce en 0 queda un golpe seco y contundente; con 1 se vuelve juguetón.
- El impacto suena justo cuando toca el piso: si hay música, hacelo coincidir con un golpe del ritmo.

**Código:** [`src/elements/transitions/DropBounce.tsx`](../../src/elements/transitions/DropBounce.tsx) · exporta `DROP_BOUNCE_DEFAULTS`, `dropBounceTiming`, `dropBounce`, `dropBounceEntry`

```bash
npx remotion render src/index.ts tr-drop-bounce out/tr-drop-bounce.mp4 --props='{"preset":"vertical-1080","palette":"naranja-tinta"}'
```

> **Pedíselo a Claude:** Sumá **Caída con rebote** (`tr-drop-bounce`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `naranja-tinta`.

---

<a id="tr-rgb-split"></a>

### Separación RGB

`tr-rgb-split` · 3 s · paleta de muestra `neon` · sonido: whoosh, glitch

![Separación RGB en 16:9, 9:16 y 1:1](../previews/tr-rgb-split.jpg)

Los canales de color de la escena se separan: aparecen copias corridas de sus bordes en los colores de la paleta, se abren hasta un pico donde entra la escena nueva y vuelven a juntarse. En paletas dúo se lee como una impresión desregistrada en tinta y papel.

![Secuencia de Separación RGB](../previews/tr-rgb-split.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `amount` | `0.8` | Cuánto se separan los canales, de 0 a 1. |
| `angle` | `0` | Dirección de la separación en grados: 0 es horizontal, 90 vertical. |
| `sound` | `true` | Si suenan el whoosh del cambio y un toque de glitch. |

**Consejos**

- Funciona mejor con contenido de bordes nítidos (texto grande, formas, logos genéricos): ahí es donde aparecen las copias de color.
- Con angle en 90 la separación es vertical: combina bien con cortes rítmicos en música electrónica.
- Para un toque sutil, bajá amount a 0.3; con 1 el cambio es bien digital y agresivo.

**Código:** [`src/elements/transitions/RgbSplit.tsx`](../../src/elements/transitions/RgbSplit.tsx) · exporta `RGB_SPLIT_DEFAULTS`, `rgbSplitTiming`, `rgbSplit`, `rgbSplitEntry`

```bash
npx remotion render src/index.ts tr-rgb-split out/tr-rgb-split.mp4 --props='{"preset":"vertical-1080","palette":"neon"}'
```

> **Pedíselo a Claude:** Sumá **Separación RGB** (`tr-rgb-split`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `neon`.

---

<a id="tr-pixel-sort"></a>

### Arrastre de píxeles

`tr-pixel-sort` · 3 s · paleta de muestra `cian-negro` · sonido: swoosh, whoosh, glitch

![Arrastre de píxeles en 16:9, 9:16 y 1:1](../previews/tr-pixel-sort.jpg)

Las filas de la escena se arrastran de costado en franjas, como en el pixel sorting: la imagen se derrite en estelas horizontales y la escena nueva llega estirada hasta que sus filas vuelven a su lugar.

![Secuencia de Arrastre de píxeles](../previews/tr-pixel-sort.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"right"` | Hacia dónde se arrastran las estelas: right o left. |
| `bands` | `26` | Cuántas franjas de filas hay, más o menos (de 4 a 80). Más franjas, estelas más finas. |
| `sound` | `true` | Si suenan el swoosh y el whoosh del arrastre, con un toque de glitch. |

**Consejos**

- Luce más con contenido con detalle y bordes (fotos, texto grande): cada fila arrastra sus propios colores.
- Usá direction left en la transición siguiente para que el ida y vuelta se sienta intencional.
- Con bands bajo (8 a 12) las franjas son gruesas y gráficas; con 50 o más se parece más a un glitch fino.

**Código:** [`src/elements/transitions/PixelSort.tsx`](../../src/elements/transitions/PixelSort.tsx) · exporta `PIXEL_SORT_DEFAULTS`, `pixelSortTiming`, `pixelSort`, `pixelSortEntry`

```bash
npx remotion render src/index.ts tr-pixel-sort out/tr-pixel-sort.mp4 --props='{"preset":"vertical-1080","palette":"cian-negro","props":{"direction":"right"}}'
```

> **Pedíselo a Claude:** Sumá **Arrastre de píxeles** (`tr-pixel-sort`) de Clapy entre la escena 1 y la 2, con `direction` = "right". Formato vertical 1080 y paleta `cian-negro`.

---

<a id="tr-tv-off"></a>

### Apagado de tele

`tr-tv-off` · 3 s · paleta de muestra `blanco-negro` · sonido: click, whoosh-reverse, pop, swish-up

![Apagado de tele en 16:9, 9:16 y 1:1](../previews/tr-tv-off.jpg)

La escena se apaga como un televisor de tubo: la imagen se encandila y se aplasta en una línea que brilla, la línea se encoge hasta un punto que destella y se muere. Después de un instante a oscuras, la escena nueva se prende desde un punto, se estira en una línea y se abre, sobreexpuesta y con líneas de barrido hasta que se asienta.

![Secuencia de Apagado de tele](../previews/tr-tv-off.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `glow` | `true` | Si la imagen, la línea y el punto brillan con un halo, con un destello cuando el punto se apaga. |
| `scanlines` | `true` | Si se ven líneas de barrido sobre la imagen mientras se aplasta y se abre. |
| `sound` | `true` | Si suenan el clic del botón, el zumbido del apagado, el chispazo del encendido y el barrido al abrirse. |

**Consejos**

- Funciona como cierre de bloque o cambio de tema: el instante a oscuras marca un corte claro.
- Con glow apagado queda más gráfico y plano, ideal para estéticas minimalistas.
- Combinala con escenas de estética retro o de archivo para reforzar la idea de pantalla vieja.

**Código:** [`src/elements/transitions/TvOff.tsx`](../../src/elements/transitions/TvOff.tsx) · exporta `TV_OFF_DEFAULTS`, `tvOffTiming`, `tvOff`, `tvOffEntry`

```bash
npx remotion render src/index.ts tr-tv-off out/tr-tv-off.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro"}'
```

> **Pedíselo a Claude:** Sumá **Apagado de tele** (`tr-tv-off`) de Clapy entre la escena 1 y la 2. Formato vertical 1080 y paleta `blanco-negro`.

---

<a id="tr-light-leak"></a>

### Filtración de luz

`tr-light-leak` · 3 s · paleta de muestra `aura` · sonido: whoosh-reverse, sparkle, swoosh

![Filtración de luz en 16:9, 9:16 y 1:1](../previews/tr-light-leak.jpg)

Manchas de luz suaves entran por un borde, crecen y se mueven como una filtración en la película, y encandilan la escena hasta quemar todo el cuadro. El cambio de escena pasa debajo de ese fogonazo, y la luz se retira hacia su borde para dejar ver la escena nueva.

![Secuencia de Filtración de luz](../previews/tr-light-leak.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `edge` | `"left"` | Borde por donde entra la luz: left, right, top o bottom. |
| `seed` | `1` | Cambia la forma y el recorrido de las manchas. Usá semillas distintas si hay varias filtraciones cerca. |
| `sound` | `true` | Si suenan la subida de la luz, un brillo en el pico y el barrido al retirarse. |

**Consejos**

- Queda muy bien entre escenas tranquilas o emotivas: es un corte suave, cálido y de cine.
- Con paletas multi la luz toma los acentos más cálidos; con dúo se tiñe del color claro de la paleta.
- Cambiá edge entre una transición y la siguiente para que la luz no entre siempre por el mismo lado.

**Código:** [`src/elements/transitions/LightLeak.tsx`](../../src/elements/transitions/LightLeak.tsx) · exporta `LIGHT_LEAK_DEFAULTS`, `lightLeakTiming`, `lightLeak`, `lightLeakEntry`

```bash
npx remotion render src/index.ts tr-light-leak out/tr-light-leak.mp4 --props='{"preset":"vertical-1080","palette":"aura","props":{"edge":"left"}}'
```

> **Pedíselo a Claude:** Sumá **Filtración de luz** (`tr-light-leak`) de Clapy entre la escena 1 y la 2, con `edge` = "left". Formato vertical 1080 y paleta `aura`.

---

<a id="tr-film-roll"></a>

### Rollo de película

`tr-film-roll` · 3 s · paleta de muestra `menta-tinta` · sonido: shutter, swoosh, click, tick

![Rollo de película en 16:9, 9:16 y 1:1](../previews/tr-film-roll.jpg)

La cámara se aleja y la escena resulta ser un cuadro de una tira de película sobre una mesa de luz, con perforaciones, líneas entre cuadros y números de borde. La tira avanza un cuadro, tiembla como en la ventanilla de un proyector y la cámara entra en el cuadro siguiente: la escena nueva.

![Secuencia de Rollo de película](../previews/tr-film-roll.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"up"` | Hacia dónde corre la tira: up (el cuadro nuevo llega desde abajo) o down (desde arriba). |
| `sound` | `true` | Si suenan el obturador, el arrastre de la tira y el clic del cuadro al trabarse. |

**Consejos**

- Ideal para recorridos por fotos o momentos: cada escena se siente como un cuadro del mismo rollo.
- Alterná direction up y down en transiciones seguidas para que la tira vaya y vuelva.
- Combinala con grano o polvo de película en las escenas para completar el look analógico.

**Código:** [`src/elements/transitions/FilmRoll.tsx`](../../src/elements/transitions/FilmRoll.tsx) · exporta `FILM_ROLL_DEFAULTS`, `filmRollTiming`, `filmRoll`, `filmRollEntry`

```bash
npx remotion render src/index.ts tr-film-roll out/tr-film-roll.mp4 --props='{"preset":"vertical-1080","palette":"menta-tinta","props":{"direction":"up"}}'
```

> **Pedíselo a Claude:** Sumá **Rollo de película** (`tr-film-roll`) de Clapy entre la escena 1 y la 2, con `direction` = "up". Formato vertical 1080 y paleta `menta-tinta`.

---
