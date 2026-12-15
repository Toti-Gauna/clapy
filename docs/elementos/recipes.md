<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Recetas

Videos completos de ejemplo que combinan varios elementos.

[← Catálogo](README.md) · 6 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Presentación personal](#recipe-presentacion) | `recipe-presentacion` | 18,1 s | pop, tick, swish-up, click, swoosh, whoosh, ding, glitch, hit, whoosh-reverse |
| [Short con subtítulos](#recipe-short) | `recipe-short` | 15,3 s | pop, glitch, hit, sparkle, swoosh, tick, impact, click, ding |
| [Lanzamiento de producto](#recipe-lanzamiento) | `recipe-lanzamiento` | 16,9 s | tick, click, riser, impact, shutter, whoosh, swish-up, pop, ding, glitch, hit, swoosh |
| [Clip de podcast](#recipe-podcast) | `recipe-podcast` | 18,6 s | hit, swoosh, click, swish-up, pop, ding, whoosh-reverse, whoosh, tick, sparkle |
| [Tutorial paso a paso](#recipe-tutorial) | `recipe-tutorial` | 18,9 s | whoosh, tick, swoosh, type, click, swish-up, ding, whoosh-reverse, pop |
| [Showreel](#recipe-showreel) | `recipe-showreel` | 13,5 s | pop, tick, swish-up, click, swoosh, whoosh, ding, hit, impact, sparkle, riser, type, glitch |

---

<a id="recipe-presentacion"></a>

### Presentación personal

`recipe-presentacion` · 18,1 s · paleta de muestra `amarillo-negro` · sonido: pop, tick, swish-up, click, swoosh, whoosh, ding, glitch, hit, whoosh-reverse

![Presentación personal en 16:9, 9:16 y 1:1](../previews/recipe-presentacion.jpg)

Un video de presentación completo, como el de un portfolio: intro con tu nombre, tu cámara con lower third, una grabación de pantalla recortada con un aviso y la firma de cierre, con transiciones y música.

![Secuencia de Presentación personal](../previews/recipe-presentacion.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `name` | `"Martina Sol"` | Tu nombre: aparece en la intro, en el lower third y en la firma. |
| `role` | `"Directora creativa"` | Tu rol o profesión, debajo del nombre. |
| `monogram` | `"MS"` | Iniciales que se dibujan en la intro y en la firma (letras de la A a la Z). |
| `screenTitle` | `"Mirá cómo se arma en dos minutos"` | Texto del aviso que aparece sobre la grabación de pantalla. |
| `music` | `true` | Si suena la música de fondo (el ritmo de prueba; cambiala por la tuya en el código). |
| `sound` | `true` | Si suenan los efectos de las transiciones y los elementos. |

**Consejos**

- Para tu video real, cambiá `FakeCamera` por `<OffthreadVideo src={staticFile("media/camara.mp4")} />` y `FakeScreen` por tu grabación.
- Las escenas se superponen durante cada transición: la duración total es la suma de las escenas menos las transiciones.
- Probala en vertical: las mismas escenas se reacomodan solas para Reels y Shorts.

**Código:** [`src/elements/recipes/Presentacion.tsx`](../../src/elements/recipes/Presentacion.tsx) · exporta `Presentacion`, `presentacionEntry`

```bash
npx remotion render src/index.ts recipe-presentacion out/recipe-presentacion.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"name":"Martina Sol"}}'
```

> **Pedíselo a Claude:** Armá mi video con la receta **Presentación personal** (`recipe-presentacion`) de Clapy, con `name` = "Martina Sol", con mis archivos de `public/media` en lugar de los ejemplos. Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="recipe-short"></a>

### Short con subtítulos

`recipe-short` · 15,3 s · paleta de muestra `lima-negro` · sonido: pop, glitch, hit, sparkle, swoosh, tick, impact, click, ding

![Short con subtítulos en 16:9, 9:16 y 1:1](../previews/recipe-short.jpg)

Un short vertical de 15 segundos: gancho que salta palabra por palabra, cámara con subtítulos y sticker, número grande con confeti y llamado a seguirte. Pensado para Reels, Shorts y TikTok.

![Secuencia de Short con subtítulos](../previews/recipe-short.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `hook` | `"Editá en minutos, no en horas"` | Frase del gancho de los primeros segundos (corta: 4 a 7 palabras). |
| `highlight` | `["minutos"]` | Palabras del gancho que se pintan con el color de acento. |
| `caption` | `"Grabá una vez, pedile los cortes a Claude y exportá cada formato de una."` | Lo que se dice a cámara: se convierte en subtítulos palabra por palabra (con tiempos automáticos; en tu video, usá los de la transcripción). |
| `stat` | `3` | Número grande que cuenta desde cero. |
| `statPrefix` | `"x"` | Texto antes del número (x, +, $...). |
| `statSuffix` | `""` | Texto después del número (%, k, M...). |
| `statLabel` | `"Más rápido que editar a mano"` | Explicación debajo del número. |
| `handle` | `"@martinasol"` | Tu usuario, en el cierre. |
| `music` | `true` | Si suena la música de fondo. |
| `sound` | `true` | Si suenan los efectos. |

**Consejos**

- Elegila en formato vertical (9:16) para Reels, Shorts y TikTok; en horizontal también se acomoda.
- Los primeros 2 segundos deciden si alguien se queda: el gancho tiene que ser corto y concreto.
- Con tu grabación real, pasale a `Captions` las palabras con los tiempos de la transcripción.

**Código:** [`src/elements/recipes/Short.tsx`](../../src/elements/recipes/Short.tsx) · exporta `timeWords`, `Short`, `shortEntry`

```bash
npx remotion render src/index.ts recipe-short out/recipe-short.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"hook":"Editá en minutos, no en horas"}}'
```

> **Pedíselo a Claude:** Armá mi video con la receta **Short con subtítulos** (`recipe-short`) de Clapy, con `hook` = "Editá en minutos, no en horas", con mis archivos de `public/media` en lugar de los ejemplos. Formato vertical 1080 y paleta `lima-negro`.

---

<a id="recipe-lanzamiento"></a>

### Lanzamiento de producto

`recipe-lanzamiento` · 16,9 s · paleta de muestra `aura` · sonido: tick, click, riser, impact, shutter, whoosh, swish-up, pop, ding, glitch, hit, swoosh

![Lanzamiento de producto en 16:9, 9:16 y 1:1](../previews/recipe-lanzamiento.jpg)

El anuncio de un producto en 18 segundos: cuenta regresiva, el producto en una notebook con titular, un anillo con porcentaje sobre una malla de color y la placa final con botón y confeti.

![Secuencia de Lanzamiento de producto](../previews/recipe-lanzamiento.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `product` | `"Clapy 2.0"` | Nombre del producto: aparece después de la cuenta y en la placa final. |
| `tagline` | `"Tus videos, listos en una tarde"` | Titular arriba de la notebook. |
| `value` | `80` | Porcentaje del anillo (0 a 100). |
| `valueLabel` | `"Menos tiempo de edición"` | Texto debajo del porcentaje. |
| `cta` | `"Probalo gratis"` | Texto del botón de la placa final. |
| `music` | `true` | Si suena la música de fondo. |
| `sound` | `true` | Si suenan los efectos. |

**Consejos**

- Reemplazá `FakeScreen` por una grabación de tu producto (`OffthreadVideo`).
- Con paletas de varios colores (aura, neón, cinética) la malla de color luce más; con dúos queda sobria.
- Para un teaser más corto, sacá la escena del anillo y uní la notebook con la placa final.

**Código:** [`src/elements/recipes/Lanzamiento.tsx`](../../src/elements/recipes/Lanzamiento.tsx) · exporta `Lanzamiento`, `lanzamientoEntry`

```bash
npx remotion render src/index.ts recipe-lanzamiento out/recipe-lanzamiento.mp4 --props='{"preset":"vertical-1080","palette":"aura","props":{"product":"Clapy 2.0"}}'
```

> **Pedíselo a Claude:** Armá mi video con la receta **Lanzamiento de producto** (`recipe-lanzamiento`) de Clapy, con `product` = "Clapy 2.0", con mis archivos de `public/media` en lugar de los ejemplos. Formato vertical 1080 y paleta `aura`.

---

<a id="recipe-podcast"></a>

### Clip de podcast

`recipe-podcast` · 18,6 s · paleta de muestra `crema-tinta` · sonido: hit, swoosh, click, swish-up, pop, ding, whoosh-reverse, whoosh, tick, sparkle

![Clip de podcast en 16:9, 9:16 y 1:1](../previews/recipe-podcast.jpg)

Un clip de podcast para redes: tipografía cinética con el programa, el audiograma con el audio del episodio, una cita del invitado y el llamado a suscribirse.

![Secuencia de Clip de podcast](../previews/recipe-podcast.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `src` | `""` | Audio del fragmento: un archivo dentro de public/ (media/episodio.mp3) o una URL. Vacío: el ritmo de prueba. |
| `show` | `"Hecho a mano"` | Nombre del programa. |
| `episode` | `"Episodio 12"` | Número o nombre del episodio. |
| `title` | `"Cómo se arma un video en una tarde"` | Título del episodio, en el audiograma. |
| `speaker` | `"Martina Sol"` | Quién habla: en el audiograma y firmando la cita. |
| `role` | `"Directora creativa"` | Rol de quien habla. |
| `quote` | `"Lo simple, bien hecho, siempre se ve caro."` | Frase destacada del episodio. |
| `handle` | `"@hechoamano"` | Usuario del programa, en el cierre. |
| `sound` | `true` | Si suenan el audio del episodio y los efectos. |

**Consejos**

- Cortá el fragmento del episodio con ffmpeg (`-ss` y `-t`) y pasalo en `src`; la escena del audiograma dura 8 segundos.
- La paleta crema y tinta le da un aire editorial; probá también naranja y tinta.
- En vertical, el audiograma apila la foto, el título y las ondas.

**Código:** [`src/elements/recipes/Podcast.tsx`](../../src/elements/recipes/Podcast.tsx) · exporta `Podcast`, `podcastEntry`

```bash
npx remotion render src/index.ts recipe-podcast out/recipe-podcast.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta","props":{"show":"Hecho a mano"}}'
```

> **Pedíselo a Claude:** Armá mi video con la receta **Clip de podcast** (`recipe-podcast`) de Clapy, con `show` = "Hecho a mano", con mis archivos de `public/media` en lugar de los ejemplos. Formato vertical 1080 y paleta `crema-tinta`.

---

<a id="recipe-tutorial"></a>

### Tutorial paso a paso

`recipe-tutorial` · 18,9 s · paleta de muestra `azul-blanco` · sonido: whoosh, tick, swoosh, type, click, swish-up, ding, whoosh-reverse, pop

![Tutorial paso a paso en 16:9, 9:16 y 1:1](../previews/recipe-tutorial.jpg)

Un tutorial con capítulos: títulos de paso a pantalla completa, una ventana de navegador con clics, una checklist sobre la pantalla y la placa final, con una barra de progreso por capítulos abajo.

![Secuencia de Tutorial paso a paso](../previews/recipe-tutorial.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `steps` | `["Abrí el proyecto","Elegí el formato"]` | Títulos de los dos pasos (01 y 02); se reparten solos en dos o tres líneas. |
| `url` | `"clapy.dev/demo"` | Dirección que se escribe en la ventana del navegador. |
| `checklistTitle` | `"Antes de exportar"` | Título de la checklist. |
| `checklist` | `["Formato elegido","Música al −14 LUFS","Subtítulos revisados…` | Ítems que se van tildando. |
| `music` | `true` | Si suena la música de fondo (más baja, para que se escuche la voz). |
| `sound` | `true` | Si suenan los efectos. |

**Consejos**

- Cambiá `FakeScreen` por tu grabación de pantalla y ubicá los clics del cursor donde hacés clic de verdad.
- La barra de progreso calcula los capítulos con el inicio de cada escena: si cambiás duraciones, se acomoda sola.
- La música va más baja que en las otras recetas para dejar lugar a la voz.

**Código:** [`src/elements/recipes/Tutorial.tsx`](../../src/elements/recipes/Tutorial.tsx) · exporta `Tutorial`, `tutorialEntry`

```bash
npx remotion render src/index.ts recipe-tutorial out/recipe-tutorial.mp4 --props='{"preset":"vertical-1080","palette":"azul-blanco","props":{"url":"clapy.dev/demo"}}'
```

> **Pedíselo a Claude:** Armá mi video con la receta **Tutorial paso a paso** (`recipe-tutorial`) de Clapy, con `url` = "clapy.dev/demo", con mis archivos de `public/media` en lugar de los ejemplos. Formato vertical 1080 y paleta `azul-blanco`.

---

<a id="recipe-showreel"></a>

### Showreel

`recipe-showreel` · 13,5 s · paleta de muestra `amarillo-negro` · sonido: pop, tick, swish-up, click, swoosh, whoosh, ding, hit, impact, sparkle, riser, type, glitch

![Showreel en 16:9, 9:16 y 1:1](../previews/recipe-showreel.jpg)

Un montaje rápido con lo mejor del catálogo, cada escena en su paleta de dos colores y cortes veloces. Sirve de reel de presentación o de ejemplo para encadenar elementos ya hechos.

![Secuencia de Showreel](../previews/recipe-showreel.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `palettes` | `true` | Cada escena con la paleta de su vista previa (sí) o todo con la paleta elegida (no). |
| `music` | `true` | Si suena la música de fondo. |
| `sound` | `true` | Si suenan los efectos. |

**Consejos**

- Cada escena es un elemento del catálogo empezado en su mejor momento (`skip`) y cortado a los cuadros justos (`d`).
- Para tu propio reel, cambiá la lista de clips: cualquier elemento del catálogo entra igual.
- Con cortes de menos de 2 segundos, las transiciones rápidas (glitch, destello, paneo) se sienten mejor que las lentas.

**Código:** [`src/elements/recipes/Showreel.tsx`](../../src/elements/recipes/Showreel.tsx) · exporta `Showreel`, `showreelEntry`

```bash
npx remotion render src/index.ts recipe-showreel out/recipe-showreel.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro"}'
```

> **Pedíselo a Claude:** Armá mi video con la receta **Showreel** (`recipe-showreel`) de Clapy, con mis archivos de `public/media` en lugar de los ejemplos. Formato vertical 1080 y paleta `amarillo-negro`.

---
