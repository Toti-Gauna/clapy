<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Transiciones

Pases de una escena a otra, a pantalla completa y con sonido.

[← Catálogo](README.md) · 14 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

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
