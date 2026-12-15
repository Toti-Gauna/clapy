# Empezar

## Lo que necesitás

- **Node.js 18 o más nuevo** y npm.
- **ffmpeg** (opcional): solo para las hojas de revisión (`npm run check`) y la documentación
  (`npm run docs`). Para renderizar videos no hace falta: Remotion trae el suyo.
- La primera vez que renderices, Remotion descarga un Chrome sin interfaz (unos 100 MB).

## Instalar

```bash
git clone https://github.com/Toti-Gauna/clapy.git
```

```bash
cd clapy
```

```bash
npm install
```

## Ver el catálogo

**En la web:** el sitio de Clapy muestra todos los elementos en vivo. Podés cambiarles el formato,
la paleta y los textos, y copiar el comando para renderizarlos. Para abrirlo en tu compu:

```bash
npm run site:dev
```

**En Remotion Studio:**

```bash
npm run studio
```

Se abre en el navegador. A la izquierda están las carpetas por categoría (`intros`,
`transitions`, `text`…); a la derecha, las props de cada elemento:

| Prop | Qué cambia |
| --- | --- |
| `preset` | El formato: `yt-1080p`, `vertical-1080`, `square`, `portrait-4x5`… ([todos](resoluciones.md)) |
| `palette` | Los colores: `amarillo-negro`, `lima-negro`, `cinetica`… ([todas](paletas.md)) |
| `invert` | Intercambia fondo y figura |
| `transparent` | Saca el fondo y los demos: queda solo el elemento |
| `props` | Las props propias del elemento (textos, tiempos, sonido…) |

## Renderizar un elemento

```bash
npx remotion render src/index.ts intro-kinetic-gate out/intro.mp4
```

Con otro formato, otra paleta y otro texto:

```bash
npx remotion render src/index.ts intro-kinetic-gate out/intro-vertical.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"name":"Tu Nombre","subtitle":"Tu rol"}}'
```

Solo un cuadro, como imagen:

```bash
npx remotion still src/index.ts intro-kinetic-gate out/intro.png --frame=120
```

Más opciones de exportación (ProRes, transparente, GIF, borradores rápidos) en
[Resoluciones → Exportar](resoluciones.md#exportar).

## Hacer tu propio video

1. Poné tus archivos en `public/media/` (git los ignora).
2. Creá la composición en `src/videos/MiVideo.tsx`:

```tsx
import { TransitionSeries } from "@remotion/transitions";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { ClapyProvider } from "../system";
import { KineticGate } from "../elements/intros/KineticGate";
import { pixelPortal, pixelPortalTiming } from "../elements/transitions";

export function MiVideo() {
  return (
    <ClapyProvider preset="yt-1080p" palette="amarillo-negro">
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={135}>
          <KineticGate name="Tu Nombre" subtitle="Tu rol" monogram="TN" speed={1} sound />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={pixelPortal()} timing={pixelPortalTiming} />
        <TransitionSeries.Sequence durationInFrames={600}>
          <AbsoluteFill>
            <OffthreadVideo src={staticFile("media/camara.mp4")} />
          </AbsoluteFill>
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </ClapyProvider>
  );
}
```

La transición se superpone a las dos escenas: el video dura 135 + 600 − 30 = 705 cuadros.

3. Registrala en `src/videos/index.ts`:

```ts
import { MiVideo } from "./MiVideo";

export const VIDEOS: VideoDef[] = [
  { id: "mi-video", component: MiVideo, width: 1920, height: 1080, durationInFrames: 705 },
];
```

4. Miralo en el Studio (carpeta `videos`) y renderizalo:

```bash
npx remotion render src/index.ts mi-video out/mi-video.mp4
```

Lo más simple es pedírselo a Claude: ver [Hacer videos con Claude](trabajar-con-claude.md). Las
[recetas](recetas.md) son videos completos de ejemplo para copiar.

## Usar Clapy en otro proyecto de Remotion

1. Copiá a tu proyecto las carpetas `src/system`, `src/demo`, `src/elements`, `src/registry` y el
   archivo `src/lib.ts` (por ejemplo, dentro de `src/clapy/`).
2. Copiá `public/fonts`, `public/sfx` y `public/audio` a tu carpeta `public`.
3. Instalá los paquetes de Remotion que usa Clapy (con la misma versión de `remotion` que ya tenés):

```bash
npm install @remotion/transitions @remotion/shapes @remotion/paths @remotion/noise @remotion/media-utils @remotion/motion-blur @remotion/layout-utils @remotion/fonts
```

4. Cargá las tipografías una vez (por ejemplo, en tu `Root.tsx`) y envolvé tus escenas con
   `ClapyProvider`:

```tsx
import { ClapyProvider, loadClapyFonts } from "./clapy/lib";

loadClapyFonts();
```

## Los comandos

| Comando | Qué hace |
| --- | --- |
| `npm run studio` | Abre Remotion Studio con todo el catálogo |
| `npm run site:dev` | Abre el sitio con la galería en vivo |
| `npm run site:build` | Arma el sitio en `site/dist` |
| `npm run check -- <id>` | Hoja de revisión de un elemento en varios formatos (`out/check/<id>.jpg`) |
| `npm run docs` | Regenera las vistas previas y las páginas del catálogo |
| `npm run sfx` | Regenera los efectos de sonido |
| `npm run typecheck` | Revisa los tipos de TypeScript |

## Qué hay en el repo

```text
clapy/
├── src/
│   ├── system/        presets, paletas, tipografías, tiempos, sonido y useClapy()
│   ├── elements/      el catálogo, una carpeta por categoría
│   ├── registry/      la lista de todos los elementos
│   ├── demo/          cámara, pantalla y escenas de ejemplo (sin personas reales)
│   ├── showcase/      cómo se muestra cada elemento en el Studio y en el sitio
│   ├── videos/        tus propios videos
│   └── docs-art/      las imágenes de referencia de la documentación
├── public/
│   ├── fonts/         las cuatro tipografías y sus licencias
│   ├── sfx/           los 16 efectos de sonido
│   └── audio/         el ritmo de prueba
├── docs/              las guías y el catálogo generado
├── site/              el sitio con la galería en vivo
└── tools/             check, docs y sfx
```
