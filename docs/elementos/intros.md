<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Intros

Aperturas: nombres, logos y títulos que se arman en los primeros segundos.

[← Catálogo](README.md) · 11 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Portal cinético](#intro-kinetic-gate) | `intro-kinetic-gate` | 4,5 s | pop, tick, swish-up, click, swoosh, whoosh, ding |
| [Golpe de afiche](#intro-duo-slam) | `intro-duo-slam` | 3,5 s | hit, impact, swoosh, click |
| [Revelado partido](#intro-split-reveal) | `intro-split-reveal` | 3,5 s | swoosh, whoosh, click, whoosh-reverse |
| [Cinta de peligro](#intro-stripes) | `intro-stripes` | 4 s | whoosh, hit, swoosh, pop |
| [Grilla de píxeles](#intro-grid-build) | `intro-grid-build` | 3,5 s | sparkle, riser, click, hit, type |
| [Cuenta regresiva](#intro-countdown) | `intro-countdown` | 4 s | tick, click, riser, impact |
| [Glitch](#intro-glitch) | `intro-glitch` | 3,5 s | glitch, type, shutter |
| [Terminal](#intro-terminal) | `intro-terminal` | 4,5 s | pop, type, click, tick, ding, swoosh |
| [Estallido de círculos](#intro-circle-burst) | `intro-circle-burst` | 3,5 s | pop, swish-up, impact, sparkle, whoosh-reverse |
| [Órbita de logo](#intro-logo-orbit) | `intro-logo-orbit` | 4 s | whoosh, riser, hit, pop, swoosh, whoosh-reverse |
| [Tipografía cinética](#intro-kinetic-type) | `intro-kinetic-type` | 4,8 s | hit, swoosh, click, swish-up, pop, ding |

---

<a id="intro-kinetic-gate"></a>

### Portal cinético

`intro-kinetic-gate` · 4,5 s · paleta de muestra `cinetica` · sonido: pop, tick, swish-up, click, swoosh, whoosh, ding

![Portal cinético en 16:9, 9:16 y 1:1](../previews/intro-kinetic-gate.jpg)

La intro insignia: una pelotita cae, rebota y se abre en círculos de color que escriben el monograma trazo a trazo; después el nombre se arma letra por letra con una línea en mono abajo.

![Secuencia de Portal cinético](../previews/intro-kinetic-gate.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `name` | `"Martina Sol"` | Nombre completo. La primera palabra va en el color principal y el resto en un acento (en paletas dúo, calado). |
| `subtitle` | `"Directora creativa"` | Línea chica en mono debajo del nombre (rol, canal o lema). Vacío para no mostrarla. |
| `monogram` | `"MS"` | Iniciales que se dibujan trazo a trazo (letras A–Z y números). Vacío usa las iniciales del nombre. Cada letra extra suma medio segundo. |
| `speed` | `1` | Velocidad: 1 es normal, 1.5 más rápido, 0.8 más pausado. Ajustá la duración del video en la misma proporción. |
| `sound` | `true` | Si suenan los rebotes, los barridos, las letras y el «ding» final. |

**Consejos**

- Pensada para abrir un video personal o de portfolio: en «cinetica» cada barrido cambia de color; en una paleta dúo alterna tinta y papel.
- Termina quieta con el nombre armado: cortá directo al contenido o encadená con una transición. Para cerrar con el mismo look usá «Firma» (outro-signature).
- Con monogramas de 1 o 2 letras queda más limpia; con 3 sumá 15 cuadros a la duración.

**Código:** [`src/elements/intros/KineticGate.tsx`](../../src/elements/intros/KineticGate.tsx) · exporta `layoutMonogram`, `MonoStrokes`, `useLockupLayout`, `dotPosition`, `lockupColors`, `Lockup`, `gateTimeline`, `KineticGate`, `kineticGateEntry`

```bash
npx remotion render src/index.ts intro-kinetic-gate out/intro-kinetic-gate.mp4 --props='{"preset":"vertical-1080","palette":"cinetica","props":{"name":"Martina Sol"}}'
```

> **Pedíselo a Claude:** Sumá **Portal cinético** (`intro-kinetic-gate`) de Clapy al principio del video, con `name` = "Martina Sol". Formato vertical 1080 y paleta `cinetica`.

---

<a id="intro-duo-slam"></a>

### Golpe de afiche

`intro-duo-slam` · 3,5 s · paleta de muestra `rojo-negro` · sonido: hit, impact, swoosh, click

![Golpe de afiche en 16:9, 9:16 y 1:1](../previews/intro-duo-slam.jpg)

Palabras enormes en tipografía condensada que caen de a una con destellos que invierten los colores, y una franja de rayas que barre la pantalla hasta dejar el título.

![Secuencia de Golpe de afiche](../previews/intro-duo-slam.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `words` | `["Menos","ruido.","Más","impacto."]` | Palabras que golpean una tras otra (de 2 a 6 funciona mejor; cortas pegan más). |
| `title` | `"Motion que pega"` | Título final, en mayúsculas condensadas. Se acomoda solo en una a tres líneas. |
| `subtitle` | `"Episodio 01"` | Línea chica en mono debajo del título; también aparece arriba a la derecha durante los golpes. |
| `sound` | `true` | Si suenan los golpes, el barrido de la franja y el cierre. |

**Consejos**

- Ideal para cortes rápidos, reels y aperturas con música fuerte: cada palabra dura 9 cuadros (0,3 s), así que ponela sobre el beat.
- En paletas dúo invierte papel y tinta en cada golpe; en multicolor recorre los acentos.
- Evitá frases largas en «words»: la gracia es una palabra por golpe.

**Código:** [`src/elements/intros/DuoSlam.tsx`](../../src/elements/intros/DuoSlam.tsx) · exporta `DuoSlam`, `duoSlamEntry`

```bash
npx remotion render src/index.ts intro-duo-slam out/intro-duo-slam.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"title":"Motion que pega"}}'
```

> **Pedíselo a Claude:** Sumá **Golpe de afiche** (`intro-duo-slam`) de Clapy al principio del video, con `title` = "Motion que pega". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="intro-split-reveal"></a>

### Revelado partido

`intro-split-reveal` · 3,5 s · paleta de muestra `azul-blanco` · sonido: swoosh, whoosh, click, whoosh-reverse

![Revelado partido en 16:9, 9:16 y 1:1](../previews/intro-split-reveal.jpg)

Cada renglón del título se parte en dos franjas: barras de color entran desde lados opuestos, lo tapan y se van destapando el texto, entre dos líneas finas.

![Secuencia de Revelado partido](../previews/intro-split-reveal.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `title` | `"Nueva temporada"` | Título. Se acomoda solo en una a tres líneas (más líneas en vertical). |
| `subtitle` | `"Capítulo 1 · El comienzo"` | Bajada debajo de la línea inferior. Vacío para no mostrarla. |
| `label` | `"Estreno"` | Etiqueta corta en mono arriba del título. Vacío para no mostrarla. |
| `sound` | `true` | Si suenan los barridos de las barras y la salida. |

**Consejos**

- Funciona como apertura de capítulo o de sección; con «cinetica» cada barra toma otro color.
- Sale sola en los últimos 16 cuadros: dejala entera y cortá al contenido.

**Código:** [`src/elements/intros/SplitReveal.tsx`](../../src/elements/intros/SplitReveal.tsx) · exporta `SplitReveal`, `splitRevealEntry`

```bash
npx remotion render src/index.ts intro-split-reveal out/intro-split-reveal.mp4 --props='{"preset":"vertical-1080","palette":"azul-blanco","props":{"title":"Nueva temporada"}}'
```

> **Pedíselo a Claude:** Sumá **Revelado partido** (`intro-split-reveal`) de Clapy al principio del video, con `title` = "Nueva temporada". Formato vertical 1080 y paleta `azul-blanco`.

---

<a id="intro-stripes"></a>

### Cinta de peligro

`intro-stripes` · 4 s · paleta de muestra `amarillo-negro` · sonido: whoosh, hit, swoosh, pop

![Cinta de peligro en 16:9, 9:16 y 1:1](../previews/intro-stripes.jpg)

Un telón de rayas diagonales, como cinta de obra, cruza la pantalla y deja el título enmarcado entre dos cintas con un cartelito; al final las rayas vuelven y se van para el otro lado.

![Secuencia de Cinta de peligro](../previews/intro-stripes.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `title` | `"Prohibido aburrirse"` | Título en mayúsculas condensadas (se acomoda en una a tres líneas). |
| `label` | `"Nuevo video"` | Cartel chico en mono sobre la cinta de arriba. Vacío para no mostrarlo. |
| `sound` | `true` | Si suenan los barridos del telón, el golpe del título y el cartel. |

**Consejos**

- Su paleta natural es «amarillo-negro»; en paletas multicolor las rayas usan el segundo acento.
- Sirve para avisos, «en construcción», reglas o advertencias con humor.
- Entra y sale sola: pegala antes del contenido sin transición extra.

**Código:** [`src/elements/intros/Stripes.tsx`](../../src/elements/intros/Stripes.tsx) · exporta `StripesIntro`, `stripesIntroEntry`

```bash
npx remotion render src/index.ts intro-stripes out/intro-stripes.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"title":"Prohibido aburrirse"}}'
```

> **Pedíselo a Claude:** Sumá **Cinta de peligro** (`intro-stripes`) de Clapy al principio del video, con `title` = "Prohibido aburrirse". Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="intro-grid-build"></a>

### Grilla de píxeles

`intro-grid-build` · 3,5 s · paleta de muestra `lima-negro` · sonido: sparkle, riser, click, hit, type

![Grilla de píxeles en 16:9, 9:16 y 1:1](../previews/intro-grid-build.jpg)

Una grilla binaria arma el título en píxeles gigantes con una ola de celdas y un cabezal que barre, y después los píxeles se resuelven en la tipografía real.

![Secuencia de Grilla de píxeles](../previews/intro-grid-build.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `title` | `"Hola"` | Texto que se arma en píxeles (letras, números y ¡!¿?.,:-). Corto queda mejor: de 2 a 8 letras. |
| `subtitle` | `"Bienvenidos al canal"` | Línea en mono que se escribe debajo cuando aparece la tipografía. Vacío para no mostrarla. |
| `sound` | `true` | Si suenan el brillo de las celdas, la subida, el «clic» de bloqueo y el golpe final. |

**Consejos**

- Ideal para canales de tecnología, juegos o datos. En paletas multicolor cada fila de píxeles toma un acento.
- Con títulos largos parte el texto en líneas; más de 10 letras por línea achica mucho los píxeles.

**Código:** [`src/elements/intros/GridBuild.tsx`](../../src/elements/intros/GridBuild.tsx) · exporta `GridBuild`, `gridBuildEntry`

```bash
npx remotion render src/index.ts intro-grid-build out/intro-grid-build.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"title":"Hola"}}'
```

> **Pedíselo a Claude:** Sumá **Grilla de píxeles** (`intro-grid-build`) de Clapy al principio del video, con `title` = "Hola". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="intro-countdown"></a>

### Cuenta regresiva

`intro-countdown` · 4 s · paleta de muestra `crema-tinta` · sonido: tick, click, riser, impact

![Cuenta regresiva en 16:9, 9:16 y 1:1](../previews/intro-countdown.jpg)

Cuenta 3-2-1 de película: un anillo barre el dial, las marcas se encienden a su paso y cada número entra con un golpe; termina en un destello que deja el título.

![Secuencia de Cuenta regresiva](../previews/intro-countdown.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `from` | `3` | Desde qué número cuenta (1 a 9). Cada número dura 24 cuadros; sumá 24 cuadros a la duración por cada número extra. |
| `title` | `"Empezamos"` | Título que aparece después del destello. |
| `subtitle` | `"En vivo desde el estudio"` | Línea en mono debajo del título. Vacío para no mostrarla. |
| `sound` | `true` | Si suenan los ticks de cada número, la subida y el golpe final. |

**Consejos**

- Perfecta antes de un vivo, un lanzamiento o un reto. Con «crema-tinta» parece un líder de película.
- En paletas dúo el fondo se invierte en cada número; en multicolor recorre los acentos.

**Código:** [`src/elements/intros/Countdown.tsx`](../../src/elements/intros/Countdown.tsx) · exporta `Countdown`, `countdownEntry`

```bash
npx remotion render src/index.ts intro-countdown out/intro-countdown.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta","props":{"title":"Empezamos"}}'
```

> **Pedíselo a Claude:** Sumá **Cuenta regresiva** (`intro-countdown`) de Clapy al principio del video, con `title` = "Empezamos". Formato vertical 1080 y paleta `crema-tinta`.

---

<a id="intro-glitch"></a>

### Glitch

`intro-glitch` · 3,5 s · paleta de muestra `neon` · sonido: glitch, type, shutter

![Glitch en 16:9, 9:16 y 1:1](../previews/intro-glitch.jpg)

Título con falla digital: franjas desplazadas, copias corridas de color, líneas de barrido y bloques que titilan hasta que todo se acomoda; se apaga como un televisor viejo.

![Secuencia de Glitch](../previews/intro-glitch.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `title` | `"Señal recuperada"` | Título en mayúsculas condensadas (una a tres líneas). |
| `subtitle` | `"Transmisión 01"` | Línea en mono que se escribe debajo, con cursor. Vacío para no mostrarla. |
| `sound` | `true` | Si suenan los glitches, el tipeo y el apagado final. |

**Consejos**

- En paletas dúo las copias corridas se hacen con tinta y con papel (recortes), así que sigue funcionando en dos colores.
- Va muy bien en temas de tecnología, misterio o hackeo; combiná con «intro-terminal» para una serie.

**Código:** [`src/elements/intros/Glitch.tsx`](../../src/elements/intros/Glitch.tsx) · exporta `Glitch`, `glitchEntry`

```bash
npx remotion render src/index.ts intro-glitch out/intro-glitch.mp4 --props='{"preset":"vertical-1080","palette":"neon","props":{"title":"Señal recuperada"}}'
```

> **Pedíselo a Claude:** Sumá **Glitch** (`intro-glitch`) de Clapy al principio del video, con `title` = "Señal recuperada". Formato vertical 1080 y paleta `neon`.

---

<a id="intro-terminal"></a>

### Terminal

`intro-terminal` · 4,5 s · paleta de muestra `menta-tinta` · sonido: pop, type, click, tick, ding, swoosh

![Terminal en 16:9, 9:16 y 1:1](../previews/intro-terminal.jpg)

Una terminal escribe un comando, imprime su salida con estados y una barra de progreso, y después el título grande se tipea en mono con cursor de bloque.

![Secuencia de Terminal](../previews/intro-terminal.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `command` | `"npx clapy intro --estilo terminal"` | Comando que se tipea en la terminal (un carácter por cuadro). |
| `lines` | `["paleta cargada: menta-tinta","fuentes listas","16 efectos e…` | Líneas de salida; cada una aparece con [ok]. La última muestra un indicador girando hasta que termina la barra. |
| `title` | `"Hola, mundo"` | Título grande que se escribe en mono al final. |
| `subtitle` | `"// episodio 01: arrancamos"` | Comentario chico debajo del título. Vacío para no mostrarlo. |
| `sound` | `true` | Si suenan el tipeo, el enter, las líneas y el cierre. |

**Consejos**

- Para contenido de programación o tecnología. Mantené el comando en menos de 40 caracteres para que la letra no se achique.
- Si alargás el comando o sumás líneas, sumá cuadros a la duración: el título aparece después de la barra.

**Código:** [`src/elements/intros/Terminal.tsx`](../../src/elements/intros/Terminal.tsx) · exporta `Terminal`, `terminalEntry`

```bash
npx remotion render src/index.ts intro-terminal out/intro-terminal.mp4 --props='{"preset":"vertical-1080","palette":"menta-tinta","props":{"command":"npx clapy intro --estilo terminal"}}'
```

> **Pedíselo a Claude:** Sumá **Terminal** (`intro-terminal`) de Clapy al principio del video, con `command` = "npx clapy intro --estilo terminal". Formato vertical 1080 y paleta `menta-tinta`.

---

<a id="intro-circle-burst"></a>

### Estallido de círculos

`intro-circle-burst` · 3,5 s · paleta de muestra `aura` · sonido: pop, swish-up, impact, sparkle, whoosh-reverse

![Estallido de círculos en 16:9, 9:16 y 1:1](../previews/intro-circle-burst.jpg)

Un punto se junta y estalla en anillos concéntricos escalonados y partículas; un disco crece detrás y el título salta letra por letra con rebote, invirtiendo el color sobre el disco.

![Secuencia de Estallido de círculos](../previews/intro-circle-burst.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `title` | `"¡Bienvenidos!"` | Título que salta letra por letra (una a tres líneas). |
| `subtitle` | `"Temporada 2 · Episodio 1"` | Línea en mono debajo del disco. Vacío para no mostrarla. |
| `sound` | `true` | Si suenan el punto, el estallido, las chispas y la salida. |

**Consejos**

- Buena para festejos, anuncios y bienvenidas. En paletas multicolor cada anillo y partícula toma un acento.
- La parte del título que cae sobre el disco cambia de color sola, así se lee en cualquier paleta.

**Código:** [`src/elements/intros/CircleBurst.tsx`](../../src/elements/intros/CircleBurst.tsx) · exporta `CircleBurst`, `circleBurstEntry`

```bash
npx remotion render src/index.ts intro-circle-burst out/intro-circle-burst.mp4 --props='{"preset":"vertical-1080","palette":"aura","props":{"title":"¡Bienvenidos!"}}'
```

> **Pedíselo a Claude:** Sumá **Estallido de círculos** (`intro-circle-burst`) de Clapy al principio del video, con `title` = "¡Bienvenidos!". Formato vertical 1080 y paleta `aura`.

---

<a id="intro-logo-orbit"></a>

### Órbita de logo

`intro-logo-orbit` · 4 s · paleta de muestra `violeta-crema` · sonido: whoosh, riser, hit, pop, swoosh, whoosh-reverse

![Órbita de logo en 16:9, 9:16 y 1:1](../previews/intro-logo-orbit.jpg)

Tres puntos orbitan con estela, se cierran en espiral y chocan en el centro; salen convertidos en un logo geométrico (círculo, cuadrado y triángulo) y aparece el nombre de la marca.

![Secuencia de Órbita de logo](../previews/intro-logo-orbit.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `name` | `"Órbita"` | Nombre de la marca, al lado del logo en horizontal y debajo en vertical. |
| `tagline` | `"Estudio de motion"` | Bajada en mono debajo del nombre. Vacío para no mostrarla. |
| `sound` | `true` | Si suenan las órbitas, la subida, el choque, los «pop» de las formas y la salida. |

**Consejos**

- Para marcas, estudios o productos sin logo propio: el logo geométrico es neutro y toma los colores de la paleta.
- Con nombres largos el conjunto se achica solo para entrar en el área segura.

**Código:** [`src/elements/intros/LogoOrbit.tsx`](../../src/elements/intros/LogoOrbit.tsx) · exporta `LogoOrbit`, `logoOrbitEntry`

```bash
npx remotion render src/index.ts intro-logo-orbit out/intro-logo-orbit.mp4 --props='{"preset":"vertical-1080","palette":"violeta-crema","props":{"name":"Órbita"}}'
```

> **Pedíselo a Claude:** Sumá **Órbita de logo** (`intro-logo-orbit`) de Clapy al principio del video, con `name` = "Órbita". Formato vertical 1080 y paleta `violeta-crema`.

---

<a id="intro-kinetic-type"></a>

### Tipografía cinética

`intro-kinetic-type` · 4,8 s · paleta de muestra `rosa-negro` · sonido: hit, swoosh, click, swish-up, pop, ding

![Tipografía cinética en 16:9, 9:16 y 1:1](../previews/intro-kinetic-type.jpg)

Tres o cuatro frases cortas, cada una con su propio movimiento (golpe de escala, pila deslizante, giro y cascada de letras), mientras el fondo cambia de color entre frase y frase.

![Secuencia de Tipografía cinética](../previews/intro-kinetic-type.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `phrases` | `["Ideas","que se mueven","a tu ritmo","¡Arrancamos!"]` | Frases cortas, en orden. La última siempre cae en cascada; las demás rotan entre golpe de escala, pila (una palabra por línea) y giro. Funciona mejor con 3 o 4 frases de 1 a 3 palabras. |
| `sound` | `true` | Si suenan los golpes, los barridos y la caída de las letras. |

**Consejos**

- Las frases se reparten la duración: si sumás frases, alargá el video para que cada una respire.
- En la pila, la última palabra va resaltada en un bloque: poné ahí la palabra clave.
- Con paletas multicolor cada frase toma un acento distinto y aparece una franja de color delante de cada barrido.

**Código:** [`src/elements/intros/KineticType.tsx`](../../src/elements/intros/KineticType.tsx) · exporta `KineticType`, `kineticTypeEntry`

```bash
npx remotion render src/index.ts intro-kinetic-type out/intro-kinetic-type.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro"}'
```

> **Pedíselo a Claude:** Sumá **Tipografía cinética** (`intro-kinetic-type`) de Clapy al principio del video. Formato vertical 1080 y paleta `rosa-negro`.

---
