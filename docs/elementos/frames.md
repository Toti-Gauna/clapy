<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Marcos y layouts

Cómo mostrar grabaciones: dispositivos, pantalla partida, cámara en burbuja, recortes.

[← Catálogo](README.md) · 9 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Recorte de grabación con bandas](#fr-screen-letterbox) | `fr-screen-letterbox` | 5 s | whoosh, pop |
| [Ventana de navegador flotante](#fr-browser-window) | `fr-browser-window` | 5 s | whoosh, type, swoosh |
| [Celular con titular](#fr-device-phone) | `fr-device-phone` | 5 s | whoosh, pop, swoosh |
| [Notebook](#fr-device-laptop) | `fr-device-laptop` | 5 s | whoosh, click, swish-up |
| [Tele con pie](#fr-device-tv) | `fr-device-tv` | 5 s | whoosh, glitch, whoosh-reverse |
| [Pantalla partida: antes y después](#fr-split-screen) | `fr-split-screen` | 5 s | whoosh, pop, swoosh |
| [Cámara en burbuja (PiP)](#fr-pip) | `fr-pip` | 5 s | pop, swish-up |
| [Collage en grilla](#fr-grid-collage) | `fr-grid-collage` | 5 s | pop, tick |
| [Pila de fotos instantáneas](#fr-polaroid-stack) | `fr-polaroid-stack` | 6 s | shutter, whoosh |

---

<a id="fr-screen-letterbox"></a>

### Recorte de grabación con bandas

`fr-screen-letterbox` · 5 s · paleta de muestra `azul-blanco` · sonido: whoosh, pop

![Recorte de grabación con bandas en 16:9, 9:16 y 1:1](../previews/fr-screen-letterbox.jpg)

Recorta la barra del navegador y la barra de tareas de una grabación de pantalla, la deja a todo el ancho (sin zoom) y la centra sobre bandas lisas, con lugar para un título abajo.

![Secuencia de Recorte de grabación con bandas](../previews/fr-screen-letterbox.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `cropTop` | `0.112` | Parte de arriba que se recorta, como fracción del alto de la grabación (0,112 = 11,2 %: la barra del navegador). |
| `cropBottom` | `0.062` | Parte de abajo que se recorta, como fracción del alto (0,062 = la barra de tareas). |
| `title` | `"Mirá cómo se arma en dos minutos"` | Texto del aviso que aparece en la banda de abajo. Vacío: sin aviso y la grabación queda centrada. |
| `bandStyle` | `"plain"` | Estilo de las bandas: plain (lisas), ink (del color de la tinta), dots (puntos) o tape (cinta de peligro en los bordes). |
| `aspect` | `1.7778` | Proporción de la grabación original (16:9 = 1,7778). |
| `intro` | `true` | Si arranca con la grabación entera y las bandas se cierran. Apagalo para que el recorte esté desde el cuadro 0. |
| `titleAt` | `30` | Cuadro en el que entra el aviso. |
| `titleHold` | `84` | Cuadros que queda el aviso antes de irse. |
| `sound` | `true` | Si suena un «whoosh» al cerrarse las bandas y un «pop» con el aviso. |

**Consejos**

- Pasale tu grabación como hijo: <ScreenLetterbox cropTop={0.11} cropBottom={0.06}><OffthreadVideo src={…} /></ScreenLetterbox>. Medí la barra del navegador en tu captura y dividila por el alto total.
- Con título, la banda de abajo se agranda lo justo para que el aviso quede dentro del área segura; sin título, la grabación queda centrada.
- En vertical la grabación queda chica: sumale un título grande arriba o usá fr-device-phone si el contenido es de celular.

**Código:** [`src/elements/frames/ScreenLetterbox.tsx`](../../src/elements/frames/ScreenLetterbox.tsx) · exporta `ScreenLetterbox`, `screenLetterboxEntry`

```bash
npx remotion render src/index.ts fr-screen-letterbox out/fr-screen-letterbox.mp4 --props='{"preset":"vertical-1080","palette":"azul-blanco","props":{"title":"Mirá cómo se arma en dos minutos"}}'
```

> **Pedíselo a Claude:** Sumá **Recorte de grabación con bandas** (`fr-screen-letterbox`) de Clapy en el segundo 5, con `title` = "Mirá cómo se arma en dos minutos". Formato vertical 1080 y paleta `azul-blanco`.

---

<a id="fr-browser-window"></a>

### Ventana de navegador flotante

`fr-browser-window` · 5 s · paleta de muestra `violeta-crema` · sonido: whoosh, type, swoosh

![Ventana de navegador flotante en 16:9, 9:16 y 1:1](../previews/fr-browser-window.jpg)

Una ventana de navegador plana, con los tres puntos y la barra de direcciones que se escribe sola, que flota suave con tu contenido adentro. Ideal para mostrar una web o una app.

![Secuencia de Ventana de navegador flotante](../previews/fr-browser-window.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `url` | `"clapy.dev/demo"` | Dirección que se escribe en la barra (sin https://). |
| `float` | `1` | Cuánto flota la ventana: 0 la deja quieta, 1 es un vaivén suave. |
| `sound` | `true` | Si suena un «whoosh» al entrar, el tipeo de la dirección y un «swoosh» cuando carga la página. |

**Consejos**

- Pasale una grabación sin la barra del navegador (o recortada) como hijo: la ventana ya dibuja la suya.
- En vertical la ventana se hace angosta y alta: queda mejor con una web responsive o una captura de celular.
- Combina con un fondo animado de la categoría Fondos; la ventana es transparente alrededor.

**Código:** [`src/elements/frames/BrowserWindow.tsx`](../../src/elements/frames/BrowserWindow.tsx) · exporta `BrowserWindow`, `browserWindowEntry`

```bash
npx remotion render src/index.ts fr-browser-window out/fr-browser-window.mp4 --props='{"preset":"vertical-1080","palette":"violeta-crema","props":{"url":"clapy.dev/demo"}}'
```

> **Pedíselo a Claude:** Sumá **Ventana de navegador flotante** (`fr-browser-window`) de Clapy en el segundo 5, con `url` = "clapy.dev/demo". Formato vertical 1080 y paleta `violeta-crema`.

---

<a id="fr-device-phone"></a>

### Celular con titular

`fr-device-phone` · 5 s · paleta de muestra `rosa-negro` · sonido: whoosh, pop, swoosh

![Celular con titular en 16:9, 9:16 y 1:1](../previews/fr-device-phone.jpg)

Un celular genérico dibujado con formas (cuerpo redondeado, isla, botones) que entra girando con tu contenido en la pantalla. En horizontal va al lado de un titular; en vertical, centrado.

![Secuencia de Celular con titular](../previews/fr-device-phone.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `kicker` | `"Nuevo"` | Etiqueta corta arriba del título (vacía para ocultarla). |
| `title` | `"Tus videos, listos para el celular"` | Titular. Se corta en líneas y se ajusta solo; podés forzar cortes con \n. |
| `side` | `"right"` | Lado del celular en horizontal y cuadrado: right (titular a la izquierda) o left. |
| `sound` | `true` | Si suena un «whoosh» al entrar, un «pop» al prenderse la pantalla y un «swoosh» al salir. |

**Consejos**

- Ideal para mostrar un video vertical o una app: pasale tu grabación del celular como hijo y se recorta a la pantalla.
- Sin kicker ni título el celular queda solo y centrado, útil para superponerlo a otra escena.
- Se va solo al final de su Sequence: poné el Sequence del largo que quieras que se vea.

**Código:** [`src/elements/frames/DevicePhone.tsx`](../../src/elements/frames/DevicePhone.tsx) · exporta `PHONE_RATIO`, `PhoneMockup`, `DevicePhone`, `devicePhoneEntry`

```bash
npx remotion render src/index.ts fr-device-phone out/fr-device-phone.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro","props":{"kicker":"Nuevo"}}'
```

> **Pedíselo a Claude:** Sumá **Celular con titular** (`fr-device-phone`) de Clapy en el segundo 5, con `kicker` = "Nuevo". Formato vertical 1080 y paleta `rosa-negro`.

---

<a id="fr-device-laptop"></a>

### Notebook

`fr-device-laptop` · 5 s · paleta de muestra `lima-negro` · sonido: whoosh, click, swish-up

![Notebook en 16:9, 9:16 y 1:1](../previews/fr-device-laptop.jpg)

Una notebook genérica dibujada con formas: sube cerrada, abre la tapa en 3D y prende la pantalla con tu grabación adentro. Lleva un titular arriba.

![Secuencia de Notebook](../previews/fr-device-laptop.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `kicker` | `"Demo"` | Etiqueta corta arriba del título (vacía para ocultarla). |
| `title` | `"Todo el proyecto en una pantalla"` | Titular arriba de la notebook. Vacío: la notebook queda sola y más grande. |
| `sound` | `true` | Si suena un «whoosh» al entrar, un «click» al abrir y cerrar la tapa y un «swish» al prender la pantalla. |

**Consejos**

- La pantalla es 16:10: una grabación 16:9 entra entera con apenas un borde; si querés llenarla, usá objectFit: cover en tu video.
- Para una demo de software larga, poné la notebook en un Sequence corto de entrada y pasá después a la grabación a pantalla completa.

**Código:** [`src/elements/frames/DeviceLaptop.tsx`](../../src/elements/frames/DeviceLaptop.tsx) · exporta `LAPTOP_RATIO`, `LaptopMockup`, `DeviceLaptop`, `deviceLaptopEntry`

```bash
npx remotion render src/index.ts fr-device-laptop out/fr-device-laptop.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"kicker":"Demo"}}'
```

> **Pedíselo a Claude:** Sumá **Notebook** (`fr-device-laptop`) de Clapy en el segundo 5, con `kicker` = "Demo". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="fr-device-tv"></a>

### Tele con pie

`fr-device-tv` · 5 s · paleta de muestra `naranja-tinta` · sonido: whoosh, glitch, whoosh-reverse

![Tele con pie en 16:9, 9:16 y 1:1](../previews/fr-device-tv.jpg)

Un televisor o monitor genérico con pie, dibujado con formas, que se prende como un tubo viejo (una línea que se abre) con tu contenido y una etiqueta de canal. Lleva un titular al costado o arriba.

![Secuencia de Tele con pie](../previews/fr-device-tv.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `kicker` | `"Al aire"` | Etiqueta corta arriba del título (vacía para ocultarla). |
| `title` | `"Nuevo episodio todos los jueves"` | Titular: al lado del tele en horizontal, arriba en vertical y cuadrado. Vacío: el tele queda solo. |
| `channel` | `"Canal 1"` | Etiqueta en pantalla, arriba a la izquierda de la imagen (vacía para ocultarla). |
| `sound` | `true` | Si suena un «whoosh» al entrar, un «glitch» al prenderse y un «whoosh» invertido al apagarse. |

**Consejos**

- El encendido tipo tubo es ideal para presentar un clip «de archivo» o una entrevista.
- Usá channel para un dato corto (EN VIVO, CANAL 1, 1998); para textos largos, mejor un lower third de Overlays.

**Código:** [`src/elements/frames/DeviceTv.tsx`](../../src/elements/frames/DeviceTv.tsx) · exporta `TV_RATIO`, `TvMockup`, `DeviceTv`, `deviceTvEntry`

```bash
npx remotion render src/index.ts fr-device-tv out/fr-device-tv.mp4 --props='{"preset":"vertical-1080","palette":"naranja-tinta","props":{"kicker":"Al aire"}}'
```

> **Pedíselo a Claude:** Sumá **Tele con pie** (`fr-device-tv`) de Clapy en el segundo 5, con `kicker` = "Al aire". Formato vertical 1080 y paleta `naranja-tinta`.

---

<a id="fr-split-screen"></a>

### Pantalla partida: antes y después

`fr-split-screen` · 5 s · paleta de muestra `amarillo-negro` · sonido: whoosh, pop, swoosh

![Pantalla partida: antes y después en 16:9, 9:16 y 1:1](../previews/fr-split-screen.jpg)

Compara dos tomas: lado a lado en horizontal y una arriba de la otra en vertical, con etiquetas «Antes / Después» y una línea divisoria animada. En modo slider la línea barre de una toma a la otra.

![Secuencia de Pantalla partida: antes y después](../previews/fr-split-screen.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `labelA` | `"Antes"` | Etiqueta de la primera toma (vacía para ocultarla). |
| `labelB` | `"Después"` | Etiqueta de la segunda toma (vacía para ocultarla). |
| `mode` | `"split"` | split: dos mitades con la línea en el medio. slider: las dos tomas a pantalla completa y la línea barre de una a la otra (tienen que estar alineadas). |
| `sound` | `true` | Si suena un «whoosh» al entrar, un «pop» por etiqueta y un «swoosh» cuando barre el slider. |

**Consejos**

- Pasale dos hijos: el primero es «antes» y el segundo «después». <SplitScreen><Video1 /><Video2 /></SplitScreen>.
- El modo slider luce cuando las dos tomas están alineadas (la misma imagen con y sin corrección de color, o con y sin efecto).
- En vertical las tomas van una arriba de la otra: elegí encuadres horizontales para que no se recorten de más.

**Código:** [`src/elements/frames/SplitScreen.tsx`](../../src/elements/frames/SplitScreen.tsx) · exporta `SplitScreen`, `splitScreenEntry`

```bash
npx remotion render src/index.ts fr-split-screen out/fr-split-screen.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"labelA":"Antes"}}'
```

> **Pedíselo a Claude:** Sumá **Pantalla partida: antes y después** (`fr-split-screen`) de Clapy en el segundo 5, con `labelA` = "Antes". Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="fr-pip"></a>

### Cámara en burbuja (PiP)

`fr-pip` · 5 s · paleta de muestra `cian-negro` · sonido: pop, swish-up

![Cámara en burbuja (PiP) en 16:9, 9:16 y 1:1](../previews/fr-pip.jpg)

La grabación de pantalla a cuadro completo y tu cámara en una burbuja (círculo o rectángulo redondeado) en una esquina del área segura, con un aro de acento que se dibuja solo.

![Secuencia de Cámara en burbuja (PiP)](../previews/fr-pip.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `position` | `"bottom-right"` | Esquina de la burbuja: top-left, top-right, bottom-left o bottom-right (siempre dentro del área segura). |
| `shape` | `"circle"` | Forma de la burbuja: circle (círculo) o rounded (rectángulo redondeado). |
| `size` | `1` | Tamaño de la burbuja: 1 es el normal, 0,7 más chica, 1,3 más grande. |
| `sound` | `true` | Si suena un «pop» cuando aparece la burbuja y un «swish» con el aro. |

**Consejos**

- Pasale dos hijos: primero la pantalla y después la cámara. <Pip><OffthreadVideo src={pantalla} /><OffthreadVideo src={camara} /></Pip>.
- En vertical usá bottom-left o top-left: abajo a la derecha están los botones de TikTok y Reels (igual queda dentro del área segura).
- Para tutoriales largos, poné el Pip en un Sequence por bloque: la burbuja entra y sale sola en cada uno.

**Código:** [`src/elements/frames/Pip.tsx`](../../src/elements/frames/Pip.tsx) · exporta `Pip`, `pipEntry`

```bash
npx remotion render src/index.ts fr-pip out/fr-pip.mp4 --props='{"preset":"vertical-1080","palette":"cian-negro","props":{"position":"bottom-right"}}'
```

> **Pedíselo a Claude:** Sumá **Cámara en burbuja (PiP)** (`fr-pip`) de Clapy en el segundo 5, con `position` = "bottom-right". Formato vertical 1080 y paleta `cian-negro`.

---

<a id="fr-grid-collage"></a>

### Collage en grilla

`fr-grid-collage` · 5 s · paleta de muestra `cinetica` · sonido: pop, tick

![Collage en grilla en 16:9, 9:16 y 1:1](../previews/fr-grid-collage.jpg)

Una grilla de 2×2, 3×3 o 1×3 dentro del área segura que se adapta a la orientación. Las fichas aparecen escalonadas en diagonal, cada una con su toma, y se van en orden inverso.

![Secuencia de Collage en grilla](../previews/fr-grid-collage.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `layout` | `"2x2"` | Forma de la grilla: 2x2, 3x3 o 1x3 (fila en horizontal y cuadrado, columna en vertical). |
| `gap` | `18` | Separación entre fichas, en unidades (18 = 18 px en Full HD). |
| `labels` | `true` | Si cada ficha lleva un número chico (01, 02…). |
| `sound` | `true` | Si suena un «pop» con la primera ficha y un «tick» con cada diagonal. |

**Consejos**

- Cada hijo es una ficha; si pasás menos hijos que fichas, se repiten en orden.
- Para clips con texto o caras, 2x2 y 1x3 se leen mejor que 3x3, sobre todo en vertical.
- Si una toma está hecha para pantalla completa (como DemoScene), envolvela en Scaled para que se achique entera en vez de recortarse.

**Código:** [`src/elements/frames/GridCollage.tsx`](../../src/elements/frames/GridCollage.tsx) · exporta `gridGeometry`, `GridCollage`, `gridCollageEntry`

```bash
npx remotion render src/index.ts fr-grid-collage out/fr-grid-collage.mp4 --props='{"preset":"vertical-1080","palette":"cinetica","props":{"layout":"2x2"}}'
```

> **Pedíselo a Claude:** Sumá **Collage en grilla** (`fr-grid-collage`) de Clapy en el segundo 5, con `layout` = "2x2". Formato vertical 1080 y paleta `cinetica`.

---

<a id="fr-polaroid-stack"></a>

### Pila de fotos instantáneas

`fr-polaroid-stack` · 6 s · paleta de muestra `blanco-negro` · sonido: shutter, whoosh

![Pila de fotos instantáneas en 16:9, 9:16 y 1:1](../previews/fr-polaroid-stack.jpg)

Tarjetas tipo foto instantánea que caen una por una sobre una pila suelta, cada una con su inclinación y su epígrafe, y se revelan como película instantánea. Al final salen volando.

![Secuencia de Pila de fotos instantáneas](../previews/fr-polaroid-stack.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `captions` | `["Día 1","Rodaje","Edición","Estreno"]` | Un epígrafe por tarjeta (cortos, en mayúsculas). La cantidad de epígrafes define cuántas tarjetas hay. |
| `every` | `18` | Cuadros entre una tarjeta y la siguiente. |
| `sound` | `true` | Si suena un obturador de cámara cuando cae cada tarjeta y un «whoosh» al irse. |

**Consejos**

- Cada hijo es la foto de una tarjeta (un <Img>, un video o una escena); se recorta en cuadrado.
- Con 3 a 5 tarjetas queda una pila legible; con más, subí la duración o bajá every.
- Buen cierre para un detrás de escena o un resumen de proyecto.

**Código:** [`src/elements/frames/PolaroidStack.tsx`](../../src/elements/frames/PolaroidStack.tsx) · exporta `polaroidSize`, `PolaroidStack`, `polaroidStackEntry`

```bash
npx remotion render src/index.ts fr-polaroid-stack out/fr-polaroid-stack.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro"}'
```

> **Pedíselo a Claude:** Sumá **Pila de fotos instantáneas** (`fr-polaroid-stack`) de Clapy en el segundo 5. Formato vertical 1080 y paleta `blanco-negro`.

---
