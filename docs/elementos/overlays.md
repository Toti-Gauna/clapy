<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Overlays

Lo que va encima del video: lower thirds, avisos, tarjetas, señaladores y barras.

[← Catálogo](README.md) · 13 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Etiqueta](#ov-tag) | `ov-tag` | 3 s | pop |
| [Lower third](#ov-lower-third) | `ov-lower-third` | 4 s | swoosh, swish-up, pop |
| [Notificaciones (toasts)](#ov-toast) | `ov-toast` | 5 s | pop |
| [Tarjeta de info](#ov-card) | `ov-card` | 4 s | pop, swoosh |
| [Señalador](#ov-callout) | `ov-callout` | 4 s | swoosh, pop |
| [Barra de progreso con capítulos](#ov-progress) | `ov-progress` | 5 s | swoosh, tick |
| [Rótulo de capítulo](#ov-chapter) | `ov-chapter` | 4 s | whoosh, swoosh |
| [Checklist](#ov-checklist) | `ov-checklist` | 5 s | swish-up, tick, ding |
| [Usuario (@handle)](#ov-handle) | `ov-handle` | 4 s | pop, swoosh |
| [Sticker giratorio](#ov-sticker) | `ov-sticker` | 4 s | pop, sparkle, swoosh |
| [Visor de cámara (REC)](#ov-rec-frame) | `ov-rec-frame` | 5 s | click, tick |
| [Píldoras de datos](#ov-stat-pill) | `ov-stat-pill` | 4 s | pop |
| [Cursor con clics](#ov-cursor-click) | `ov-cursor-click` | 5,5 s | click |

---

<a id="ov-tag"></a>

### Etiqueta

`ov-tag` · 3 s · paleta de muestra `amarillo-negro` · sonido: pop

![Etiqueta en 16:9, 9:16 y 1:1](../previews/ov-tag.jpg)

Una píldora corta (EN VIVO, NUEVO, DEMO) que entra desde el costado y se va sola. Es el elemento de referencia de cómo se arma un elemento de Clapy.

![Secuencia de Etiqueta](../previews/ov-tag.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `text` | `"En vivo"` | Texto de la etiqueta (corto, se muestra en mayúsculas). |
| `position` | `"top-left"` | Esquina: top-left, top-right, bottom-left o bottom-right. Siempre dentro del área segura. |
| `hold` | `60` | Cuadros que queda quieta antes de irse. |
| `sound` | `true` | Si suena un «pop» al entrar. |

**Código:** [`src/elements/overlays/Tag.tsx`](../../src/elements/overlays/Tag.tsx) · exporta `Tag`, `tagEntry`

```bash
npx remotion render src/index.ts ov-tag out/ov-tag.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"text":"En vivo"}}'
```

> **Pedíselo a Claude:** Sumá **Etiqueta** (`ov-tag`) de Clapy en el segundo 5, con `text` = "En vivo". Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="ov-lower-third"></a>

### Lower third

`ov-lower-third` · 4 s · paleta de muestra `azul-blanco` · sonido: swoosh, swish-up, pop

![Lower third en 16:9, 9:16 y 1:1](../previews/ov-lower-third.jpg)

Nombre y cargo en el tercio inferior, en cuatro estilos (sólido, línea, vidrio y etiqueta): las barras entran barriendo y el texto sube desde una máscara. Abajo a la izquierda en horizontal y centrado sobre la zona segura en vertical.

![Secuencia de Lower third](../previews/ov-lower-third.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `name` | `"Martina Sol"` | Nombre de la persona. Si es largo, la letra se achica para que entre. |
| `role` | `"Directora creativa"` | Cargo, empresa o descripción corta. Vacío para mostrar solo el nombre. |
| `style` | `"solido"` | solido (barras de color), linea (panel con una línea de acento), vidrio (panel esmerilado con avatar de iniciales) o etiqueta (rótulos inclinados tipo sticker). |
| `sound` | `true` | Si suena al entrar y al salir. |

**Consejos**

- Mostralo la primera vez que aparece cada persona, unos 3 a 4 segundos: después ya no hace falta.
- vidrio queda muy bien sobre footage con mucho detalle; solido y etiqueta funcionan sobre cualquier cosa.
- No lo combines con subtítulos en el mismo momento: los dos compiten por la parte de abajo del cuadro.

**Código:** [`src/elements/overlays/LowerThird.tsx`](../../src/elements/overlays/LowerThird.tsx) · exporta `LowerThird`, `lowerThirdEntry`

```bash
npx remotion render src/index.ts ov-lower-third out/ov-lower-third.mp4 --props='{"preset":"vertical-1080","palette":"azul-blanco","props":{"name":"Martina Sol"}}'
```

> **Pedíselo a Claude:** Sumá **Lower third** (`ov-lower-third`) de Clapy en el segundo 5, con `name` = "Martina Sol". Formato vertical 1080 y paleta `azul-blanco`.

---

<a id="ov-toast"></a>

### Notificaciones (toasts)

`ov-toast` · 5 s · paleta de muestra `aura` · sonido: pop

![Notificaciones (toasts) en 16:9, 9:16 y 1:1](../previews/ov-toast.jpg)

Avisos tipo app con un ícono que se dibuja, título y texto: entran deslizando, se apilan de a tres como máximo y se van solos. Abajo al centro quedan perfectos como títulos sobre grabaciones de pantalla.

![Secuencia de Notificaciones (toasts)](../previews/ov-toast.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `toasts` | `[{"icon":"check","title":"Proyecto guardado","body":"Todos lo…` | Lista de avisos { icon, title, body }. Íconos: check, info, bell, star, bolt, heart, play, link, pin, at, chat, camera, globe, music, user, arrow-up, arrow-down. Con body vacío queda un aviso de una línea. |
| `position` | `"bottom-center"` | bottom-center (abajo al centro, el nuevo empuja a los anteriores hacia arriba) o top-right (arriba a la derecha, como las notificaciones del sistema). |
| `every` | `30` | Cuadros entre un aviso y el siguiente. |
| `hold` | `72` | Cuadros que queda cada aviso antes de irse (el cuarto empuja afuera al primero). |
| `sound` | `true` | Si suena un «pop» con cada aviso. |

**Consejos**

- Para tutoriales usalos como títulos de paso: un aviso de una línea («Paso 2 · Elegí la plantilla») abajo al centro.
- Dejá cada aviso al menos 2 segundos (hold 60) para que se alcance a leer el cuerpo.
- Arriba a la derecha imitan una notificación real del sistema: ideal para «te llegó un mensaje» en una historia.

**Código:** [`src/elements/overlays/Toast.tsx`](../../src/elements/overlays/Toast.tsx) · exporta `Toast`, `toastEntry`

```bash
npx remotion render src/index.ts ov-toast out/ov-toast.mp4 --props='{"preset":"vertical-1080","palette":"aura","props":{"position":"bottom-center"}}'
```

> **Pedíselo a Claude:** Sumá **Notificaciones (toasts)** (`ov-toast`) de Clapy en el segundo 5, con `position` = "bottom-center". Formato vertical 1080 y paleta `aura`.

---

<a id="ov-card"></a>

### Tarjeta de info

`ov-card` · 4 s · paleta de muestra `menta-tinta` · sonido: pop, swoosh

![Tarjeta de info en 16:9, 9:16 y 1:1](../previews/ov-card.jpg)

Una tarjeta compacta con ícono, título y subtítulo que aparece con un pop en una esquina y se va sola. Para mencionar una herramienta, un sitio, una canción o dónde encontrar algo.

![Secuencia de Tarjeta de info](../previews/ov-card.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `title` | `"Streaming"` | Título de la tarjeta (una línea; si es largo termina en «…»). |
| `subtitle` | `"la plataforma de ejemplo"` | Línea chica debajo. Vacío para no mostrarla. |
| `icon` | `"play"` | Ícono que se dibuja: check, info, bell, star, bolt, heart, play, link, pin, at, chat, camera, globe, music, user, arrow-up o arrow-down. |
| `position` | `"top-right"` | Esquina del área segura: top-left, top-right, bottom-left o bottom-right. En vertical las de abajo suben sobre los botones de la app. |
| `arrow` | `true` | Si muestra una flechita a la derecha, como un enlace. |
| `sound` | `true` | Si suena un «pop» al entrar y un swoosh al salir. |

**Consejos**

- Ponela del lado contrario a la cara o al foco de la toma para no tapar nada.
- Título de una o dos palabras y subtítulo corto: se lee en el segundo que dura el pop.
- Para varias menciones seguidas usá ov-toast, que apila los avisos.

**Código:** [`src/elements/overlays/Card.tsx`](../../src/elements/overlays/Card.tsx) · exporta `Card`, `cardEntry`

```bash
npx remotion render src/index.ts ov-card out/ov-card.mp4 --props='{"preset":"vertical-1080","palette":"menta-tinta","props":{"title":"Streaming"}}'
```

> **Pedíselo a Claude:** Sumá **Tarjeta de info** (`ov-card`) de Clapy en el segundo 5, con `title` = "Streaming". Formato vertical 1080 y paleta `menta-tinta`.

---

<a id="ov-callout"></a>

### Señalador

`ov-callout` · 4 s · paleta de muestra `amarillo-negro` · sonido: swoosh, pop

![Señalador en 16:9, 9:16 y 1:1](../previews/ov-callout.jpg)

Resalta una zona de una grabación de pantalla con un círculo o un rectángulo que se dibuja, oscurece el resto si querés y señala con una línea hasta una etiqueta. Para mostrar dónde hacer clic.

![Secuencia de Señalador](../previews/ov-callout.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `target` | `{"x":0.052,"y":0.385,"w":0.135,"h":0.075}` | Zona a resaltar en fracciones del cuadro: { x, y, w, h } de 0 a 1 (x e y son la esquina de arriba a la izquierda). |
| `shape` | `"rectangulo"` | Forma del resaltado: circulo (elipse) o rectangulo (con esquinas redondeadas). |
| `label` | `"Hacé clic acá"` | Texto de la etiqueta. Si no entra, la letra se achica. |
| `side` | `"auto"` | Lado de la etiqueta: auto (el que tenga más lugar), left o right. |
| `dim` | `true` | Si oscurece todo menos la zona resaltada (efecto reflector). |
| `sound` | `true` | Si suena un swoosh al dibujarse y un «pop» con la etiqueta. |

**Consejos**

- Medí la zona sobre un cuadro de tu grabación: x = izquierda / ancho, y = arriba / alto.
- Con dim el ojo va directo al lugar; sin dim queda más liviano para varias marcas seguidas.
- Combinalo con ov-cursor-click: primero señalás, después el cursor hace clic.

**Código:** [`src/elements/overlays/Callout.tsx`](../../src/elements/overlays/Callout.tsx) · exporta `Callout`, `calloutEntry`

```bash
npx remotion render src/index.ts ov-callout out/ov-callout.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"shape":"rectangulo"}}'
```

> **Pedíselo a Claude:** Sumá **Señalador** (`ov-callout`) de Clapy en el segundo 5, con `shape` = "rectangulo". Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="ov-progress"></a>

### Barra de progreso con capítulos

`ov-progress` · 5 s · paleta de muestra `cian-negro` · sonido: swoosh, tick

![Barra de progreso con capítulos en 16:9, 9:16 y 1:1](../previews/ov-progress.jpg)

Una barra que se llena durante todo el video, partida en capítulos: el tramo actual se engrosa y una etiqueta lo sigue con el número y el nombre del capítulo. Arriba o abajo, dentro de la zona segura.

![Secuencia de Barra de progreso con capítulos](../previews/ov-progress.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `chapters` | `[{"title":"Intro","at":0},{"title":"El problema","at":1.1},{"…` | Lista de capítulos { title, at }: at es el segundo en que empieza cada uno, contado desde el inicio del elemento. El primero siempre arranca en 0. |
| `position` | `"bottom"` | top (arriba) o bottom (abajo). La barra ocupa todo el ancho de la zona segura. |
| `label` | `true` | Si muestra la etiqueta con el número y el nombre del capítulo actual. |
| `sound` | `true` | Si suena un tic en cada cambio de capítulo. |

**Consejos**

- Poné el elemento durante todo el video (en una Sequence del largo total): la barra se llena con la duración del elemento.
- Con 3 a 6 capítulos se lee mejor; más que eso y los tramos quedan muy cortos.
- En verticales usá position bottom: queda arriba de la zona de botones de la app.

**Código:** [`src/elements/overlays/Progress.tsx`](../../src/elements/overlays/Progress.tsx) · exporta `ProgressBar`, `progressEntry`

```bash
npx remotion render src/index.ts ov-progress out/ov-progress.mp4 --props='{"preset":"vertical-1080","palette":"cian-negro","props":{"position":"bottom"}}'
```

> **Pedíselo a Claude:** Sumá **Barra de progreso con capítulos** (`ov-progress`) de Clapy en el segundo 5, con `position` = "bottom". Formato vertical 1080 y paleta `cian-negro`.

---

<a id="ov-chapter"></a>

### Rótulo de capítulo

`ov-chapter` · 4 s · paleta de muestra `naranja-tinta` · sonido: whoosh, swoosh

![Rótulo de capítulo en 16:9, 9:16 y 1:1](../previews/ov-chapter.jpg)

Dos franjas barren desde la izquierda (la segunda tapa a la primera), sube el número grande y después el título. Para separar partes de un video largo sin cortar la imagen.

![Secuencia de Rótulo de capítulo](../previews/ov-chapter.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `number` | `"02"` | Número grande (02, 3, IV...). Vacío para no mostrarlo. |
| `kicker` | `"Capítulo"` | Texto chico sobre el título (Capítulo, Parte, Paso...). Vacío para no mostrarlo. |
| `title` | `"Cómo planear el rodaje"` | Nombre del capítulo. Usa hasta dos líneas; si es más largo, se achica. |
| `sound` | `true` | Si suena al entrar y al salir. |

**Consejos**

- Dejalo 3 a 4 segundos: lo justo para leer el título sin frenar el ritmo.
- Títulos cortos (2 a 5 palabras) lucen más; el número ya da la idea de orden.
- Usá el mismo rótulo en todos los capítulos del video para que se sienta como una serie.

**Código:** [`src/elements/overlays/Chapter.tsx`](../../src/elements/overlays/Chapter.tsx) · exporta `ChapterCard`, `chapterEntry`

```bash
npx remotion render src/index.ts ov-chapter out/ov-chapter.mp4 --props='{"preset":"vertical-1080","palette":"naranja-tinta","props":{"number":"02"}}'
```

> **Pedíselo a Claude:** Sumá **Rótulo de capítulo** (`ov-chapter`) de Clapy en el segundo 5, con `number` = "02". Formato vertical 1080 y paleta `naranja-tinta`.

---

<a id="ov-checklist"></a>

### Checklist

`ov-checklist` · 5 s · paleta de muestra `crema-tinta` · sonido: swish-up, tick, ding

![Checklist en 16:9, 9:16 y 1:1](../previews/ov-checklist.jpg)

Un panel con una lista que se va tildando de a un ítem: la casilla se llena con un rebote y el tilde se dibuja, con un tic por ítem y un «ding» al completar.

![Secuencia de Checklist](../previews/ov-checklist.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `title` | `"Antes de publicar"` | Título del panel. Vacío para mostrar solo la lista. |
| `items` | `["Guion aprobado","Voz grabada","Edición con Clapy","Miniatur…` | Ítems de la lista, en orden. Cada uno usa hasta dos líneas. |
| `every` | `16` | Cuadros entre un tilde y el siguiente (16 ≈ medio segundo). |
| `sound` | `true` | Si suena un tic con cada tilde y un «ding» al final. |

**Consejos**

- Con 3 a 5 ítems cortos se lee de un vistazo; si son más, partilo en dos paneles.
- Sincronizá every con la voz: que cada tilde caiga cuando lo nombrás.
- En horizontal queda a la izquierda, centrado en alto: dejá a la persona del lado derecho del cuadro.

**Código:** [`src/elements/overlays/Checklist.tsx`](../../src/elements/overlays/Checklist.tsx) · exporta `Checklist`, `checklistEntry`

```bash
npx remotion render src/index.ts ov-checklist out/ov-checklist.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta","props":{"title":"Antes de publicar"}}'
```

> **Pedíselo a Claude:** Sumá **Checklist** (`ov-checklist`) de Clapy en el segundo 5, con `title` = "Antes de publicar". Formato vertical 1080 y paleta `crema-tinta`.

---

<a id="ov-handle"></a>

### Usuario (@handle)

`ov-handle` · 4 s · paleta de muestra `rosa-negro` · sonido: pop, swoosh

![Usuario (@handle) en 16:9, 9:16 y 1:1](../previews/ov-handle.jpg)

Una píldora con «@usuario»: el círculo del ícono aparece con un pop, la píldora se desenrolla con el nombre y al final se vuelve a enrollar. Íconos genéricos, sin logos de marcas.

![Secuencia de Usuario (@handle)](../previews/ov-handle.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `handle` | `"@tu.usuario"` | Nombre de usuario o cuenta, tal cual se muestra (por ejemplo @tu.usuario). |
| `icon` | `"at"` | Ícono del círculo: at, user, camera, play, globe, music, chat, link, heart, star, bell, bolt, info, check, pin, arrow-up o arrow-down. |
| `position` | `"bottom-left"` | Esquina de la zona segura: top-left, top-right, bottom-left o bottom-right. |
| `sound` | `true` | Si suena al aparecer y al irse. |

**Consejos**

- Usá el ícono genérico que mejor cuente la red (camera para fotos, play para videos, music para audio): nada de logos de marcas.
- Abajo a la izquierda no compite con la cara; en verticales arriba a la izquierda también queda limpio.
- Si mostrás varias cuentas, encadená un elemento por cuenta en vez de apilarlas.

**Código:** [`src/elements/overlays/Handle.tsx`](../../src/elements/overlays/Handle.tsx) · exporta `Handle`, `handleEntry`

```bash
npx remotion render src/index.ts ov-handle out/ov-handle.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro","props":{"handle":"@tu.usuario"}}'
```

> **Pedíselo a Claude:** Sumá **Usuario (@handle)** (`ov-handle`) de Clapy en el segundo 5, con `handle` = "@tu.usuario". Formato vertical 1080 y paleta `rosa-negro`.

---

<a id="ov-sticker"></a>

### Sticker giratorio

`ov-sticker` · 4 s · paleta de muestra `neon` · sonido: pop, sparkle, swoosh

![Sticker giratorio en 16:9, 9:16 y 1:1](../previews/ov-sticker.jpg)

Un sello redondo con borde festoneado: una frase gira alrededor y una palabra grande queda fija en el centro. Entra con un pop con rebote y unos destellos.

![Secuencia de Sticker giratorio](../previews/ov-sticker.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `label` | `"Nuevo"` | Palabra del centro (Nuevo, Gratis, -30 %...). Se achica sola si es larga; ideal hasta 6 letras. |
| `ring` | `"Recién salido"` | Frase que gira alrededor; se repite hasta cerrar el círculo. |
| `position` | `"top-right"` | Esquina de la zona segura (top-left, top-right, bottom-left, bottom-right) o center. |
| `spin` | `40` | Grados por segundo del giro (40 es tranquilo; negativo gira al revés; 0 lo deja quieto). |
| `sound` | `true` | Si suena el pop y los destellos al entrar. |

**Consejos**

- Una palabra corta en el centro y una frase de 2 a 4 palabras alrededor: así se lee aunque gire.
- Ponelo en una esquina que no tape la cara ni el producto.
- spin bajo (20 a 45) se ve elegante; muy rápido distrae.

**Código:** [`src/elements/overlays/Sticker.tsx`](../../src/elements/overlays/Sticker.tsx) · exporta `Sticker`, `stickerEntry`

```bash
npx remotion render src/index.ts ov-sticker out/ov-sticker.mp4 --props='{"preset":"vertical-1080","palette":"neon","props":{"label":"Nuevo"}}'
```

> **Pedíselo a Claude:** Sumá **Sticker giratorio** (`ov-sticker`) de Clapy en el segundo 5, con `label` = "Nuevo". Formato vertical 1080 y paleta `neon`.

---

<a id="ov-rec-frame"></a>

### Visor de cámara (REC)

`ov-rec-frame` · 5 s · paleta de muestra `rojo-negro` · sonido: click, tick

![Visor de cámara (REC) en 16:9, 9:16 y 1:1](../previews/ov-rec-frame.jpg)

Interfaz de cámara sobre la imagen: esquinas, punto de REC que titila, código de tiempo corriendo, batería, vúmetro y un recuadro de foco que busca y engancha. Con grilla de tercios opcional.

![Secuencia de Visor de cámara (REC)](../previews/ov-rec-frame.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `label` | `"REC"` | Texto junto al punto que titila (REC, EN VIVO...). |
| `info` | `"4K · 30 FPS"` | Datos técnicos arriba a la derecha. Vacío para mostrar solo la batería. |
| `timecode` | `754` | Segundo en el que arranca el código de tiempo (754 = 00:12:34). |
| `battery` | `75` | Nivel de batería de 0 a 100; con 20 o menos titila. |
| `grid` | `false` | Si muestra la grilla de tercios. |
| `focus` | `{"x":0.5,"y":0.4}` | Centro del recuadro de foco en fracciones del cuadro ({ x: 0.5, y: 0.4 } = sobre la cara de alguien centrado). |
| `sound` | `true` | Si suena el clic de grabar y el tic del foco. |

**Consejos**

- Ideal para un detrás de escena o un vlog: da sensación de «esto se está grabando ahora».
- Con grid en true ayuda a explicar encuadre y regla de tercios.
- Con paletas rojas el punto de REC queda clásico; con otras toma el color de acento.

**Código:** [`src/elements/overlays/RecFrame.tsx`](../../src/elements/overlays/RecFrame.tsx) · exporta `RecFrame`, `recFrameEntry`

```bash
npx remotion render src/index.ts ov-rec-frame out/ov-rec-frame.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"label":"REC"}}'
```

> **Pedíselo a Claude:** Sumá **Visor de cámara (REC)** (`ov-rec-frame`) de Clapy en el segundo 5, con `label` = "REC". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="ov-stat-pill"></a>

### Píldoras de datos

`ov-stat-pill` · 4 s · paleta de muestra `lima-negro` · sonido: pop

![Píldoras de datos en 16:9, 9:16 y 1:1](../previews/ov-stat-pill.jpg)

Datos cortos en píldoras («↑ 32 % · conversión») que entran de a una con un resorte mientras la cifra cuenta hacia arriba. La flecha de tendencia se dibuja sola.

![Secuencia de Píldoras de datos](../previews/ov-stat-pill.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `stats` | `[{"value":"32 %","label":"conversión","trend":"up"},{"value":…` | Lista de datos { value, label, trend }. value se muestra tal cual y su número cuenta desde 0 (acepta 1.250, 3,5 o 1,2 M). trend: up, down o none (sin flecha). |
| `position` | `"bottom-left"` | Esquina de la zona segura: top-left, top-right, bottom-left o bottom-right. |
| `every` | `10` | Cuadros entre una píldora y la siguiente. |
| `sound` | `true` | Si suena un pop con cada píldora. |

**Consejos**

- Hasta 3 píldoras se leen bien de un vistazo; si tenés más, partilas en dos momentos.
- Escribí el valor como querés que se lea al final: el conteo respeta los separadores y el sufijo.
- Arriba a la derecha queda bien sobre una grabación de pantalla; abajo a la izquierda, sobre cámara.

**Código:** [`src/elements/overlays/StatPill.tsx`](../../src/elements/overlays/StatPill.tsx) · exporta `StatPills`, `statPillEntry`

```bash
npx remotion render src/index.ts ov-stat-pill out/ov-stat-pill.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"position":"bottom-left"}}'
```

> **Pedíselo a Claude:** Sumá **Píldoras de datos** (`ov-stat-pill`) de Clapy en el segundo 5, con `position` = "bottom-left". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="ov-cursor-click"></a>

### Cursor con clics

`ov-cursor-click` · 5,5 s · paleta de muestra `violeta-crema` · sonido: click

![Cursor con clics en 16:9, 9:16 y 1:1](../previews/ov-cursor-click.jpg)

Un cursor que viaja en curvas suaves hasta cada punto y hace clic: se hunde, sale una onda y suena el clic. Cada clic puede mostrar una etiqueta. Para tutoriales sobre grabaciones de pantalla.

![Secuencia de Cursor con clics](../previews/ov-cursor-click.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `targets` | `[{"x":0.2,"y":0.6,"label":"Abrir"},{"x":0.8,"y":0.6,"label":"…` | Lista de clics { x, y, label }: x e y van de 0 a 1 (fracción del ancho y del alto del cuadro). label es una etiqueta opcional que aparece después del clic. |
| `cursor` | `"flecha"` | flecha (puntero clásico) o mano (dedo índice). |
| `sound` | `true` | Si suena un clic en cada punto. |

**Consejos**

- Para ubicar los puntos, pausá la grabación y medí: x = posición horizontal / ancho, y = posición vertical / alto.
- Cada clic usa poco más de un segundo; si tenés muchos, alargá la duración del elemento.
- Si tu grabación ya muestra el cursor real, usá este solo para remarcar los clics importantes.

**Código:** [`src/elements/overlays/CursorClick.tsx`](../../src/elements/overlays/CursorClick.tsx) · exporta `CursorClick`, `cursorClickEntry`

```bash
npx remotion render src/index.ts ov-cursor-click out/ov-cursor-click.mp4 --props='{"preset":"vertical-1080","palette":"violeta-crema","props":{"cursor":"flecha"}}'
```

> **Pedíselo a Claude:** Sumá **Cursor con clics** (`ov-cursor-click`) de Clapy en el segundo 5, con `cursor` = "flecha". Formato vertical 1080 y paleta `violeta-crema`.

---
