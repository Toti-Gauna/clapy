# Paletas

Clapy trabaja con **paletas de dos colores** (dúo): un fondo y una figura, como amarillo sobre
negro. Es el look de los afiches, la señalética y el motion design suizo: contraste máximo, nada
que distraiga. Para efectos que necesitan más color (barridos que cambian de color, partículas,
auras) hay tres paletas **multi**.

![Las 14 paletas](media/palettes.png)

## Cómo funciona una paleta

| Parte | Qué es | En el código |
| --- | --- | --- |
| `paper` | El fondo | `palette.paper` |
| `ink` | La figura: texto, formas, líneas | `palette.ink` |
| `accents` | Colores de efecto. En una dúo es solo `[ink]` | `accentAt(palette, i)` |

Ningún elemento tiene colores escritos a mano: todos leen la paleta. Por eso **cualquier elemento
funciona con cualquier paleta**, y también invertido.

## Las 14 paletas

### Dúo (dos colores)

| Paleta | Fondo | Figura | Ideal para |
| --- | --- | --- | --- |
| `amarillo-negro` | `#0B0B0B` | `#FFD400` | La de la casa. Señalética, alertas, tech, deportes. |
| `blanco-negro` | `#0A0A0A` | `#F4F1EA` | Elegante y neutra. Documentales, marcas sobrias. |
| `rojo-negro` | `#0A0A0A` | `#FF2E2E` | Urgencia, noticias, gaming, música fuerte. |
| `azul-blanco` | `#1D3BFF` | `#F5F5F2` | Corporativo con energía, fintech, educación. |
| `lima-negro` | `#0B0B0B` | `#C6FF1A` | Tecnología, startups, fitness. |
| `naranja-tinta` | `#111114` | `#FF5A1F` | Cálida y enérgica. Lanzamientos, comida, creadores. |
| `rosa-negro` | `#0B0B0B` | `#FF3D9A` | Moda, belleza, música pop. |
| `menta-tinta` | `#06201B` | `#3DFFC5` | Salud, finanzas, ciencia. |
| `violeta-crema` | `#3014FF` | `#F3EFE6` | Creativa, de estudio de diseño. |
| `crema-tinta` | `#EFEAE0` | `#141414` | Editorial, de revista. Fondo claro. |
| `cian-negro` | `#0A0A0A` | `#00E5FF` | Ciencia ficción, datos, IA. |

### Multi (con acentos)

| Paleta | Fondo | Figura | Acentos | Ideal para |
| --- | --- | --- | --- | --- |
| `aura` | `#07070F` | `#F5F5FA` | `#00DDB3` `#22D3EE` `#7B5CFF` `#FF5A36` `#FBBF24` | Apps, productos digitales, fondos con brillo. |
| `cinetica` | `#05051A` | `#F4F1EA` | `#FF5A36` `#FFC43D` `#2B50FF` `#5AD1FF` `#3DDC97` `#FF5FA2` | Intros con barridos de colores, portfolios. |
| `neon` | `#0A0014` | `#FFFFFF` | `#FF2BD6` `#00F0FF` `#B6FF00` `#FFE500` | Noche, gaming, música electrónica. |

## Invertir

Con `invert: true` se intercambian el fondo y la figura: `amarillo-negro` invertida es negro sobre
amarillo. Sirve para alternar escenas, para hacer flashes en un golpe de música o simplemente para
tener el doble de combinaciones.

```bash
npx remotion render src/index.ts intro-duo-slam out/slam.mp4 --props='{"palette":"amarillo-negro","invert":true}'
```

## Ayudas para usar los colores

```ts
import { accentAt, alpha, onColor, pairAt } from "../system";

accentAt(palette, 2);          // el acento número 2 (da la vuelta si se pasa)
pairAt(palette, i);            // { bg, fg } alternados: en dúo invierte; en multi recorre los acentos
onColor(palette, "#FFD400");   // paper o ink, el de más contraste encima de ese color
alpha(palette.ink, 0.3);       // el mismo color con 30 % de opacidad
```

`pairAt` es la clave de los barridos que cambian de color: en una paleta dúo alterna
amarillo/negro/amarillo; en `cinetica` pasa por naranja, amarillo, azul, celeste, verde y rosa.

## Agregar tu paleta (por ejemplo, los colores de tu marca)

1. Abrí [`src/system/palettes.ts`](../src/system/palettes.ts).
2. Sumá el id a `PALETTE_IDS`.
3. Agregá la paleta a `PALETTES`:

```ts
"mi-marca": duo("mi-marca", "Mi marca", "#101014", "#7CFFB2"),
// o, con acentos:
"mi-marca-multi": multi("mi-marca-multi", "Mi marca", "#101014", "#FFFFFF", ["#7CFFB2", "#FF6B6B", "#6B8BFF"]),
```

4. Probala con cualquier elemento: `node tools/check.mjs intro-kinetic-gate --palette=mi-marca`.

Consejos:

- En una dúo, buscá **mucho contraste** entre fondo y figura: un color saturado sobre casi negro, o
  casi negro sobre un claro. Si el texto chico se lee bien, la paleta funciona.
- El negro puro (`#000000`) y el blanco puro cansan la vista: los de Clapy son apenas cálidos o fríos.
- En una multi, que los acentos tengan una luminosidad parecida, así ninguno salta más que otro.
- Si tu marca tiene un color claro y uno oscuro, el claro va de figura y el oscuro de fondo.
