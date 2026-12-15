# Cómo se arma un elemento de Clapy

Todos los elementos del catálogo siguen las mismas reglas. Así cualquiera funciona en **todas las
resoluciones**, en **todas las paletas** y se puede combinar con los demás. El elemento de
referencia es [`src/elements/overlays/Tag.tsx`](../src/elements/overlays/Tag.tsx).

## 1. Dónde va

- El componente va en `src/elements/<categoría>/<Nombre>.tsx`.
- Se registra en `src/elements/<categoría>/index.ts`, agregando su entrada al array `entries`. Una transición, además, exporta su función en `src/elements/transitions/factories.ts` y suma su atajo a `TR` en `src/elements/recipes/_transitions.ts`.
- Si varios elementos de una categoría comparten código, va en `src/elements/<categoría>/_shared.tsx`.

Categorías y prefijo del id:

| Categoría | Prefijo | Categoría | Prefijo |
| --- | --- | --- | --- |
| `intros` | `intro-` | `fx` | `fx-` |
| `transitions` | `tr-` | `backgrounds` | `bg-` |
| `text` | `txt-` | `motion` | `mg-` |
| `kinetic` | `kin-` | `audio` | `au-` |
| `overlays` | `ov-` | `outros` | `outro-` |
| `frames` | `fr-` | `recipes` | `recipe-` |

## 2. Props

- Las props de la entrada (`defaultProps`) tienen que ser **serializables**: textos, números,
  booleanos y arrays u objetos de esos tipos. Así se pueden pasar por línea de comandos con
  `--props='{"props":{"title":"Hola"}}'`.
- Si el elemento envuelve contenido (por ejemplo, un marco de celular), el componente exportado
  recibe `children`. La entrada del catálogo usa un componente demo que le pasa contenido de
  ejemplo (`FakeScreen`, `FakeCamera`, `DemoScene` de `src/demo`).
- Todo elemento con sonido tiene la prop `sound: boolean` (por defecto `true`).

## 3. Tamaños: nunca píxeles fijos

`useClapy()` devuelve todo lo necesario para adaptarse:

| Valor | Qué es |
| --- | --- |
| `u` | Unidad de tamaño. 1u = 1px cuando el lado corto mide 1080px. En 4K vale 2 y en 720p, 0,67. |
| `ut` | Unidad para texto: como `u`, pero un 25 % más grande en vertical y un 10 % en cuadrado. |
| `safe` | Márgenes del área segura en px (`top`, `right`, `bottom`, `left`). |
| `box` | El rectángulo dentro del área segura (`x`, `y`, `width`, `height`). |
| `orientation` | `landscape`, `portrait` o `square` (y `isPortrait`, `isLandscape`, `isSquare`). |
| `width`, `height`, `fps`, `durationInFrames` | Lo mismo que `useVideoConfig()`. |

- Medí todo en `u` y los textos en `ut`.
- El texto y los gráficos importantes van **dentro del área segura**. En vertical, abajo y a la
  derecha están los botones de TikTok, Reels y Shorts.
- Cambiá el layout según la orientación: lado a lado en horizontal, apilado en vertical.
- Para que un texto largo entre en el ancho, usá `fitText` de `@remotion/layout-utils`.
- Remotion le pone `box-sizing: border-box` a todo: el padding y el borde ya cuentan dentro del
  ancho que le das a una caja.
- Si medís el DOM (por ejemplo con `getBoundingClientRect`), esperá a que el cuadro tenga tamaño:
  a veces Remotion monta el elemento primero en un contenedor de 0×0 fuera de pantalla. Frená el
  render con `delayRender` hasta tener una medida válida.

## 4. Colores: solo de la paleta

- `palette.paper` es el fondo y `palette.ink` la figura (texto, formas, líneas).
- `accentAt(palette, i)` devuelve el acento número `i`. En las paletas de dos colores es siempre `ink`.
- `pairAt(palette, i)` devuelve pares fondo/figura alternados, para barridos y bloques.
- `onColor(palette, color)` da el color de la paleta que mejor se lee encima de `color`: el de más contraste (`contrastRatio`). Sobre naranjas y rosas suele ser el oscuro.
- `alpha(color, 0.5)` agrega transparencia.
- No escribas colores sueltos (`#FFD400`) dentro de un elemento. El contenido demo, como la
  pantalla de ejemplo, puede usar grises neutros.
- Todo tiene que verse bien en una paleta de dos colores (`amarillo-negro`), en una de varios
  colores (`cinetica`) e invertido (`--invert`).

## 5. Tipografía

| Familia | Uso | Pesos cargados |
| --- | --- | --- |
| `font.display` (Unbounded) | Nombres, logos y títulos grandes | 500, 700, 800 |
| `font.condensed` (Anton) | Títulos de impacto, tipo afiche | 400 |
| `font.ui` (Inter) | Interfaz, carteles, avisos | 400, 600, 800 |
| `font.mono` (JetBrains Mono) | Código, terminal, etiquetas | 400, 700 |

Usá solo esas familias y esos pesos.

- Las fuentes traen solo los caracteres latinos: no tienen símbolos como ●, → o ★. Dibujalos en
  SVG.
- Un `letter-spacing` en `em` se convierte en px en el elemento que lo declara, y los hijos heredan
  esos px aunque tengan otro tamaño de letra. Declaralo en el mismo elemento que tiene el texto.

## 6. Tiempo y movimiento

- Todo cuenta desde el cuadro 0 del elemento (`useCurrentFrame()`), a 30 cuadros por segundo.
- Curvas: `EASE.out` (lo que llega), `EASE.in` (lo que se va), `EASE.inOut` (lo que cruza),
  `EASE.back` (rebota un poco) y `EASE.snap` (cortes secos).
- Ayudas: `progress(frame, inicio, duración, curva)`, `envelope(...)` (entra, queda y sale),
  `pop(frame, fps, delay)` (resorte) y `sec(segundos)`.
- Duraciones sugeridas:

  | Tipo | Duración |
  | --- | --- |
  | Intro | 2–4 s |
  | Transición | 0,5–1,2 s (15 a 36 cuadros) |
  | Overlay | 2–5 s, entrando y saliendo solo |
  | Cierre | 3–6 s |

- Aleatoriedad: `random(semilla)` de Remotion. **Nunca** `Math.random()`, porque cada cuadro
  tiene que salir igual en cada render.

## 7. Sonido

`<Sfx name="whoosh" at={10} volume={0.8} enabled={sound} />` reproduce un efecto en el cuadro 10.
Los efectos disponibles están en `SFX_NAMES` y los genera `npm run sfx`:

> whoosh, whoosh-reverse, swoosh, swish-up, hit, impact, bass-drop, tick, click, pop, ding,
> sparkle, glitch, riser, shutter y type

Para los elementos que reaccionan al audio, `demoBeatUrl()` es un ritmo de prueba de 8 segundos.

## 8. Rendimiento

- Animá con `transform`, `opacity` y `clip-path`.
- Evitá `filter: blur()` grande sobre capas de pantalla completa: en 4K es muy lento.
- SVG y canvas están bien, siempre que se dibujen al tamaño del cuadro.

## 9. La entrada del catálogo

```ts
export const miEntry = defineEntry<MisProps>({
  id: "ov-mi-elemento",          // prefijo de la categoría + nombre en minúsculas con guiones
  category: "overlays",
  title: "Mi elemento",          // en castellano
  description: "Qué es y cuándo usarlo, en una o dos oraciones.",
  component: MiElementoDemo,
  defaultProps: { /* ... */ },
  propsDoc: { /* una descripción en castellano por cada prop */ },
  durationInFrames: 120,
  stillFrame: 60,                // el cuadro que mejor lo muestra (sale en la documentación)
  palette: "lima-negro",         // paleta para las vistas previas
  sounds: ["whoosh"],
  tags: ["…"],
  tips: ["Cuándo conviene, con qué combina, qué evitar."],
});
```

Prefijos de `id` por categoría:

| Categoría | Prefijo |
| --- | --- |
| intros | `intro-` |
| transitions | `tr-` |
| text | `txt-` |
| overlays | `ov-` |
| frames | `fr-` |
| backgrounds | `bg-` |
| motion | `mg-` |
| audio | `au-` |
| outros | `outro-` |
| recipes | `recipe-` |

## 10. Verificar

```bash
npm run typecheck
```

```bash
node tools/check.mjs ov-mi-elemento
```

```bash
node tools/check.mjs ov-mi-elemento --palette=cinetica --invert
```

```bash
node tools/check.mjs ov-mi-elemento --presets=ultrawide-21x9,portrait-4x5,vertical-720
```

`tools/check.mjs` arma una hoja con varios cuadros en cada formato en `out/check/<id>.jpg`. Revisala
siempre antes de dar un elemento por terminado.

## 11. Lo que no va

- Logos de marcas reales, personas reales o footage de terceros.
- Recreaciones de diseños, personajes o placas de productos que existen.
- Texto que afirme cosas sobre productos o personas reales.
