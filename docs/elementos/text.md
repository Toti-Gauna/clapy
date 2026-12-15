<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Texto animado

Tipografía en movimiento: palabras, números, citas, marquesinas y subtítulos.

[← Catálogo](README.md) · 10 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Palabras que saltan](#txt-word-pop) | `txt-word-pop` | 4 s | pop |
| [Máquina de escribir](#txt-typewriter) | `txt-typewriter` | 5 s | type |
| [Resaltador](#txt-marker-highlight) | `txt-marker-highlight` | 4 s | swoosh |
| [Número grande](#txt-big-number) | `txt-big-number` | 4 s | tick, hit |
| [Cita](#txt-quote) | `txt-quote` | 5 s | swish-up, tick |
| [Marquesina](#txt-marquee) | `txt-marquee` | 4 s | whoosh, swoosh |
| [Título apilado](#txt-stacked-title) | `txt-stacked-title` | 4 s | whoosh, tick |
| [Letras dispersas](#txt-letters-scatter) | `txt-letters-scatter` | 4 s | whoosh-reverse, impact, whoosh |
| [Subtítulos](#txt-captions) | `txt-captions` | 7 s | — |
| [Cartel de aeropuerto](#txt-split-flap) | `txt-split-flap` | 4 s | click |

---

<a id="txt-word-pop"></a>

### Palabras que saltan

`txt-word-pop` · 4 s · paleta de muestra `lima-negro` · sonido: pop

![Palabras que saltan en 16:9, 9:16 y 1:1](../previews/txt-word-pop.jpg)

Una frase que aparece palabra por palabra con un salto (escala y subida). Las palabras clave caen sobre un bloque de color. Ideal para remarcar una idea o un gancho al inicio de un video.

![Secuencia de Palabras que saltan](../previews/txt-word-pop.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Hacé videos que se sientan premium"` | La frase. Usá \n para forzar un salto de línea. El tamaño se ajusta solo para que entre. |
| `highlight` | `["videos","premium"]` | Palabras o frases que van sobre un bloque de acento (sin importar mayúsculas, tildes ni signos). |
| `perWord` | `5` | Cuadros entre una palabra y la siguiente (5 = 6 palabras por segundo). |
| `font` | `"display"` | Tipografía: display (Unbounded, ancha) o condensed (Anton, tipo afiche). |
| `uppercase` | `true` | Si el texto va en mayúsculas. |
| `sound` | `true` | Si suena un «pop» con cada palabra (más fuerte en las resaltadas). |

**Consejos**

- Funciona mejor con frases cortas (3 a 8 palabras). Para textos largos usá txt-typewriter o txt-captions.
- Resaltá una o dos palabras como mucho: si todo está resaltado, nada se destaca.
- Bajá perWord a 3 para un ritmo frenético o subilo a 8 para una lectura pausada.

**Código:** [`src/elements/text/WordPop.tsx`](../../src/elements/text/WordPop.tsx) · exporta `WordPop`, `wordPopEntry`

```bash
npx remotion render src/index.ts txt-word-pop out/txt-word-pop.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"text":"Hacé videos que se sientan premium"}}'
```

> **Pedíselo a Claude:** Sumá **Palabras que saltan** (`txt-word-pop`) de Clapy en el segundo 5, con `text` = "Hacé videos que se sientan premium". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="txt-typewriter"></a>

### Máquina de escribir

`txt-typewriter` · 5 s · paleta de muestra `cian-negro` · sonido: type

![Máquina de escribir en 16:9, 9:16 y 1:1](../previews/txt-typewriter.jpg)

Un texto que se escribe letra por letra con ritmo humano (pausas en comas y puntos) y un cursor que parpadea. Sirve para ideas, guiones, prompts o mensajes de terminal.

![Secuencia de Máquina de escribir](../previews/txt-typewriter.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Escribí una idea. Claude la convierte en un video."` | El texto. Usá \n para cada línea nueva; las líneas largas se cortan solas. |
| `cps` | `16` | Velocidad en caracteres por segundo (12 = pausado, 25 = rápido). |
| `font` | `"mono"` | Tipografía: mono (JetBrains Mono, tipo terminal), ui (Inter) o display (Unbounded). |
| `cursor` | `"bloque"` | Forma del cursor: bloque (lleno) o linea (fina). |
| `prompt` | `""` | Texto fijo antes de la primera línea, ya escrito y en color de acento (por ejemplo «>»). Vacío para no usarlo. |
| `sound` | `true` | Si suena el tecleo con cada letra. |

**Consejos**

- Calculá el tiempo: un texto de 60 letras a 16 cps tarda unos 4 segundos, más las pausas de la puntuación.
- Con font mono y prompt «>» parece una terminal; con display queda como un titular que se escribe en vivo.
- Dejá al menos un segundo al final para que el cursor parpadee y se lea la frase completa.

**Código:** [`src/elements/text/Typewriter.tsx`](../../src/elements/text/Typewriter.tsx) · exporta `Typewriter`, `typewriterEntry`

```bash
npx remotion render src/index.ts txt-typewriter out/txt-typewriter.mp4 --props='{"preset":"vertical-1080","palette":"cian-negro","props":{"font":"mono"}}'
```

> **Pedíselo a Claude:** Sumá **Máquina de escribir** (`txt-typewriter`) de Clapy en el segundo 5, con `font` = "mono". Formato vertical 1080 y paleta `cian-negro`.

---

<a id="txt-marker-highlight"></a>

### Resaltador

`txt-marker-highlight` · 4 s · paleta de muestra `crema-tinta` · sonido: swoosh

![Resaltador en 16:9, 9:16 y 1:1](../previews/txt-marker-highlight.jpg)

Una frase en la que un resaltador pasa por detrás de las palabras clave: el bloque de tinta entra de izquierda a derecha y el texto cambia de color justo en el borde. Para subrayar el remate de una idea.

![Secuencia de Resaltador](../previews/txt-marker-highlight.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Menos efectos al azar, más diseño con intención."` | La frase completa. Usá \n para forzar un salto de línea; el tamaño se ajusta solo. |
| `highlight` | `["diseño con intención"]` | Palabras o frases a resaltar (sin importar mayúsculas, tildes ni signos). Las palabras seguidas forman un solo trazo. |
| `font` | `"display"` | Tipografía: display (Unbounded), ui (Inter) o condensed (Anton). |
| `uppercase` | `false` | Si el texto va en mayúsculas. |
| `sound` | `true` | Si suena un trazo con cada pasada del resaltador. |

**Consejos**

- Resaltá el final de la frase: el ojo lee primero todo y el trazo remata la idea.
- En paletas de varios colores cada trazo usa un acento distinto; en las de dos colores es siempre tinta.
- Si la frase es larga, cortala con \n en el lugar justo para que el trazo no quede partido en dos líneas.

**Código:** [`src/elements/text/MarkerHighlight.tsx`](../../src/elements/text/MarkerHighlight.tsx) · exporta `MarkerHighlight`, `markerHighlightEntry`

```bash
npx remotion render src/index.ts txt-marker-highlight out/txt-marker-highlight.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta","props":{"font":"display"}}'
```

> **Pedíselo a Claude:** Sumá **Resaltador** (`txt-marker-highlight`) de Clapy en el segundo 5, con `font` = "display". Formato vertical 1080 y paleta `crema-tinta`.

---

<a id="txt-big-number"></a>

### Número grande

`txt-big-number` · 4 s · paleta de muestra `blanco-negro` · sonido: tick, hit

![Número grande en 16:9, 9:16 y 1:1](../previews/txt-big-number.jpg)

Un contador que gira como un odómetro de 0 al valor final, con prefijo y sufijo, cifras de ancho fijo, una regla de marcas que se acelera y un golpe final. Para datos, métricas y resultados.

![Secuencia de Número grande](../previews/txt-big-number.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `value` | `120` | Valor final del contador (puede tener decimales). |
| `decimals` | `0` | Cantidad de decimales que se muestran (0 a 4). Usa coma decimal y punto de miles: 1.250,5. |
| `prefix` | `"+"` | Texto antes del número, en chico y arriba («+», «$», «US$»). Vacío para no usarlo. |
| `suffix` | `"%"` | Texto después del número, en chico y arriba («%», «k», «M»). Vacío para no usarlo. |
| `label` | `"Más ventas en un año"` | Leyenda debajo del número, en mayúsculas. |
| `countFrames` | `54` | Cuadros que tarda en llegar al valor (54 = 1,8 s). El conteo arranca lento y acelera. |
| `sound` | `true` | Si suenan los ticks del conteo y el golpe final. |

**Consejos**

- Redondeá el dato: «+120 %» se lee de un vistazo, «+119,73 %» no.
- Para montos grandes usá el sufijo: value 2,5 con decimals 1 y suffix «M» queda más limpio que 2.500.000.
- Dejá al menos un segundo después del golpe para que el número se lea quieto.

**Código:** [`src/elements/text/BigNumber.tsx`](../../src/elements/text/BigNumber.tsx) · exporta `BigNumber`, `bigNumberEntry`

```bash
npx remotion render src/index.ts txt-big-number out/txt-big-number.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro","props":{"prefix":"+"}}'
```

> **Pedíselo a Claude:** Sumá **Número grande** (`txt-big-number`) de Clapy en el segundo 5, con `prefix` = "+". Formato vertical 1080 y paleta `blanco-negro`.

---

<a id="txt-quote"></a>

### Cita

`txt-quote` · 5 s · paleta de muestra `violeta-crema` · sonido: swish-up, tick

![Cita en 16:9, 9:16 y 1:1](../previews/txt-quote.jpg)

Una tarjeta de cita: las comillas grandes se dibujan, la frase aparece línea por línea y al final entra el autor. Para testimonios, frases célebres o una idea que querés que quede.

![Secuencia de Cita](../previews/txt-quote.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `quote` | `"Lo simple, bien hecho, siempre se ve caro."` | La frase, sin comillas (se dibujan solas). Usá \n para forzar un salto de línea. |
| `author` | `"Martina Sol"` | Nombre de quien la dijo. |
| `role` | `"Directora creativa"` | Línea chica debajo del autor: cargo, libro o fecha. Vacío para no mostrarla. |
| `sound` | `true` | Si suena un barrido suave al entrar y un tick con el autor. |

**Consejos**

- Las citas cortas pegan más: hasta 15 palabras se leen cómodas en 4 o 5 segundos.
- Dejala en pantalla un segundo extra por cada línea: la gente lee más lento de lo que creés.
- Combina con bg- de fondo suave y con una transición lenta; evitá efectos ruidosos alrededor.

**Código:** [`src/elements/text/Quote.tsx`](../../src/elements/text/Quote.tsx) · exporta `Quote`, `quoteEntry`

```bash
npx remotion render src/index.ts txt-quote out/txt-quote.mp4 --props='{"preset":"vertical-1080","palette":"violeta-crema","props":{"author":"Martina Sol"}}'
```

> **Pedíselo a Claude:** Sumá **Cita** (`txt-quote`) de Clapy en el segundo 5, con `author` = "Martina Sol". Formato vertical 1080 y paleta `violeta-crema`.

---

<a id="txt-marquee"></a>

### Marquesina

`txt-marquee` · 4 s · paleta de muestra `rojo-negro` · sonido: whoosh, swoosh

![Marquesina en 16:9, 9:16 y 1:1](../previews/txt-marquee.jpg)

Bandas de texto que corren sin fin, una o dos en sentidos opuestos, rectas o cruzadas en X. Para titulares tipo «último momento», cortinas entre escenas o un fondo con mucha energía.

![Secuencia de Marquesina](../previews/txt-marquee.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Último momento"` | Texto de la primera banda (se repite y va en mayúsculas). |
| `text2` | `"No te lo pierdas"` | Texto de la segunda banda. Vacío para repetir el de la primera. |
| `rows` | `2` | Cantidad de bandas: 1 o 2. Con 2 corren en sentidos opuestos. |
| `tilt` | `-6` | Inclinación en grados (0 = rectas). Entre -8 y 8 se ve dinámica sin perder lectura. |
| `crossed` | `false` | Con 2 bandas inclinadas, si se cruzan en X (tipo cinta de peligro) en vez de ir una pegada a la otra. |
| `speed` | `7` | Velocidad en unidades por cuadro (7 ≈ 210 px por segundo en Full HD). |
| `separator` | `"punto"` | Separador entre repeticiones: punto, estrella, rombo o flecha (apunta hacia donde corre). |
| `sound` | `true` | Si suena un whoosh al entrar y un swoosh al salir. |

**Consejos**

- Textos de 2 a 4 palabras: la banda los repite, así que cortos se leen mejor.
- Con crossed en true y tilt -8 queda el clásico cruce de cintas; la banda de abajo se lee menos, así que poné ahí el texto secundario.
- Sobre video, una sola banda recta abajo funciona como cintillo de noticias.

**Código:** [`src/elements/text/Marquee.tsx`](../../src/elements/text/Marquee.tsx) · exporta `Marquee`, `marqueeEntry`

```bash
npx remotion render src/index.ts txt-marquee out/txt-marquee.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"text":"Último momento"}}'
```

> **Pedíselo a Claude:** Sumá **Marquesina** (`txt-marquee`) de Clapy en el segundo 5, con `text` = "Último momento". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="txt-stacked-title"></a>

### Título apilado

`txt-stacked-title` · 4 s · paleta de muestra `naranja-tinta` · sonido: whoosh, tick

![Título apilado en 16:9, 9:16 y 1:1](../previews/txt-stacked-title.jpg)

Un título editorial en líneas apiladas que llenan el mismo ancho, cada una subiendo desde su propia máscara, con un número de índice y una etiqueta. Para portadas, capítulos y aperturas con mucha presencia.

![Secuencia de Título apilado](../previews/txt-stacked-title.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `lines` | `["Diseño","que se","mueve"]` | Las líneas del título, una por elemento. Cada una se agranda o achica para llenar el mismo ancho. |
| `label` | `"Capítulo uno"` | Etiqueta chica arriba, en mayúsculas (sección, capítulo, fecha). |
| `index` | `"01"` | Número de índice en el recuadro («01»). Vacío para ocultarlo. |
| `outline` | `1` | Qué línea va solo en contorno (0 es la primera). -1 para ninguna. |
| `align` | `"left"` | Alineación del bloque: left (a la izquierda del área segura) o center. |
| `sound` | `true` | Si suena un whoosh al entrar y un tick por línea. |

**Consejos**

- Tres líneas de 1 a 2 palabras dan el mejor bloque; las líneas cortas crecen y las largas se achican.
- Alterná largos: una línea corta entre dos largas crea un ritmo visual muy de revista.
- Usá outline en la línea menos importante (un «que», un «de») para que el peso quede en las palabras clave.

**Código:** [`src/elements/text/StackedTitle.tsx`](../../src/elements/text/StackedTitle.tsx) · exporta `StackedTitle`, `stackedTitleEntry`

```bash
npx remotion render src/index.ts txt-stacked-title out/txt-stacked-title.mp4 --props='{"preset":"vertical-1080","palette":"naranja-tinta","props":{"label":"Capítulo uno"}}'
```

> **Pedíselo a Claude:** Sumá **Título apilado** (`txt-stacked-title`) de Clapy en el segundo 5, con `label` = "Capítulo uno". Formato vertical 1080 y paleta `naranja-tinta`.

---

<a id="txt-letters-scatter"></a>

### Letras dispersas

`txt-letters-scatter` · 4 s · paleta de muestra `cinetica` · sonido: whoosh-reverse, impact, whoosh

![Letras dispersas en 16:9, 9:16 y 1:1](../previews/txt-letters-scatter.jpg)

Las letras llegan volando desde posiciones y ángulos al azar (siempre los mismos), se arman en la palabra, quedan quietas y se vuelven a dispersar. Para títulos con energía o la idea de «poner orden».

![Secuencia de Letras dispersas](../previews/txt-letters-scatter.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Del caos al orden"` | El texto (va en mayúsculas). Usá \n para forzar un salto de línea. |
| `seed` | `7` | Semilla: cambiala para obtener otro reparto de letras. El mismo número da siempre el mismo resultado. |
| `spread` | `1` | Qué tan lejos arrancan y terminan las letras: 0,3 cerca, 1 normal, 1,5 desde fuera del cuadro. |
| `font` | `"display"` | Tipografía: display (Unbounded) o condensed (Anton). |
| `sound` | `true` | Si suena un whoosh al juntarse, un impacto al armarse y otro whoosh al dispersarse. |

**Consejos**

- Textos de 1 a 4 palabras: con muchas letras el vuelo se vuelve ruido.
- En paletas de varios colores las letras vuelan con los acentos y aterrizan en tinta.
- Probá varias semillas hasta encontrar el reparto que más te guste; después queda fijo.

**Código:** [`src/elements/text/LettersScatter.tsx`](../../src/elements/text/LettersScatter.tsx) · exporta `LettersScatter`, `lettersScatterEntry`

```bash
npx remotion render src/index.ts txt-letters-scatter out/txt-letters-scatter.mp4 --props='{"preset":"vertical-1080","palette":"cinetica","props":{"text":"Del caos al orden"}}'
```

> **Pedíselo a Claude:** Sumá **Letras dispersas** (`txt-letters-scatter`) de Clapy en el segundo 5, con `text` = "Del caos al orden". Formato vertical 1080 y paleta `cinetica`.

---

<a id="txt-captions"></a>

### Subtítulos

`txt-captions` · 7 s · paleta de muestra `rosa-negro`

![Subtítulos en 16:9, 9:16 y 1:1](../previews/txt-captions.jpg)

Subtítulos para videos hablados en cuatro estilos (clásico, caja, karaoke e impacto), sincronizados palabra por palabra. Van abajo dentro del área segura y, en vertical, por encima de los botones de la app.

![Secuencia de Subtítulos](../previews/txt-captions.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `words` | `[{"text":"Esto","start":0.3,"end":0.52},{"text":"es","start":…` | Lista de palabras con su tiempo en segundos: { text, start, end }. Sale de cualquier transcripción (Whisper, por ejemplo); si tenés milisegundos, dividí por 1000. |
| `style` | `"caja"` | clasico (frase completa sobre una franja), caja (bloque sólido: la palabra que se dice se enciende y se marca con una píldora), karaoke (la palabra dicha se pinta) o impacto (1 o 2 palabras grandes con bloque de acento). |
| `maxWords` | `0` | Máximo de palabras por subtítulo. 0 usa el del estilo: 7 en clásico, 3 en caja, 5 en karaoke y 2 en impacto. |

**Consejos**

- En videos verticales usá caja o impacto: se leen en el celular sin subir el volumen.
- Cortá los subtítulos en las pausas naturales: el componente ya corta en puntos, comas y silencios largos.
- No los combines con un lower third en el mismo momento: los dos compiten por la parte de abajo.

**Código:** [`src/elements/text/Captions.tsx`](../../src/elements/text/Captions.tsx) · exporta `Captions`, `captionsEntry`

```bash
npx remotion render src/index.ts txt-captions out/txt-captions.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro","props":{"style":"caja"}}'
```

> **Pedíselo a Claude:** Sumá **Subtítulos** (`txt-captions`) de Clapy en el segundo 5, con `style` = "caja". Formato vertical 1080 y paleta `rosa-negro`.

---

<a id="txt-split-flap"></a>

### Cartel de aeropuerto

`txt-split-flap` · 4 s · paleta de muestra `menta-tinta` · sonido: click

![Cartel de aeropuerto en 16:9, 9:16 y 1:1](../previews/txt-split-flap.jpg)

Un tablero de paletas como los de las estaciones: cada letra gira mostrando caracteres al azar hasta caer en la palabra, con el clic de las paletas. Para anuncios, destinos, cuentas regresivas o revelar un nombre.

![Secuencia de Cartel de aeropuerto](../previews/txt-split-flap.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"LANZAMIENTO"` | Texto a revelar (se pasa a mayúsculas). Usá \n para cortar filas; si no, una frase larga se reparte sola en filas para que las fichas queden grandes. Letras, números y espacios. |
| `label` | `"Próxima salida"` | Encabezado chico arriba del tablero. Vacío para ocultarlo. |
| `flips` | `6` | Vueltas mínimas de cada paleta antes de caer en su letra (cada una suma algunas al azar). |
| `sound` | `true` | Si suena el clic de las paletas. |

**Consejos**

- Hasta 12 caracteres por fila se leen bien en vertical; para más, dividí en dos filas con \n.
- Subí flips para un suspenso más largo; con 3 o 4 revela casi de inmediato.
- Queda muy bien antes de un corte: el último clic marca el tiempo para la escena siguiente.

**Código:** [`src/elements/text/SplitFlap.tsx`](../../src/elements/text/SplitFlap.tsx) · exporta `SplitFlap`, `splitFlapEntry`

```bash
npx remotion render src/index.ts txt-split-flap out/txt-split-flap.mp4 --props='{"preset":"vertical-1080","palette":"menta-tinta","props":{"text":"LANZAMIENTO"}}'
```

> **Pedíselo a Claude:** Sumá **Cartel de aeropuerto** (`txt-split-flap`) de Clapy en el segundo 5, con `text` = "LANZAMIENTO". Formato vertical 1080 y paleta `menta-tinta`.

---
