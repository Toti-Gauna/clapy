# Tipografía y movimiento

## Las cuatro tipografías

![Tipografías de Clapy](media/type.png)

| Familia | En el código | Para | Pesos |
| --- | --- | --- | --- |
| Unbounded | `font.display` | Nombres, logos, títulos grandes | 500, 700, 800 |
| Anton | `font.condensed` | Títulos de impacto, tipo afiche, números enormes | 400 |
| Inter | `font.ui` | Avisos, lower thirds, carteles, interfaz | 400, 600, 800 |
| JetBrains Mono | `font.mono` | Código, terminal, etiquetas, datos | 400, 700 |

Las cuatro tienen licencia SIL Open Font License: se pueden usar en videos comerciales sin pagar
nada. Los archivos están en [`public/fonts`](../public/fonts) junto con sus licencias.

Se cargan una sola vez con `loadClapyFonts()` (ya lo hace `src/Root.tsx`). Remotion espera a que
estén listas antes de renderizar, así que nunca sale un cuadro con la letra equivocada.

## Tamaños de texto

Medidos en `ut` (ver [Resoluciones](resoluciones.md#unidades-u-y-ut)). Son puntos de partida:

| Uso | Tamaño | Familia |
| --- | --- | --- |
| Título de intro, una o dos palabras | 160–260 ut | display 800 o condensed |
| Título de escena | 90–140 ut | display 700–800 |
| Subtítulo, rol, bajada | 34–48 ut | ui 600 o mono 400 |
| Subtítulos de diálogo | 52–72 ut | ui 800 |
| Lower third: nombre | 44–56 ut | ui 800 o display 700 |
| Etiquetas, datos chicos | 22–30 ut | mono 700, en mayúsculas y con espaciado |

Reglas que siempre funcionan:

- **Pocas palabras por pantalla.** En vertical, tres a cinco palabras por línea como máximo.
- **Mayúsculas con aire:** en etiquetas chicas, `letterSpacing` de 0,08 a 0,15 em.
- **Contraste de tamaños:** un título grande al lado de un texto chico se ve más premium que dos
  tamaños parecidos.
- Si un texto puede ser largo, ajustalo al ancho con `fitText` de `@remotion/layout-utils`.

## Movimiento

### Curvas

![Curvas de movimiento](media/curves.png)

| Curva | Para |
| --- | --- |
| `EASE.out` | Todo lo que **llega**: arranca rápido y aterriza suave. La más usada. |
| `EASE.in` | Lo que **se va**: arranca lento y se escapa. |
| `EASE.inOut` | Lo que **cruza** la pantalla de punta a punta. |
| `EASE.back` | Lo que llega con un **rebote** chiquito: botones, íconos, stickers. |
| `EASE.snap` | **Barridos y cortes** secos. |
| `EASE.linear` | Solo para loops constantes: marquesinas, rotaciones, fondos. |

```ts
const t = progress(frame, 10, 18, EASE.out); // 0 → 1 entre los cuadros 10 y 28
const y = mix(80 * u, 0, t);                  // sube 80u hasta su lugar
```

### Tiempos

| Cosa | Duración a 30 cps |
| --- | --- |
| Entrada de un texto o una tarjeta | 12–20 cuadros (0,4–0,7 s) |
| Salida | 8–14 cuadros: las salidas van más rápido que las entradas |
| Desfase entre letras | 1–2 cuadros |
| Desfase entre palabras | 3–6 cuadros |
| Desfase entre tarjetas o ítems | 4–8 cuadros |
| Transición | 15–36 cuadros (0,5–1,2 s) |
| Texto en pantalla | El tiempo de leerlo dos veces. Como mínimo, 1,5 s |

### Principios

1. **Nada aparece de golpe** (salvo a propósito, en un corte al ritmo de la música). Todo entra con
   una curva.
2. **Escalonado:** cuando entran varias cosas, que lleguen una detrás de otra. Se siente coreografiado.
3. **Anticipación y rebote:** un pequeño movimiento al revés antes de arrancar, o un rebote al
   llegar, le da peso a las cosas. Con moderación.
4. **Movimiento secundario:** mientras el título está quieto, que algo chico siga vivo (una línea,
   un punto, un leve flotar).
5. **Al ritmo:** a 120 BPM, un pulso dura 15 cuadros. Poné los golpes visuales en los pulsos.
6. **Mismo lenguaje en todo el video:** las mismas curvas, la misma paleta y las mismas tipografías.
   Clapy ya está armado así.
7. **El sonido acompaña:** un whoosh en cada barrido, un tick en cada letra, un golpe al final.
   Ver [Sonido](sonido.md).

### Aleatoriedad

Para partículas, confeti o glitches usá `random(semilla)` de Remotion, nunca `Math.random()`. Así
cada cuadro sale igual cada vez que renderizás, y el render en paralelo no se rompe.

```ts
import { random } from "remotion";
const x = random(`particula-${i}-x`) * width;
```
