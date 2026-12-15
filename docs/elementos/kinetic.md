<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Tipografía cinética

Texto que se mueve con ritmo: palabras que golpean, giran, se estiran y arman composiciones a pantalla completa.

[← Catálogo](README.md) · 15 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Palabras que golpean](#kin-word-slam) | `kin-word-slam` | 4 s | hit, impact, whoosh |
| [Bloque justificado](#kin-justified) | `kin-justified` | 4 s | swoosh, hit, tick, whoosh |
| [Decodificado](#kin-scramble) | `kin-scramble` | 5 s | glitch, tick, pop |
| [Ola de letras](#kin-wave) | `kin-wave` | 4 s | swish-up, tick, pop, swoosh |
| [Palabra que rota](#kin-rotator) | `kin-rotator` | 5 s | pop, swoosh, click |
| [Texto en órbita](#kin-orbit) | `kin-orbit` | 5 s | swish-up, hit, tick, whoosh |
| [Estirar y soltar](#kin-stretch) | `kin-stretch` | 4 s | swish-up, pop, hit, swoosh |
| [Eco](#kin-echo) | `kin-echo` | 4 s | whoosh, swoosh, click, hit |
| [Afiche suizo](#kin-poster-grid) | `kin-poster-grid` | 5,5 s | tick, hit, swoosh, click, pop, whoosh |
| [Túnel de palabras](#kin-tunnel) | `kin-tunnel` | 6 s | swish-up, tick, whoosh, hit |
| [Rebanadas](#kin-slices) | `kin-slices` | 4 s | whoosh, swoosh, impact, tick, whoosh-reverse |
| [Letra al ritmo](#kin-beat-lyrics) | `kin-beat-lyrics` | 5,5 s | tick, hit |
| [Rolodex 3D](#kin-flip-words) | `kin-flip-words` | 5 s | whoosh, click, whoosh-reverse |
| [Relleno líquido](#kin-fill) | `kin-fill` | 4 s | swish-up, pop, hit, whoosh-reverse |
| [Video dentro del texto](#kin-video-type) | `kin-video-type` | 5 s | swish-up, tick, whoosh, hit |

---

<a id="kin-word-slam"></a>

### Palabras que golpean

`kin-word-slam` · 4 s · paleta de muestra `amarillo-negro` · sonido: hit, impact, whoosh

![Palabras que golpean en 16:9, 9:16 y 1:1](../previews/kin-word-slam.jpg)

Una palabra por pulso, a todo el ancho en tipografía condensada: cae, golpea, aplasta a la anterior y sacude el cuadro. Las palabras clave caen invertidas sobre un bloque. Para ganchos, drops y frases con música fuerte.

![Secuencia de Palabras que golpean](../previews/kin-word-slam.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Cada palabra cae en el golpe"` | La frase. Cada palabra ocupa la pantalla durante un pulso; las cortas salen enormes y las largas se achican para entrar en el ancho. |
| `highlight` | `["palabra","golpe"]` | Palabras o frases que caen invertidas, sobre un bloque (sin importar mayúsculas, tildes ni signos). |
| `bpm` | `120` | Pulsos por minuto de tu música: cada palabra cae en un pulso (120 = una cada medio segundo). |
| `sound` | `true` | Si suena un golpe con cada palabra (más fuerte en las clave) y un whoosh al salir. |

**Consejos**

- Poné el bpm de tu tema y arrancá el elemento justo en un pulso: cada palabra cae en el siguiente. Para la duración, calculá palabras × 1800 ÷ bpm cuadros y sumale 30 para el cierre.
- Frases de 4 a 8 palabras cortas. Las palabras de dos o tres letras salen gigantes y le dan ritmo al conjunto.
- Resaltá una o dos palabras: el bloque invertido marca el golpe fuerte de la frase.

**Código:** [`src/elements/kinetic/WordSlam.tsx`](../../src/elements/kinetic/WordSlam.tsx) · exporta `WordSlam`, `wordSlamEntry`

```bash
npx remotion render src/index.ts kin-word-slam out/kin-word-slam.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"text":"Cada palabra cae en el golpe"}}'
```

> **Pedíselo a Claude:** Sumá **Palabras que golpean** (`kin-word-slam`) de Clapy como escena después de la intro, con `text` = "Cada palabra cae en el golpe". Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="kin-justified"></a>

### Bloque justificado

`kin-justified` · 4 s · paleta de muestra `crema-tinta` · sonido: swoosh, hit, tick, whoosh

![Bloque justificado en 16:9, 9:16 y 1:1](../previews/kin-justified.jpg)

La frase se parte en líneas y cada una se agranda o se achica hasta ocupar el mismo ancho: un bloque justificado de tamaños distintos. Las líneas entran desde lados alternados, el bloque hace un zigzag al ritmo y sale.

![Secuencia de Bloque justificado](../previews/kin-justified.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Hacé que tus ideas ocupen todo el espacio"` | La frase. Las líneas se arman solas para que el bloque llene el cuadro: frases de 5 a 10 palabras quedan mejor. |
| `highlight` | `["ideas"]` | Palabras o frases cuya línea se vuelve una banda invertida en el golpe del zigzag. |
| `font` | `"mixed"` | Tipografía: mixed (alterna Anton y Unbounded, línea por línea), condensed (todo Anton) o display (todo Unbounded). |
| `bpm` | `120` | Pulsos por minuto: las líneas entran cada medio pulso y el zigzag cae en los pulsos siguientes. |
| `sound` | `true` | Si suena un swoosh por línea, un golpe en el zigzag y un whoosh al salir. |

**Consejos**

- Las palabras cortas juntas en una línea salen enormes y las líneas largas salen chicas: ese contraste es la gracia. Probá cambiar el orden de las palabras.
- En vertical el bloque se arma con más líneas y más grandes; en horizontal queda un bloque compacto en el centro.
- Resaltá una sola palabra: su línea se invierte en el golpe y se vuelve el centro del bloque.

**Código:** [`src/elements/kinetic/Justified.tsx`](../../src/elements/kinetic/Justified.tsx) · exporta `Justified`, `justifiedEntry`

```bash
npx remotion render src/index.ts kin-justified out/kin-justified.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta","props":{"font":"mixed"}}'
```

> **Pedíselo a Claude:** Sumá **Bloque justificado** (`kin-justified`) de Clapy como escena después de la intro, con `font` = "mixed". Formato vertical 1080 y paleta `crema-tinta`.

---

<a id="kin-scramble"></a>

### Decodificado

`kin-scramble` · 5 s · paleta de muestra `cian-negro` · sonido: glitch, tick, pop

![Decodificado en 16:9, 9:16 y 1:1](../previews/kin-scramble.jpg)

Los caracteres giran entre signos al azar y se fijan de izquierda a derecha detrás de una barra que escanea, con una etiqueta, un porcentaje y esquinas de visor. Para revelar un nombre, un dato o un mensaje con aire tech.

![Secuencia de Decodificado](../previews/kin-scramble.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Señal recibida"` | El texto que se decodifica (va en mayúsculas). Usá \n para forzar un salto de línea. |
| `label` | `"Transmisión 07"` | Etiqueta chica arriba, en mono, con una luz que titila. Vacío para ocultarla junto con el porcentaje. |
| `font` | `"mono"` | Tipografía: mono (JetBrains Mono, de ancho fijo) o display (Unbounded). |
| `bpm` | `120` | Pulsos por minuto: los caracteres se fijan en semicorcheas del pulso (o más rápido si el texto es largo). |
| `sound` | `true` | Si suenan el glitch al aparecer, un tic por carácter fijado y un pop al terminar. |

**Consejos**

- Textos de 8 a 30 caracteres: con más, los caracteres se fijan más rápido para entrar en el tiempo.
- En mono el texto no se mueve mientras gira; en display cada signo al azar tiene otro ancho y vibra más.
- Combina con fondos de grilla o puntos (bg-dots, bg-grid-floor) para un look de interfaz.

**Código:** [`src/elements/kinetic/Scramble.tsx`](../../src/elements/kinetic/Scramble.tsx) · exporta `Scramble`, `scrambleEntry`

```bash
npx remotion render src/index.ts kin-scramble out/kin-scramble.mp4 --props='{"preset":"vertical-1080","palette":"cian-negro","props":{"text":"Señal recibida"}}'
```

> **Pedíselo a Claude:** Sumá **Decodificado** (`kin-scramble`) de Clapy como escena después de la intro, con `text` = "Señal recibida". Formato vertical 1080 y paleta `cian-negro`.

---

<a id="kin-wave"></a>

### Ola de letras

`kin-wave` · 4 s · paleta de muestra `menta-tinta` · sonido: swish-up, tick, pop, swoosh

![Ola de letras en 16:9, 9:16 y 1:1](../previews/kin-wave.jpg)

Las letras surfean una onda que avanza (suben, se inclinan y crecen en las crestas) sobre una línea que ondula, con un reflejo abajo. Después el agua se calma y todo queda en una línea quieta.

![Secuencia de Ola de letras](../previews/kin-wave.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Subite a la ola"` | El texto (va en mayúsculas). En horizontal queda en una línea si entra grande; si no, se parte en dos o tres. |
| `font` | `"display"` | Tipografía: display (Unbounded, ancha y redonda) o condensed (Anton). |
| `beats` | `3` | Pulsos que las letras van sobre la ola antes de calmarse. |
| `bpm` | `120` | Pulsos por minuto: la onda tarda dos pulsos en pasar y suena un tic en cada pulso. |
| `sound` | `true` | Si suenan el barrido de entrada, un tic por pulso, un pop al calmarse y un swoosh al salir. |

**Consejos**

- Textos de 8 a 18 letras: menos letras no dibujan la onda y con más quedan chicas.
- En paletas de varios colores las letras surfean con los acentos y se vuelven del color de la tinta al calmarse.
- Subí beats para una ola más larga; sumá 15 cuadros de duración por cada pulso extra (a 120 bpm).

**Código:** [`src/elements/kinetic/Wave.tsx`](../../src/elements/kinetic/Wave.tsx) · exporta `Wave`, `waveEntry`

```bash
npx remotion render src/index.ts kin-wave out/kin-wave.mp4 --props='{"preset":"vertical-1080","palette":"menta-tinta","props":{"text":"Subite a la ola"}}'
```

> **Pedíselo a Claude:** Sumá **Ola de letras** (`kin-wave`) de Clapy como escena después de la intro, con `text` = "Subite a la ola". Formato vertical 1080 y paleta `menta-tinta`.

---

<a id="kin-rotator"></a>

### Palabra que rota

`kin-rotator` · 5 s · paleta de muestra `azul-blanco` · sonido: pop, swoosh, click

![Palabra que rota en 16:9, 9:16 y 1:1](../previews/kin-rotator.jpg)

Un comienzo fijo y una palabra que va cambiando en un carrusel vertical dentro de una caja de color que se estira o se encoge para cada palabra. Para «Hacemos videos / marcas / ideas», listas de servicios o beneficios.

![Secuencia de Palabra que rota](../previews/kin-rotator.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `prefix` | `"Hacemos"` | Texto fijo antes de la palabra que rota. Vacío para mostrar solo la caja. |
| `words` | `["videos","marcas","ideas","ruido"]` | Las palabras que se turnan en la caja, en orden. La última queda hasta el final. |
| `beatsPerWord` | `2` | Pulsos que se queda cada palabra (2 = un segundo a 120 bpm). |
| `bpm` | `120` | Pulsos por minuto: cada palabra nueva cae justo en un pulso. |
| `sound` | `true` | Si suenan un pop al abrir la caja, un swoosh y un clic por cambio y un swoosh al cerrar. |

**Consejos**

- Palabras de largo parecido se ven más prolijas, pero la caja se adapta igual a una corta y a una larga.
- En horizontal el comienzo y la caja van en una línea y el conjunto se recentra con cada palabra; en vertical se apilan.
- Calculá la duración: palabras × beatsPerWord × 1800 ÷ bpm cuadros, más medio segundo al final.

**Código:** [`src/elements/kinetic/Rotator.tsx`](../../src/elements/kinetic/Rotator.tsx) · exporta `Rotator`, `rotatorEntry`

```bash
npx remotion render src/index.ts kin-rotator out/kin-rotator.mp4 --props='{"preset":"vertical-1080","palette":"azul-blanco","props":{"prefix":"Hacemos"}}'
```

> **Pedíselo a Claude:** Sumá **Palabra que rota** (`kin-rotator`) de Clapy como escena después de la intro, con `prefix` = "Hacemos". Formato vertical 1080 y paleta `azul-blanco`.

---

<a id="kin-orbit"></a>

### Texto en órbita

`kin-orbit` · 5 s · paleta de muestra `violeta-crema` · sonido: swish-up, hit, tick, whoosh

![Texto en órbita en 16:9, 9:16 y 1:1](../previews/kin-orbit.jpg)

Dos anillos de texto que giran en sentidos opuestos alrededor de una palabra o un número grande, avanzando un paso en cada pulso, con una luna que corre entre los anillos. Para sellos, firmas de marca y aperturas.

![Secuencia de Texto en órbita](../previews/kin-orbit.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `center` | `"Sol"` | Palabra o número del centro, en condensada mayúscula. Corto es mejor: de 1 a 5 caracteres. |
| `outer` | `"Estudio de diseño y movimiento"` | Frase del anillo de afuera. Se repite las veces que entre para cerrar el círculo, con un punto entre repeticiones. |
| `inner` | `"Desde 2016"` | Frase del anillo de adentro, en mono, que gira al revés. |
| `bpm` | `120` | Pulsos por minuto: los anillos avanzan un paso en cada pulso y el centro late. |
| `sound` | `true` | Si suenan el barrido de entrada, el golpe del centro, un tic por pulso y un whoosh al salir. |

**Consejos**

- Frases de 15 a 35 letras en el anillo de afuera: si es muy larga, la letra se achica para que entre una vuelta.
- Funciona como sello en una esquina: escalalo con un contenedor y dejalo girar sobre tu video.
- Un número en el centro (24, 100, 2026) queda tan bien como una palabra corta.

**Código:** [`src/elements/kinetic/Orbit.tsx`](../../src/elements/kinetic/Orbit.tsx) · exporta `Orbit`, `orbitEntry`

```bash
npx remotion render src/index.ts kin-orbit out/kin-orbit.mp4 --props='{"preset":"vertical-1080","palette":"violeta-crema","props":{"center":"Sol"}}'
```

> **Pedíselo a Claude:** Sumá **Texto en órbita** (`kin-orbit`) de Clapy como escena después de la intro, con `center` = "Sol". Formato vertical 1080 y paleta `violeta-crema`.

---

<a id="kin-stretch"></a>

### Estirar y soltar

`kin-stretch` · 4 s · paleta de muestra `rosa-negro` · sonido: swish-up, pop, hit, swoosh

![Estirar y soltar en 16:9, 9:16 y 1:1](../previews/kin-stretch.jpg)

Letras altas y condensadas que nacen aplastadas, se estiran como un resorte y rebotan en cascada en cada pulso sobre una línea que se hunde bajo su peso; al final se aplastan contra el piso y desaparecen.

![Secuencia de Estirar y soltar](../previews/kin-stretch.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Elástico"` | La palabra o frase corta (va en mayúsculas). En vertical las palabras se apilan. |
| `bounces` | `3` | Cascadas de rebote después de la entrada, una por pulso (0 para que solo entre y salga). |
| `bpm` | `120` | Pulsos por minuto: cada cascada de rebote arranca en un pulso. |
| `sound` | `true` | Si suenan el barrido de entrada, pops con las letras, un golpe por cascada y un swoosh al salir. |

**Consejos**

- Una o dos palabras de 5 a 10 letras: las condensadas altas son las que mejor se estiran.
- Las cascadas van una de izquierda a derecha y la siguiente al revés: con tres rebotes se arma un vaivén.
- Ideal para marcas juguetonas, deportes o productos que se doblan, saltan o rebotan.

**Código:** [`src/elements/kinetic/Stretch.tsx`](../../src/elements/kinetic/Stretch.tsx) · exporta `Stretch`, `stretchEntry`

```bash
npx remotion render src/index.ts kin-stretch out/kin-stretch.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro","props":{"text":"Elástico"}}'
```

> **Pedíselo a Claude:** Sumá **Estirar y soltar** (`kin-stretch`) de Clapy como escena después de la intro, con `text` = "Elástico". Formato vertical 1080 y paleta `rosa-negro`.

---

<a id="kin-echo"></a>

### Eco

`kin-echo` · 4 s · paleta de muestra `neon` · sonido: whoosh, swoosh, click, hit

![Eco en 16:9, 9:16 y 1:1](../previews/kin-echo.jpg)

Una palabra sólida se mueve al ritmo y la siguen copias caladas con retraso, como un resorte: en cada aterrizaje la pila se estira y se vuelve a juntar en una extrusión prolija. En paletas multicolor el eco es un arcoíris.

![Secuencia de Eco](../previews/kin-echo.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Eco"` | La palabra (va en mayúsculas). Cortas quedan mejor; en vertical se apilan si hay varias. |
| `copies` | `8` | Cantidad de copias caladas detrás de la palabra (de 1 a 14). |
| `bpm` | `120` | Pulsos por minuto: la palabra aterriza en cada pulso en un lugar nuevo. |
| `sound` | `true` | Si suenan el whoosh de entrada, un swoosh por movimiento, clics al aterrizar, un golpe al quedarse y un whoosh al salir. |

**Consejos**

- Palabras de 3 a 8 letras: el eco se lee mejor cuando la palabra es grande.
- Con 4 a 6 copias queda sutil; con 10 a 14, el rastro se vuelve el protagonista.
- En neon o cinetica cada copia toma un acento: usala para música electrónica o gaming.

**Código:** [`src/elements/kinetic/Echo.tsx`](../../src/elements/kinetic/Echo.tsx) · exporta `Echo`, `echoEntry`

```bash
npx remotion render src/index.ts kin-echo out/kin-echo.mp4 --props='{"preset":"vertical-1080","palette":"neon","props":{"text":"Eco"}}'
```

> **Pedíselo a Claude:** Sumá **Eco** (`kin-echo`) de Clapy como escena después de la intro, con `text` = "Eco". Formato vertical 1080 y paleta `neon`.

---

<a id="kin-poster-grid"></a>

### Afiche suizo

`kin-poster-grid` · 5,5 s · paleta de muestra `rojo-negro` · sonido: tick, hit, swoosh, click, pop, whoosh

![Afiche suizo en 16:9, 9:16 y 1:1](../previews/kin-poster-grid.jpg)

Un afiche de estilo suizo que se arma solo: se dibuja la grilla, y al ritmo caen en sus celdas un número enorme, el título, una regla gruesa, etiquetas chicas y un círculo de color. Después todo viaja a una segunda composición y sale.

![Secuencia de Afiche suizo](../previews/kin-poster-grid.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `number` | `"26"` | El número grande (una fecha, una edición, un precio). De 1 a 4 cifras queda enorme; también acepta letras. |
| `title` | `"Ciclo de afiches"` | El título, en mayúsculas. Se parte en renglones solo y se achica para entrar en su celda. |
| `labels` | `["Estudio Sol","Sala 3","Viernes 21 h"]` | Etiquetas chicas numeradas (hasta 4): lugar, hora, autor. Cortas se leen mejor. |
| `bpm` | `120` | Pulsos por minuto: cada pieza cae en un pulso y el cambio de composición también. |
| `sound` | `true` | Si suenan un golpe con el número, clics y tics con cada pieza, un pop con el círculo y un swoosh al reacomodarse. |

**Consejos**

- Ideal para anunciar una fecha o una edición: el número manda y el resto acompaña.
- Con un bpm más lento dale más duración: el armado ocupa unos 6 pulsos y medio antes de salir.
- En paletas multicolor el círculo, la regla y los índices toman acentos distintos.

**Código:** [`src/elements/kinetic/PosterGrid.tsx`](../../src/elements/kinetic/PosterGrid.tsx) · exporta `PosterGrid`, `posterGridEntry`

```bash
npx remotion render src/index.ts kin-poster-grid out/kin-poster-grid.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"number":"26"}}'
```

> **Pedíselo a Claude:** Sumá **Afiche suizo** (`kin-poster-grid`) de Clapy como escena después de la intro, con `number` = "26". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="kin-tunnel"></a>

### Túnel de palabras

`kin-tunnel` · 6 s · paleta de muestra `cinetica` · sonido: swish-up, tick, whoosh, hit

![Túnel de palabras en 16:9, 9:16 y 1:1](../previews/kin-tunnel.jpg)

Viajás por un túnel de marcos: cada palabra viene desde el fondo, calada y tenue, se rellena al llegar frente a cámara en el pulso y después pasa a través de la cámara. La siguiente ya viene detrás.

![Secuencia de Túnel de palabras](../previews/kin-tunnel.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Más rápido que la luz"` | La frase. Va una palabra por vez, en mayúsculas; las cortas se ven enormes. |
| `beatsPerWord` | `2` | Pulsos que cada palabra se queda frente a cámara (de 1 a 4). |
| `bpm` | `120` | Pulsos por minuto: cada palabra aterriza en un pulso. |
| `sound` | `true` | Si suenan un tic al llegar cada palabra, un whoosh al pasar por la cámara y un golpe con la última. |

**Consejos**

- Calculá la duración: palabras × pulsos por palabra × 1800 ÷ bpm cuadros, y sumale unos 40. Si no entra, se acelera sola.
- Con 1 pulso por palabra queda frenético; con 2 o 3 se lee tranquilo.
- En cinetica, neon o aura cada palabra y cada marco toman un acento distinto.

**Código:** [`src/elements/kinetic/Tunnel.tsx`](../../src/elements/kinetic/Tunnel.tsx) · exporta `Tunnel`, `tunnelEntry`

```bash
npx remotion render src/index.ts kin-tunnel out/kin-tunnel.mp4 --props='{"preset":"vertical-1080","palette":"cinetica","props":{"text":"Más rápido que la luz"}}'
```

> **Pedíselo a Claude:** Sumá **Túnel de palabras** (`kin-tunnel`) de Clapy como escena después de la intro, con `text` = "Más rápido que la luz". Formato vertical 1080 y paleta `cinetica`.

---

<a id="kin-slices"></a>

### Rebanadas

`kin-slices` · 4 s · paleta de muestra `lima-negro` · sonido: whoosh, swoosh, impact, tick, whoosh-reverse

![Rebanadas en 16:9, 9:16 y 1:1](../previews/kin-slices.jpg)

Una palabra enorme cortada en tiras horizontales que entran disparadas desde lados alternados, frenan casi alineadas y en el pulso se juntan de golpe. Después, cada tanto, una tira da un tirón.

![Secuencia de Rebanadas](../previews/kin-slices.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Precisión"` | La palabra (va en mayúsculas). Una o dos palabras; en vertical se apilan. |
| `subtitle` | `"Cada corte cuenta"` | Renglón chico debajo, en mono. Dejalo vacío para ocultarlo. |
| `slices` | `4` | En cuántas tiras se corta la palabra (de 3 a 5). |
| `bpm` | `120` | Pulsos por minuto: las tiras se juntan en el segundo pulso y los tirones caen cada dos. |
| `sound` | `true` | Si suenan el whoosh de entrada, el golpe al juntarse, un tic con el subtítulo y el whoosh de salida. |

**Consejos**

- Funciona mejor con una palabra de 5 a 10 letras: las tiras se leen como un solo bloque.
- Con 3 tiras el golpe es más contundente; con 5 se ve más mecánico.
- En paletas multicolor cada tira entra con un acento y se vuelve tinta al juntarse.

**Código:** [`src/elements/kinetic/Slices.tsx`](../../src/elements/kinetic/Slices.tsx) · exporta `Slices`, `slicesEntry`

```bash
npx remotion render src/index.ts kin-slices out/kin-slices.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"text":"Precisión"}}'
```

> **Pedíselo a Claude:** Sumá **Rebanadas** (`kin-slices`) de Clapy como escena después de la intro, con `text` = "Precisión". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="kin-beat-lyrics"></a>

### Letra al ritmo

`kin-beat-lyrics` · 5,5 s · paleta de muestra `naranja-tinta` · sonido: tick, hit

![Letra al ritmo en 16:9, 9:16 y 1:1](../previews/kin-beat-lyrics.jpg)

Video de letra: cada frase se arma palabra por palabra en el pulso, mezclando tamaños, pesos y fuentes; las palabras clave caen grandes sobre un bloque. Cada frase se ubica distinto y le deja lugar a la siguiente.

![Secuencia de Letra al ritmo](../previews/kin-beat-lyrics.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `lines` | `["Bajá la luz","subí el ritmo","que la noche brille"]` | Las frases, una por renglón. Cada una se arma sola y se va antes de la siguiente. |
| `highlight` | `["ritmo","brille"]` | Palabras que caen grandes sobre un bloque de color (una por frase queda mejor). |
| `wordsPerBeat` | `2` | Cuántas palabras entran por pulso: 1, 2 o 4. |
| `bpm` | `120` | Pulsos por minuto de la canción: las palabras caen en el pulso y en sus mitades. |
| `sound` | `true` | Si suena un tic con cada palabra y un golpe con las destacadas. |

**Consejos**

- Poné el bpm de tu canción y arrancá el elemento justo en un pulso: todo cae a tiempo.
- Cada frase dura sus palabras ÷ palabras por pulso, redondeado, más un pulso de respiro.
- Las palabras de hasta 3 letras (la, el, que) se apilan chiquitas al costado de la siguiente.

**Código:** [`src/elements/kinetic/BeatLyrics.tsx`](../../src/elements/kinetic/BeatLyrics.tsx) · exporta `BeatLyrics`, `beatLyricsEntry`

```bash
npx remotion render src/index.ts kin-beat-lyrics out/kin-beat-lyrics.mp4 --props='{"preset":"vertical-1080","palette":"naranja-tinta"}'
```

> **Pedíselo a Claude:** Sumá **Letra al ritmo** (`kin-beat-lyrics`) de Clapy como escena después de la intro. Formato vertical 1080 y paleta `naranja-tinta`.

---

<a id="kin-flip-words"></a>

### Rolodex 3D

`kin-flip-words` · 5 s · paleta de muestra `blanco-negro` · sonido: whoosh, click, whoosh-reverse

![Rolodex 3D en 16:9, 9:16 y 1:1](../previews/kin-flip-words.jpg)

Las palabras están en las caras de un tambor que gira sobre el eje X: en cada pulso da un giro con un clic, como un rolodex, y se ven las caras de arriba y de abajo en perspectiva. Tiene ranura, etiqueta y contador.

![Secuencia de Rolodex 3D](../previews/kin-flip-words.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `label` | `"Hoy toca"` | Texto chico arriba del tambor. Dejalo vacío para ocultarlo. |
| `words` | `["Diseñar","Animar","Probar","Lanzar"]` | Las palabras del tambor, en orden (van en mayúsculas). Todas comparten el tamaño de la más larga. |
| `beatsPerWord` | `2` | Pulsos que se queda cada palabra antes del siguiente giro. |
| `bpm` | `120` | Pulsos por minuto: cada giro hace clic justo en el pulso. |
| `sound` | `true` | Si suenan el whoosh al entrar y salir y un clic en cada giro. |

**Consejos**

- Palabras de largo parecido quedan mejor: el tamaño lo marca la más larga.
- Calculá la duración: palabras × pulsos por palabra × 1800 ÷ bpm cuadros, y sumale unos 40.
- Con 1 pulso por palabra queda una ruleta rápida; con 2 o más se lee cada una.

**Código:** [`src/elements/kinetic/FlipWords.tsx`](../../src/elements/kinetic/FlipWords.tsx) · exporta `FlipWords`, `flipWordsEntry`

```bash
npx remotion render src/index.ts kin-flip-words out/kin-flip-words.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro","props":{"label":"Hoy toca"}}'
```

> **Pedíselo a Claude:** Sumá **Rolodex 3D** (`kin-flip-words`) de Clapy como escena después de la intro, con `label` = "Hoy toca". Formato vertical 1080 y paleta `blanco-negro`.

---

<a id="kin-fill"></a>

### Relleno líquido

`kin-fill` · 4 s · paleta de muestra `aura` · sonido: swish-up, pop, hit, whoosh-reverse

![Relleno líquido en 16:9, 9:16 y 1:1](../previews/kin-fill.jpg)

Una palabra enorme, solo contorno, se llena de líquido desde abajo: sube un escalón por pulso, con la superficie ondulada que se agita en cada subida y burbujas adentro de las letras. Llena queda sólida, con un golpe, y al final se vacía.

![Secuencia de Relleno líquido](../previews/kin-fill.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Energía"` | La palabra (va en mayúsculas). Una o dos palabras cortas quedan mejor. |
| `steps` | `4` | En cuántos pulsos se llena (de 1 a 8): sube un escalón por pulso. |
| `bpm` | `120` | Pulsos por minuto: el líquido sube en cada pulso. |
| `sound` | `true` | Si suenan un pop en cada subida, un golpe al llenarse y un whoosh al vaciarse. |

**Consejos**

- Sirve como barra de carga con onda: una palabra que se llena al ritmo.
- Con más pasos (6 a 8) dale más duración: cada paso es un pulso.
- En aura, cinetica o neon el líquido toma dos acentos, uno por ola.

**Código:** [`src/elements/kinetic/Fill.tsx`](../../src/elements/kinetic/Fill.tsx) · exporta `Fill`, `fillEntry`

```bash
npx remotion render src/index.ts kin-fill out/kin-fill.mp4 --props='{"preset":"vertical-1080","palette":"aura","props":{"text":"Energía"}}'
```

> **Pedíselo a Claude:** Sumá **Relleno líquido** (`kin-fill`) de Clapy como escena después de la intro, con `text` = "Energía". Formato vertical 1080 y paleta `aura`.

---

<a id="kin-video-type"></a>

### Video dentro del texto

`kin-video-type` · 5 s · paleta de muestra `crema-tinta` · sonido: swish-up, tick, whoosh, hit

![Video dentro del texto en 16:9, 9:16 y 1:1](../previews/kin-video-type.jpg)

Una palabra gigante hace de ventana: el video (children) solo se ve adentro de las letras, que crecen al ritmo y respiran en cada pulso. Al final la cámara se mete por el palo más grueso de una letra hasta que el video llena el cuadro.

![Secuencia de Video dentro del texto](../previews/kin-video-type.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"Mirá"` | La palabra ventana (va en mayúsculas). Corta y gruesa deja ver más video: de 3 a 7 letras. |
| `subtitle` | `"Reel de Estudio Sol"` | Renglón chico debajo de la palabra; se va antes del zoom. Vacío para ocultarlo. |
| `bpm` | `120` | Pulsos por minuto: las letras crecen en medios pulsos y la palabra late en cada pulso. |
| `sound` | `true` | Si suenan la subida de las letras, un tic con el subtítulo, el whoosh del zoom y un golpe al llenar el cuadro. |

**Consejos**

- Poné tu video como children: <VideoType text="Mirá">…tu video…</VideoType>. En la vitrina se ve una cámara de prueba.
- El zoom termina 26 cuadros antes del final: encadená tu video a pantalla completa justo después.
- Palabras de letras gruesas y pocas (MIRÁ, VER, HOY) muestran más video que las largas.

**Código:** [`src/elements/kinetic/VideoType.tsx`](../../src/elements/kinetic/VideoType.tsx) · exporta `VideoType`, `videoTypeEntry`

```bash
npx remotion render src/index.ts kin-video-type out/kin-video-type.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta","props":{"text":"Mirá"}}'
```

> **Pedíselo a Claude:** Sumá **Video dentro del texto** (`kin-video-type`) de Clapy como escena después de la intro, con `text` = "Mirá". Formato vertical 1080 y paleta `crema-tinta`.

---
