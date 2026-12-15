<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Audio visual

Gráficos que reaccionan al sonido: ondas, barras y anillos.

[← Catálogo](README.md) · 3 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Barras de espectro](#au-waveform) | `au-waveform` | 8 s | — |
| [Anillo que late](#au-pulse-ring) | `au-pulse-ring` | 8 s | — |
| [Audiograma de podcast](#au-audiogram) | `au-audiogram` | 8 s | — |

---

<a id="au-waveform"></a>

### Barras de espectro

`au-waveform` · 8 s · paleta de muestra `neon`

![Barras de espectro en 16:9, 9:16 y 1:1](../previews/au-waveform.jpg)

Barras que bailan con el audio (graves a la izquierda, agudos a la derecha), con opción espejada, barras redondeadas, cuadradas o en segmentos, marcas de pico y un código de tiempo.

![Secuencia de Barras de espectro](../previews/au-waveform.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `src` | `""` | Audio a analizar: una ruta dentro de public/ (audio/voz.wav) o una URL. Vacío: el ritmo de prueba. |
| `bars` | `48` | Cantidad de barras en horizontal (en cuadrado se usa el 75 % y en vertical el 55 %). |
| `mirrored` | `true` | Barras espejadas: crecen hacia arriba y hacia abajo desde una línea central. |
| `barStyle` | `"rounded"` | Forma de las barras: rounded (redondeadas), square (rectas) o segments (en segmentos, tipo vúmetro). |
| `label` | `"Ritmo de prueba · 120 BPM"` | Texto chico arriba a la izquierda (vacío para ocultarlo). |
| `sound` | `true` | Si suena el audio analizado en la demo. |

**Consejos**

- El componente solo analiza el audio: en tu video agregá también <Audio src={…} /> con el mismo archivo.
- Para voz, 32 a 48 barras redondeadas y espejadas se ven mejor; para música con mucho ritmo, probá segments.
- Va bien sobre un fondo liso o detrás de un titular; en vertical dejá libre el tercio de abajo.

**Código:** [`src/elements/audio/Waveform.tsx`](../../src/elements/audio/Waveform.tsx) · exporta `Waveform`, `waveformEntry`

```bash
npx remotion render src/index.ts au-waveform out/au-waveform.mp4 --props='{"preset":"vertical-1080","palette":"neon","props":{"barStyle":"rounded"}}'
```

> **Pedíselo a Claude:** Sumá **Barras de espectro** (`au-waveform`) de Clapy en el segundo 5, con `barStyle` = "rounded". Formato vertical 1080 y paleta `neon`.

---

<a id="au-pulse-ring"></a>

### Anillo que late

`au-pulse-ring` · 8 s · paleta de muestra `rojo-negro`

![Anillo que late en 16:9, 9:16 y 1:1](../previews/au-pulse-ring.jpg)

Un anillo que late con los graves: en cada golpe salen una onda expansiva y partículas, y alrededor gira un espectro radial. En el centro va un texto o tu propio contenido (una foto, la cámara).

![Secuencia de Anillo que late](../previews/au-pulse-ring.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `src` | `""` | Audio a analizar: una ruta dentro de public/ (audio/voz.wav) o una URL. Vacío: el ritmo de prueba. |
| `label` | `"En vivo"` | Texto del centro, corto (se oculta si le pasás contenido como hijo). |
| `particles` | `14` | Partículas que salen en cada golpe (0 para ninguna). |
| `sound` | `true` | Si suena el audio analizado en la demo. |

**Consejos**

- Pasale una foto o la cámara como hijo y queda como indicador de «está hablando» para podcasts y streams.
- Reacciona a los graves: con voz sola el pulso es suave; con música con bombo, marca cada golpe.
- El componente solo analiza el audio: agregá también <Audio src={…} /> con el mismo archivo.

**Código:** [`src/elements/audio/PulseRing.tsx`](../../src/elements/audio/PulseRing.tsx) · exporta `PulseRing`, `pulseRingEntry`

```bash
npx remotion render src/index.ts au-pulse-ring out/au-pulse-ring.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"label":"En vivo"}}'
```

> **Pedíselo a Claude:** Sumá **Anillo que late** (`au-pulse-ring`) de Clapy en el segundo 5, con `label` = "En vivo". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="au-audiogram"></a>

### Audiograma de podcast

`au-audiogram` · 8 s · paleta de muestra `menta-tinta`

![Audiograma de podcast en 16:9, 9:16 y 1:1](../previews/au-audiogram.jpg)

Una tarjeta de audiograma para compartir un fragmento de podcast: título del episodio, quién habla con un avatar de iniciales que late con la voz, la onda en vivo y una barra de progreso con tiempos.

![Secuencia de Audiograma de podcast](../previews/au-audiogram.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `src` | `""` | Audio a analizar: una ruta dentro de public/ (audio/episodio.mp3) o una URL. Vacío: el ritmo de prueba. |
| `kicker` | `"Podcast · Episodio 12"` | Etiqueta chica de arriba: nombre del programa, número de episodio (vacía para ocultarla). |
| `title` | `"Cómo se arma un video en una tarde"` | Título del episodio o frase destacada. Se corta en hasta 3 líneas y se ajusta solo. |
| `speaker` | `"Martina Sol"` | Nombre de quien habla. |
| `role` | `"Diseñadora de motion"` | Una línea debajo del nombre: rol, cargo o programa (vacía para ocultarla). |
| `initials` | `""` | Letras del avatar (hasta 3). Vacío: las iniciales del nombre. |
| `sound` | `true` | Si suena el audio analizado en la demo. |

**Consejos**

- Pensado para recortes de podcast en vertical y cuadrado: exportá en vertical-1080 o square.
- La barra de progreso avanza según la duración del audio analizado: usá un archivo recortado al fragmento que mostrás.
- El componente solo analiza el audio: agregá también <Audio src={…} /> con el mismo archivo.

**Código:** [`src/elements/audio/Audiogram.tsx`](../../src/elements/audio/Audiogram.tsx) · exporta `Audiogram`, `audiogramEntry`

```bash
npx remotion render src/index.ts au-audiogram out/au-audiogram.mp4 --props='{"preset":"vertical-1080","palette":"menta-tinta","props":{"kicker":"Podcast · Episodio 12"}}'
```

> **Pedíselo a Claude:** Sumá **Audiograma de podcast** (`au-audiogram`) de Clapy en el segundo 5, con `kicker` = "Podcast · Episodio 12". Formato vertical 1080 y paleta `menta-tinta`.

---
