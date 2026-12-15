# Hacer videos con Claude

Clapy está pensado para trabajar de a dos: vos decís qué video querés y Claude lo arma con código
(Remotion), lo renderiza, lo revisa cuadro por cuadro y lo corrige con lo que le marques. Esta guía
es el método que mejor funciona, sacado de editar videos reales así.

## El flujo

```text
1. Material  →  2. Análisis  →  3. Plan  →  4. Armado  →  5. Revisión  →  6. Entrega
   (vos)          (Claude)       (juntos)     (Claude)      (juntos)        (Claude)
```

### 1. Juntá el material

- Poné tus grabaciones, fotos, logos y música en `public/media/`. Esa carpeta está en el
  `.gitignore`: **nunca subas tu cara, tu voz ni grabaciones privadas a un repositorio público**.
  Dentro de una composición se cargan con `staticFile("media/<archivo>")`.
- Contale a Claude, en una sola tanda: qué es cada archivo, para qué plataforma es el video, cuánto
  tiene que durar, qué tono querés y qué no querés (por ejemplo: «sin zoom en las grabaciones»).

### 2. Que Claude lo analice

Antes de editar, Claude mira el material con herramientas de línea de comandos:

```bash
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of json public/media/clip.mp4
```

```bash
ffmpeg -i public/media/clip.mp4 -vf "fps=1/2,scale=320:-1,tile=6x5" -frames:v 1 out/hoja-clip.jpg
```

```bash
ffmpeg -i public/media/clip.mp4 -af silencedetect=noise=-35dB:d=0.4 -f null -
```

- La **duración y el tamaño** de cada archivo.
- **Hojas de contacto:** un cuadro cada dos segundos en una sola imagen, para ver de qué se trata
  el clip sin mirarlo entero.
- **Silencios y volumen** del audio, para saber dónde cortar y dónde poner efectos.

### 3. Armen el plan

Claude propone una **lista de cortes** (EDL) antes de tocar nada:

```json
[
  { "escena": "intro", "elemento": "intro-kinetic-gate", "dura": 4.5,
    "props": { "name": "Tu Nombre", "subtitle": "Tu rol", "monogram": "TN" } },
  { "escena": "cámara", "archivo": "public/media/inicio.mp4", "desde": 2.1, "hasta": 31.0,
    "overlays": [{ "elemento": "ov-lower-third", "en": 1.0, "props": { "name": "Tu Nombre", "role": "Tu rol" } }] },
  { "transicion": "tr-pixel-portal", "dura": 1.0 },
  { "escena": "pantalla", "archivo": "public/media/demo.mp4", "marco": "fr-screen-letterbox",
    "overlays": [{ "elemento": "ov-toast", "en": 3.0,
      "props": { "toasts": [{ "icon": "info", "title": "Podés calibrarlo desde el tutorial", "body": "" }] } }] },
  { "escena": "cierre", "elemento": "outro-signature", "dura": 3 }
]
```

Revisalo: es mucho más barato cambiar el plan que el render.

### 4. Claude lo arma

El video es una composición de Remotion en `src/videos/` (registrada en `src/videos/index.ts`)
que combina tus archivos con elementos de Clapy:

- `TransitionSeries` para las escenas con transiciones entre ellas (todas las transiciones de Clapy
  se usan ahí).
- `Sequence` para ubicar overlays, textos y sonidos en el tiempo.
- `ClapyProvider` con el formato y la paleta del video.

Los elementos y sus props están en el [catálogo](elementos/README.md) y, en un formato que Claude
lee fácil, en [`docs/catalogo.json`](catalogo.json).

### 5. Revisión

- Claude renderiza **hojas de contacto** con cuadros clave (`node tools/check.mjs <id>` para un
  elemento; para un video entero, cuadros sueltos con `npx remotion still`) y las mira antes de
  mostrarte nada.
- Para vos, un **borrador** a media resolución: `--scale=0.5` tarda mucho menos.
- Marcá lo que no te gusta con el segundo exacto y, si podés, una captura: «en el 0:12 el texto tapa
  la cara», «la intro más lenta», «sacale la sombra azul».

### 6. Entrega

- Render final en el formato de la plataforma ([Resoluciones](resoluciones.md#exportar)).
- Volumen normalizado a −14 LUFS ([Sonido](sonido.md#volúmenes-y-mezcla)).
- Un nombre de archivo claro: `presentacion-v3-1080p.mp4`.

## Prompts listos

Copiá, cambiá lo que está entre corchetes y pegáselos a Claude en este repositorio.

**Intro con tu nombre**

> Haceme una intro con `intro-kinetic-gate` de Clapy con el nombre «[Tu Nombre]», el subtítulo
> «[Tu rol]» y el monograma «[TN]». Formato [vertical-1080] y paleta [cinetica]. Mostrame una hoja
> de contacto antes de renderizar el video.

**Video de presentación**

> En `public/media/` hay una grabación de mi cara ([archivo]) y dos de pantalla ([archivos]). Armá un video
> de presentación como la receta `recipe-presentacion`: intro con mi nombre, mi cámara con lower
> third, las grabaciones de pantalla sin la barra del navegador ni la de Windows, con avisos abajo,
> transiciones `tr-pixel-portal` entre partes y cierre con firma. Música suave de fondo que baje
> cuando hablo. Sin zoom. 1080p horizontal.

**De horizontal a vertical**

> Pasá este video a vertical 1080×1920 para Reels: la cámara arriba y la pantalla abajo con
> `fr-split-screen`, subtítulos `txt-captions` estilo «impacto» y una barra de progreso.

**Subtítulos**

> Transcribí `public/media/clip.mp4` y agregale subtítulos con `txt-captions` estilo karaoke, palabra por
> palabra, dentro del área segura del formato vertical.

**Un look para tu toma**

> Aplicale a `public/media/camara.mp4` el look de cine de la receta `recipe-looks`: `fx-color-grade`
> «cine», `fx-film-grain` suave, `fx-light-leak` y barras `fx-cine-bars` 2.39:1. Mostrame tres cuadros
> con y sin el look antes de renderizar.

**Tipografía cinética con tu música**

> Armá 15 segundos de tipografía cinética con la letra de [canción], al ritmo de `public/media/tema.mp3`
> ([BPM] BPM): `kin-beat-lyrics` para las estrofas, `kin-word-slam` en el estribillo y `kin-justified`
> para cerrar. Cortes en el golpe, como la receta `recipe-cinetica`.

**Overlays para otro editor**

> Exportame `ov-lower-third` con mi nombre y `ov-toast` con «Link en la descripción», con fondo
> transparente en ProRes 4444, en vertical, para usarlos en [CapCut / Premiere / DaVinci].

**Elemento nuevo**

> Creá un elemento nuevo de Clapy: [descripción]. Seguí `docs/crear-elementos.md`, probalo con
> `tools/check.mjs` en los tres formatos y en `cinetica` invertida, y mostrame la hoja.

## Qué conviene decirle a Claude desde el principio

| Tema | Ejemplo |
| --- | --- |
| Plataforma y formato | «Es para Reels, vertical 1080.» |
| Duración | «Que no pase de 45 segundos.» |
| Paleta y tono | «Amarillo y negro, enérgico pero prolijo.» |
| Lo que no querés | «Sin zoom, sin subtítulos, sin sombras de colores en la cámara.» |
| Cómo te van a ver | «La mayoría lo mira en el celular sin sonido» → subtítulos sí o sí. |
| Plazos | «Primero un borrador rápido, después lo pulimos.» |

## Errores comunes

- **Texto fuera del área segura:** en vertical lo tapan los botones. Todos los elementos de Clapy
  ya lo respetan; lo que agregues a mano también tiene que hacerlo.
- **Una transición en cada corte:** cansa. Guardá las transiciones vistosas para los cambios de
  parte y usá cortes simples dentro de una misma escena.
- **Demasiado texto a la vez:** una idea por pantalla.
- **Música que tapa la voz:** bajala cuando alguien habla.
- **Efectos sobre la cara:** brillos, viñetas y zooms sobre una persona hablando suelen molestar.
  Probalos y, ante la duda, sacalos.
- **Paletas mezcladas:** elegí una (o una y su versión invertida) para todo el video.
