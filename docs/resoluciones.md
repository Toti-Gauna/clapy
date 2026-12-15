# Resoluciones y formatos

Clapy trae **12 formatos** (presets). Cada elemento del catálogo se adapta solo a cualquiera de
ellos: cambia el tamaño de todo, respeta el área segura y reorganiza el layout cuando el cuadro es
vertical.

![Formatos y áreas seguras](media/presets.png)

## Los 12 presets

| Preset | Tamaño | Relación | Para | Área segura (arriba · derecha · abajo · izquierda) |
| --- | --- | --- | --- | --- |
| `yt-720p` | 1280×720 | 16:9 | YouTube, web, LinkedIn, X | 6 % · 5 % · 6 % · 5 % |
| `yt-1080p` | 1920×1080 | 16:9 | YouTube, web, LinkedIn, X, presentaciones | 6 % · 5 % · 6 % · 5 % |
| `yt-1440p` | 2560×1440 | 16:9 | YouTube | 6 % · 5 % · 6 % · 5 % |
| `yt-4k` | 3840×2160 | 16:9 | YouTube, TV, cine | 6 % · 5 % · 6 % · 5 % |
| `vertical-720` | 720×1280 | 9:16 | TikTok, Reels, Shorts, Stories | 12 % · 14 % · 20 % · 6 % |
| `vertical-1080` | 1080×1920 | 9:16 | TikTok, Reels, Shorts, Stories | 12 % · 14 % · 20 % · 6 % |
| `vertical-4k` | 2160×3840 | 9:16 | TikTok, Reels, Shorts | 12 % · 14 % · 20 % · 6 % |
| `square` | 1080×1080 | 1:1 | Instagram, LinkedIn, X, Facebook | 6 % en cada lado |
| `portrait-4x5` | 1080×1350 | 4:5 | Instagram, Facebook | 6 % · 6 % · 8 % · 6 % |
| `classic-4x3` | 1440×1080 | 4:3 | Presentaciones, TV clásica | 6 % en cada lado |
| `ultrawide-21x9` | 2560×1080 | 21:9 | Cine, monitores ultrawide, banners | 6 % · 8 % · 6 % · 8 % |
| `pin-2x3` | 1000×1500 | 2:3 | Pinterest | 7 % · 7 % · 12 % · 7 % |

Todos están definidos en [`src/system/presets.ts`](../src/system/presets.ts).

## Cuál elegir

| Si vas a publicar en… | Usá | Por qué |
| --- | --- | --- |
| YouTube (video largo) | `yt-1080p` o `yt-1440p` | 1440p suele salir con mejor compresión en YouTube que 1080p, aunque lo mires en una pantalla Full HD. |
| Shorts, TikTok, Reels, Stories | `vertical-1080` | Es el tamaño nativo. Dejá libres los botones de abajo y de la derecha. |
| Feed de Instagram o Facebook | `portrait-4x5` | Es el que más lugar ocupa en el feed. `square` también funciona. |
| LinkedIn o X | `yt-1080p`, `square` o `portrait-4x5` | En el celular, los cuadrados y los 4:5 se ven más grandes. |
| Pinterest | `pin-2x3` | El formato de los pines. |
| Una presentación o un proyector viejo | `yt-1080p` o `classic-4x3` | |
| Un banner o algo con aire de cine | `ultrawide-21x9` | |
| Borradores rápidos | `yt-720p` o `vertical-720` | Tardan menos de la mitad en renderizar. |

> Las plataformas cambian sus límites (duración, peso, formatos) con frecuencia. Antes de una
> campaña, revisá la guía oficial de cada una.

## El área segura

Cada plataforma pone su interfaz encima del video: en TikTok, Reels y Shorts, los botones de la
derecha, el texto y la música abajo, y la búsqueda arriba. En YouTube, la barra de progreso y los
controles. Lo que quede ahí puede taparse.

Por eso cada preset tiene un **área segura**. Todo texto o gráfico importante va adentro. Los
fondos y las texturas sí pueden ir de borde a borde.

```tsx
const { safe, box } = useClapy();
// safe: márgenes en px → { top, right, bottom, left }
// box:  el rectángulo de adentro → { x, y, width, height }
<div style={{ position: "absolute", left: safe.left, bottom: safe.bottom }}>Hola</div>
```

## Unidades: `u` y `ut`

Ningún elemento usa píxeles fijos. Usan dos unidades que salen de `useClapy()`:

- **`u`**: 1u es 1px cuando el lado corto del cuadro mide 1080px. Vale 1 en Full HD horizontal,
  vertical y cuadrado; 2 en 4K; 0,67 en 720p.
- **`ut`**: lo mismo, pero para texto. Es un 25 % más grande en vertical y un 10 % en cuadrado,
  porque el texto se lee más chico en un celular.

| Escrito en el código | 1920×1080 | 1080×1920 | 1080×1080 | 3840×2160 | 720×1280 |
| --- | --- | --- | --- | --- | --- |
| `width: 100 * u` | 100 px | 100 px | 100 px | 200 px | 67 px |
| `fontSize: 64 * ut` | 64 px | 80 px | 70 px | 128 px | 53 px |

Además, `orientation` (`landscape`, `portrait` o `square`) sirve para cambiar el layout: lado a lado
en horizontal, apilado en vertical.

## Cambiar de formato

En el Studio (`npm run studio`), cada elemento tiene la prop `preset`: elegí otro y el cuadro cambia
de tamaño.

Desde la línea de comandos:

```bash
npx remotion render src/index.ts txt-captions out/subtitulos.mp4 --props='{"preset":"vertical-1080"}'
```

En tu propia composición, envolvé todo con `ClapyProvider` y usá el mismo tamaño en la
`Composition`:

```tsx
<Composition id="MiShort" component={MiShort} width={1080} height={1920} fps={30} durationInFrames={900} />

function MiShort() {
  return (
    <ClapyProvider preset="vertical-1080" palette="lima-negro">
      {/* elementos de Clapy */}
    </ClapyProvider>
  );
}
```

## Cuadros por segundo

Todo el catálogo está pensado a **30 cuadros por segundo**: las duraciones están escritas en
cuadros de 1/30 s. Si tu proyecto va a 60, renderizá los elementos de Clapy a 30 y metelos en el
editor como clips, o pedile a Claude que adapte los tiempos con `sec()`.

## Exportar

| Para | Comando | Notas |
| --- | --- | --- |
| Subir a una red | `--codec=h264 --crf=18` | MP4 que acepta todo el mundo. CRF más bajo = más calidad y más peso. |
| Archivo más liviano | `--codec=h265 --crf=23` | Mismo aspecto, menos peso. Algunos editores viejos no lo abren. |
| Editar en Premiere, DaVinci o Final Cut | `--codec=prores --prores-profile=hq` | Sin pérdida visible, pesado. |
| Overlay con fondo transparente | `--codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le` y la prop `"transparent": true` | El fondo y los demos desaparecen: queda solo el elemento. |
| Transparente para la web | `--codec=vp9 --image-format=png --pixel-format=yuva420p` y `"transparent": true` | WebM con alfa. |
| GIF | `--codec=gif --every-nth-frame=2 --scale=0.5` | Para un README o un chat. |
| Imagen fija | `npx remotion still src/index.ts <id> out/foto.png --frame=45` | |
| Borrador rápido | `--scale=0.5` | Renderiza a la mitad de resolución. |

Ejemplo completo: un lower third con fondo transparente en vertical, para usar en CapCut o Premiere.

```bash
npx remotion render src/index.ts ov-lower-third out/lower-third.mov --codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le --props='{"preset":"vertical-1080","palette":"amarillo-negro","transparent":true}'
```

Si una plataforma pide un tope de peso, fijá el bitrate en vez de usar CRF:
`--video-bitrate=8M --audio-bitrate=320k`.

El 4K tarda unas cuatro veces más que el Full HD. Para probar, usá `--scale=0.5` o un preset de 720.
