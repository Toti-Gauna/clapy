<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Efectos y looks

Capas que se aplican sobre cualquier toma: grano, destellos, duotono, temblor de cámara, VHS y más.

[← Catálogo](README.md) · 15 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Grano de película](#fx-film-grain) | `fx-film-grain` | 4 s | — |
| [Filtraciones de luz](#fx-light-leak) | `fx-light-leak` | 6 s | — |
| [Polvo y rayas](#fx-dust) | `fx-dust` | 4 s | — |
| [Duotono](#fx-duotone) | `fx-duotone` | 4 s | — |
| [Umbral binario](#fx-binary) | `fx-binary` | 5 s | — |
| [Looks de color](#fx-color-grade) | `fx-color-grade` | 4 s | — |
| [Aberración cromática](#fx-rgb-split) | `fx-rgb-split` | 4 s | — |
| [Brillo](#fx-glow) | `fx-glow` | 4 s | — |
| [VHS](#fx-vhs) | `fx-vhs` | 5 s | — |
| [Monitor CRT](#fx-crt) | `fx-crt` | 4 s | — |
| [Temblor de cámara](#fx-camera-shake) | `fx-camera-shake` | 5 s | — |
| [Zoom de golpe](#fx-zoom-punch) | `fx-zoom-punch` | 5 s | — |
| [Barras de cine](#fx-cine-bars) | `fx-cine-bars` | 5 s | — |
| [Destello anamórfico](#fx-flare) | `fx-flare` | 4 s | — |
| [Flashes al ritmo](#fx-strobe) | `fx-strobe` | 4 s | — |

---

<a id="fx-film-grain"></a>

### Grano de película

`fx-film-grain` · 4 s · paleta de muestra `blanco-negro`

![Grano de película en 16:9, 9:16 y 1:1](../previews/fx-film-grain.jpg)

Grano de película que cambia en cada cuadro, con un parpadeo suave de exposición y viñeta opcional, en los colores de la paleta. Va encima de la toma, o solo con fondo transparente para usarlo en cualquier editor.

![Secuencia de Grano de película](../previews/fx-film-grain.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `0.5` | Cantidad de grano, de 0 a 1. Entre 0,3 y 0,6 queda natural; más, sucio y gastado. |
| `size` | `1` | Tamaño del grano: 1 = fino (35 mm), 2 = grueso (16 mm). |
| `flicker` | `0.5` | Parpadeo de exposición, de 0 a 1 (0 = estable). |
| `vignette` | `0.5` | Esquinas oscurecidas, de 0 a 1 (0 = sin viñeta). |
| `seed` | `0` | Semilla del grano: cambiala para que dos clips no tengan el mismo ruido. |

**Consejos**

- Envolvé tu toma: <FilmGrain intensity={0.5}><OffthreadVideo src={…} /></FilmGrain>. El grano va arriba y la toma abajo.
- Exportalo solo con fondo transparente ("transparent": true y ProRes 4444) y ponelo arriba de todo en CapCut o Premiere; en modo Superponer queda todavía más fílmico.
- Sumá fx-dust para un look de película vieja, o usalo suave encima de fondos con degradé para disimular el banding.

**Código:** [`src/elements/fx/FilmGrain.tsx`](../../src/elements/fx/FilmGrain.tsx) · exporta `FilmGrain`, `filmGrainEntry`

```bash
npx remotion render src/index.ts fx-film-grain out/fx-film-grain.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro"}'
```

> **Pedíselo a Claude:** Sumá **Grano de película** (`fx-film-grain`) de Clapy sobre toda mi toma de cámara. Formato vertical 1080 y paleta `blanco-negro`.

---

<a id="fx-light-leak"></a>

### Filtraciones de luz

`fx-light-leak` · 6 s · paleta de muestra `naranja-tinta`

![Filtraciones de luz en 16:9, 9:16 y 1:1](../previews/fx-light-leak.jpg)

Manchas de luz suaves que entran por los bordes, se deslizan y se apagan, como en un rollo de película velado. Suman luz en los colores de la paleta. Van encima de la toma, o solas con fondo transparente.

![Secuencia de Filtraciones de luz](../previews/fx-light-leak.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `1` | Fuerza de la luz, de 0 a 1. Con 0,4 queda sutil; con 1, quema los bordes. |
| `speed` | `1` | Qué tan rápido entran, se mueven y se apagan las manchas (1 = normal, 0,5 = calmo, 2 = nervioso). |
| `seed` | `2` | Semilla: cambia por dónde entra cada mancha y cuándo. |

**Consejos**

- Envolvé tu toma: <LightLeak intensity={0.7}><OffthreadVideo src={…} /></LightLeak>. La luz se suma en modo pantalla: nunca oscurece la imagen.
- Para usarlo en CapCut o Premiere, exportalo con fondo transparente y poné la capa en modo Trama o Pantalla (Screen).
- Queda muy bien en cortes lentos, intros de vlogs y videos de viaje; combinalo con fx-film-grain. En paletas multi toma los acentos más cálidos.

**Código:** [`src/elements/fx/LightLeak.tsx`](../../src/elements/fx/LightLeak.tsx) · exporta `LightLeak`, `lightLeakEntry`

```bash
npx remotion render src/index.ts fx-light-leak out/fx-light-leak.mp4 --props='{"preset":"vertical-1080","palette":"naranja-tinta"}'
```

> **Pedíselo a Claude:** Sumá **Filtraciones de luz** (`fx-light-leak`) de Clapy sobre toda mi toma de cámara. Formato vertical 1080 y paleta `naranja-tinta`.

---

<a id="fx-dust"></a>

### Polvo y rayas

`fx-dust` · 4 s · paleta de muestra `crema-tinta`

![Polvo y rayas en 16:9, 9:16 y 1:1](../previews/fx-dust.jpg)

Suciedad de película vieja: motas de polvo y pelusas que cambian en cada cuadro, pelos que se enganchan unos cuadros y rayas verticales que titilan, en los colores de la paleta. Va encima de la toma, o sola con fondo transparente.

![Secuencia de Polvo y rayas](../previews/fx-dust.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `density` | `0.6` | Cuánta suciedad aparece por cuadro, de 0 a 1. |
| `scratches` | `2` | Cuántas rayas verticales puede haber a la vez, de 0 a 4. |
| `hairs` | `true` | Si cada tanto aparece un pelo enganchado en la ventanilla del proyector. |
| `seed` | `0` | Semilla: cambia dónde cae cada mota y cada raya. |

**Consejos**

- Envolvé tu toma: <Dust density={0.5}><OffthreadVideo src={…} /></Dust>, o exportalo solo con fondo transparente para ponerlo arriba de todo en tu editor.
- Con fx-film-grain y fx-color-grade en «lavado» o «noir» arma un look de película de archivo completo.
- Para algo sutil bajá density a 0,2 y dejá una sola raya; con density 1 queda como un rollo maltratado.

**Código:** [`src/elements/fx/Dust.tsx`](../../src/elements/fx/Dust.tsx) · exporta `Dust`, `dustEntry`

```bash
npx remotion render src/index.ts fx-dust out/fx-dust.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta"}'
```

> **Pedíselo a Claude:** Sumá **Polvo y rayas** (`fx-dust`) de Clapy sobre toda mi toma de cámara. Formato vertical 1080 y paleta `crema-tinta`.

---

<a id="fx-duotone"></a>

### Duotono

`fx-duotone` · 4 s · paleta de muestra `violeta-crema`

![Duotono en 16:9, 9:16 y 1:1](../previews/fx-duotone.jpg)

Pasa la toma a dos colores de la paleta: las sombras toman el oscuro y las luces el claro, el look binario de afiche. En las paletas multi podés elegir un par de acentos. La toma va adentro.

![Secuencia de Duotono](../previews/fx-duotone.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `pair` | `0` | Par de colores: 0 = fondo y figura de la paleta; 1, 2 o 3 = pares de acentos, del más contrastado al menos (solo en paletas multi). |
| `contrast` | `0.4` | Contraste extra, de 0 a 1: con 0 la toma queda suave; con 1, casi gráfica. |
| `amount` | `1` | Cuánto efecto, de 0 a 1: con 0,6 se ve la toma original teñida. |

**Consejos**

- Envolvé tu toma: <Duotone><OffthreadVideo src={…} /></Duotone>. Para un antes y después, pasale reveal de 0 a 1 y aparece una línea que divide.
- Funciona mejor con tomas de buen contraste: siluetas, retratos con luz de costado, ciudad. Si queda plano, subí contrast.
- En aura, cinetica o neon probá pair 1, 2 y 3: cada par de acentos da un look distinto. Con texto encima, usá la figura de la paleta para que combine.

**Código:** [`src/elements/fx/Duotone.tsx`](../../src/elements/fx/Duotone.tsx) · exporta `Duotone`, `duotoneEntry`

```bash
npx remotion render src/index.ts fx-duotone out/fx-duotone.mp4 --props='{"preset":"vertical-1080","palette":"violeta-crema"}'
```

> **Pedíselo a Claude:** Sumá **Duotono** (`fx-duotone`) de Clapy sobre toda mi toma de cámara. Formato vertical 1080 y paleta `violeta-crema`.

---

<a id="fx-binary"></a>

### Umbral binario

`fx-binary` · 5 s · paleta de muestra `azul-blanco`

![Umbral binario en 16:9, 9:16 y 1:1](../previews/fx-binary.jpg)

Corta la toma en exactamente dos colores de la paleta, como un esténcil o un afiche serigrafiado. El umbral puede ir y venir despacio para que las formas respiren. La toma va adentro.

![Secuencia de Umbral binario](../previews/fx-binary.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `threshold` | `0.62` | Brillo donde el oscuro pasa a claro, de 0 a 1. Más alto = más superficie oscura. |
| `sweep` | `0.12` | Cuánto va y viene el umbral, de 0 a 0,4. Con 0 queda quieto. |
| `sweepSeconds` | `4` | Segundos que tarda el umbral en ir y volver. |
| `smooth` | `0.35` | Simplifica la imagen antes del corte, de 0 a 1: más alto da manchas limpias tipo afiche; 0 conserva el detalle fino. |
| `pair` | `0` | Par de colores: 0 = fondo y figura de la paleta; 1, 2 o 3 = pares de acentos (solo en paletas multi). |

**Consejos**

- Envolvé tu toma: <Binary threshold={0.55}><OffthreadVideo src={…} /></Binary>. Ajustá threshold hasta que la cara o el objeto principal se lea bien.
- Con sweep en 0,2 y una música lenta las formas respiran; para un corte en seco al ritmo, combinalo con fx-strobe.
- En tomas con mucho ruido o textura subí smooth: las manchas quedan limpias y gráficas.

**Código:** [`src/elements/fx/Binary.tsx`](../../src/elements/fx/Binary.tsx) · exporta `Binary`, `binaryEntry`

```bash
npx remotion render src/index.ts fx-binary out/fx-binary.mp4 --props='{"preset":"vertical-1080","palette":"azul-blanco"}'
```

> **Pedíselo a Claude:** Sumá **Umbral binario** (`fx-binary`) de Clapy sobre toda mi toma de cámara. Formato vertical 1080 y paleta `azul-blanco`.

---

<a id="fx-color-grade"></a>

### Looks de color

`fx-color-grade` · 4 s · paleta de muestra `cinetica`

![Looks de color en 16:9, 9:16 y 1:1](../previews/fx-color-grade.jpg)

Cinco looks de color para la toma: cálido, frío, cine (sombras verde azuladas y luces ámbar), lavado y noir en blanco y negro, con un toque opcional de los colores de la paleta. La toma va adentro.

![Secuencia de Looks de color](../previews/fx-color-grade.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `look` | `"cine"` | El look: «calido», «frio», «cine», «lavado» (negros levantados, poco color) o «noir» (blanco y negro con mucho contraste). |
| `amount` | `1` | Cuánto look, de 0 a 1: con 0,5 queda a mitad de camino del original. |
| `tint` | `0.2` | Cuánto se tiñen las sombras con el color oscuro de la paleta y las luces con el claro, de 0 a 1. Con 0 el look es neutro. |

**Consejos**

- Envolvé tu toma: <ColorGrade look="cine"><OffthreadVideo src={…} /></ColorGrade>. Usá el mismo look en todas las tomas para que el video se sienta parejo.
- «lavado» y «noir» combinan con fx-film-grain y fx-dust para un look de archivo; «cine» queda bien con fx-cine-bars.
- Para comparar, pasale reveal de 0 a 1: la línea separa la toma original del look.

**Código:** [`src/elements/fx/ColorGrade.tsx`](../../src/elements/fx/ColorGrade.tsx) · exporta `COLOR_LOOKS`, `ColorGrade`, `colorGradeEntry`

```bash
npx remotion render src/index.ts fx-color-grade out/fx-color-grade.mp4 --props='{"preset":"vertical-1080","palette":"cinetica","props":{"look":"cine"}}'
```

> **Pedíselo a Claude:** Sumá **Looks de color** (`fx-color-grade`) de Clapy sobre toda mi toma de cámara, con `look` = "cine". Formato vertical 1080 y paleta `cinetica`.

---

<a id="fx-rgb-split"></a>

### Aberración cromática

`fx-rgb-split` · 4 s · paleta de muestra `neon`

![Aberración cromática en 16:9, 9:16 y 1:1](../previews/fx-rgb-split.jpg)

Separa los canales rojo, verde y azul de la toma como un lente barato: nada en el centro y bordes de color que crecen hacia las esquinas. Fija o latiendo al ritmo. La toma va adentro.

![Secuencia de Aberración cromática](../previews/fx-rgb-split.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `amount` | `18` | Cuánto se separan los colores en las esquinas, en u (el centro nunca se separa). Entre 8 y 24 queda bien. |
| `mode` | `"ritmo"` | «fijo»: siempre igual; «ritmo»: late en cada golpe. |
| `bpm` | `120` | Golpes por minuto para el modo «ritmo». |
| `offset` | `0.5` | Segundo del primer golpe, para alinearlo con la música. |

**Consejos**

- Envolvé tu toma: <RgbSplit mode="ritmo" bpm={128}><OffthreadVideo src={…} /></RgbSplit>. Con offset alineás el primer golpe con la música.
- Se nota más en bordes con contraste: texto, interfaces, luces. En una cara, con amount 8 alcanza.
- Combinalo con fx-zoom-punch o fx-strobe en los mismos golpes para un video musical.

**Código:** [`src/elements/fx/RgbSplit.tsx`](../../src/elements/fx/RgbSplit.tsx) · exporta `RgbSplit`, `rgbSplitEntry`

```bash
npx remotion render src/index.ts fx-rgb-split out/fx-rgb-split.mp4 --props='{"preset":"vertical-1080","palette":"neon","props":{"mode":"ritmo"}}'
```

> **Pedíselo a Claude:** Sumá **Aberración cromática** (`fx-rgb-split`) de Clapy sobre toda mi toma de cámara, con `mode` = "ritmo". Formato vertical 1080 y paleta `neon`.

---

<a id="fx-glow"></a>

### Brillo

`fx-glow` · 4 s · paleta de muestra `aura`

![Brillo en 16:9, 9:16 y 1:1](../previews/fx-glow.jpg)

Hace brillar las partes claras de la toma: se desenfocan en un halo suave y se suman encima, como la luz que se derrama en un lente. El halo puede tomar un color de la paleta. La toma va adentro.

![Secuencia de Brillo](../previews/fx-glow.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `threshold` | `0.5` | Desde qué brillo empieza a brillar, de 0 a 1. Más bajo, brilla más de la imagen; más alto, solo las luces. |
| `radius` | `26` | Tamaño del halo, en u. Entre 12 y 36 queda bien. |
| `strength` | `1.3` | Fuerza del brillo, de 0 a 2. |
| `tint` | `0.3` | Cuánto toma el halo el color de la paleta, de 0 a 1 (0 = los colores de la toma). |
| `accent` | `0` | En paletas multi, qué acento usa el halo (0, 1, 2…). En las dúo usa el color claro. |

**Consejos**

- Envolvé tu toma: <Glow><OffthreadVideo src={…} /></Glow>. Para un antes y después, pasale reveal de 0 a 1.
- Luce sobre fondos oscuros con luces, neones, pantallas o texto claro. En una toma muy clara subí threshold a 0,7 o más para que no se lave toda.
- Con tint en 0 el halo respeta los colores de la toma; con 0,6 o más, todo brilla del color de la paleta.

**Código:** [`src/elements/fx/Glow.tsx`](../../src/elements/fx/Glow.tsx) · exporta `Glow`, `glowEntry`

```bash
npx remotion render src/index.ts fx-glow out/fx-glow.mp4 --props='{"preset":"vertical-1080","palette":"aura"}'
```

> **Pedíselo a Claude:** Sumá **Brillo** (`fx-glow`) de Clapy sobre toda mi toma de cámara. Formato vertical 1080 y paleta `aura`.

---

<a id="fx-vhs"></a>

### VHS

`fx-vhs` · 5 s · paleta de muestra `amarillo-negro`

![VHS en 16:9, 9:16 y 1:1](../previews/fx-vhs.jpg)

Look de cinta VHS: el color se corre y se desfasa, la imagen tiembla de costado, una franja de líneas rotas baja cada tanto y abajo se deshilacha el borde. Suma líneas de barrido, nieve y el texto en pantalla con PLAY, fecha y hora. La toma va adentro.

![Secuencia de VHS](../previews/fx-vhs.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `0.75` | Qué tan gastada se ve la cinta, de 0 a 1. |
| `label` | `"PLAY"` | Texto de arriba a la izquierda, al lado del triángulo de play. Vacío lo oculta. |
| `date` | `"14 MAR 1996"` | Fecha de abajo a la izquierda (inventala). Vacío la oculta. |
| `time` | `"21:45:07"` | Hora debajo de la fecha; si es hh:mm:ss avanza cada segundo. Vacío la oculta. |
| `seed` | `0` | Semilla del ruido: cambiala para que dos clips no tiemblen igual. |

**Consejos**

- Envolvé tu toma: <Vhs><OffthreadVideo src={…} /></Vhs>. Para recuerdos o un flashback, con intensity 0,5 alcanza.
- Cambiá label por «REW» o «PAUSA» y poné tu propia fecha; dejá los textos vacíos si querés solo la textura.
- Queda mejor con tomas de cámara en mano y colores cálidos. Sumá fx-film-grain suave si querés todavía más textura.

**Código:** [`src/elements/fx/Vhs.tsx`](../../src/elements/fx/Vhs.tsx) · exporta `Vhs`, `vhsEntry`

```bash
npx remotion render src/index.ts fx-vhs out/fx-vhs.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"label":"PLAY"}}'
```

> **Pedíselo a Claude:** Sumá **VHS** (`fx-vhs`) de Clapy sobre toda mi toma de cámara, con `label` = "PLAY". Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="fx-crt"></a>

### Monitor CRT

`fx-crt` · 4 s · paleta de muestra `menta-tinta`

![Monitor CRT en 16:9, 9:16 y 1:1](../previews/fx-crt.jpg)

Convierte la toma en un monitor de tubo: vidrio curvo con esquinas redondeadas, líneas de barrido, la trama de fósforo rojo, verde y azul, un brillo suave, parpadeo y el reflejo del vidrio. La toma va adentro.

![Secuencia de Monitor CRT](../previews/fx-crt.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `amount` | `0.85` | Fuerza del look de tubo (líneas, brillo, bordes oscuros), de 0 a 1. |
| `curvature` | `0.5` | Qué tan curvo es el vidrio, de 0 a 1 (0 = pantalla plana). |
| `mask` | `0.5` | Trama de fósforo rojo, verde y azul, de 0 a 1. Se aprecia mejor al ver el video en grande. |
| `flicker` | `0.4` | Parpadeo y franja de refresco que baja, de 0 a 1. |

**Consejos**

- Envolvé tu toma: <Crt><OffthreadVideo src={…} /></Crt>. Con grabaciones de pantalla, terminales o videojuegos queda perfecto.
- Las líneas y la trama son finas a propósito: en las vistas previas chicas se esconden para no hacer moiré, pero en el video final (1080p o 4K) se ven.
- Bajá curvature a 0,2 para un monitor moderno, o subila a 1 para un televisor viejo. El borde toma el color oscuro de la paleta.

**Código:** [`src/elements/fx/Crt.tsx`](../../src/elements/fx/Crt.tsx) · exporta `Crt`, `crtEntry`

```bash
npx remotion render src/index.ts fx-crt out/fx-crt.mp4 --props='{"preset":"vertical-1080","palette":"menta-tinta"}'
```

> **Pedíselo a Claude:** Sumá **Monitor CRT** (`fx-crt`) de Clapy sobre toda mi toma de cámara. Formato vertical 1080 y paleta `menta-tinta`.

---

<a id="fx-camera-shake"></a>

### Temblor de cámara

`fx-camera-shake` · 5 s · paleta de muestra `lima-negro`

![Temblor de cámara en 16:9, 9:16 y 1:1](../previews/fx-camera-shake.jpg)

Mueve la toma como una cámara en mano, o la sacude en los segundos que marques, como un golpe o una explosión, con un desenfoque breve en la dirección del movimiento. La toma se agranda apenas lo justo para que nunca se vean los bordes. La toma va adentro.

![Secuencia de Temblor de cámara](../previews/fx-camera-shake.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `mode` | `"ambos"` | «mano»: la deriva suave de una cámara en mano; «golpes»: sacudidas en cada golpe; «ambos»: las dos cosas. |
| `intensity` | `0.6` | Fuerza del movimiento, de 0 a 1. Más fuerza agranda un poco más la toma para cubrir los bordes. |
| `hits` | `[1.4,2.6,3.8]` | Segundos donde la cámara recibe un golpe, por ejemplo [1.4, 2.6]. Se ignoran en el modo «mano». |
| `blur` | `0.6` | Desenfoque de movimiento en los golpes, de 0 a 1. |
| `seed` | `0` | Semilla del movimiento: cambiala para que dos clips no se muevan igual. |

**Consejos**

- Envolvé tu toma: <CameraShake mode="golpes" hits={[2, 3.5]}><OffthreadVideo src={…} /></CameraShake>. Marcá los golpes donde pega el bombo o el corte.
- Para que una toma de trípode parezca filmada en mano, usá mode «mano» con intensity entre 0,3 y 0,5.
- Combinalo con fx-zoom-punch o fx-strobe en los mismos segundos para impactos de video musical.

**Código:** [`src/elements/fx/CameraShake.tsx`](../../src/elements/fx/CameraShake.tsx) · exporta `CameraShake`, `cameraShakeEntry`

```bash
npx remotion render src/index.ts fx-camera-shake out/fx-camera-shake.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"mode":"ambos"}}'
```

> **Pedíselo a Claude:** Sumá **Temblor de cámara** (`fx-camera-shake`) de Clapy sobre toda mi toma de cámara, con `mode` = "ambos". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="fx-zoom-punch"></a>

### Zoom de golpe

`fx-zoom-punch` · 5 s · paleta de muestra `rojo-negro`

![Zoom de golpe en 16:9, 9:16 y 1:1](../previews/fx-zoom-punch.jpg)

Acerca la toma de golpe hacia un punto en los segundos que marques, la sostiene y vuelve suave, con un desenfoque radial breve en el movimiento. Seco o suave, con el zoom que quieras. La toma va adentro.

![Secuencia de Zoom de golpe](../previews/fx-zoom-punch.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `hits` | `[1,2.3,3.6]` | Segundos donde entra cada zoom, por ejemplo [1, 2.3]. Marcalos en los golpes de la música o en el remate de una frase. |
| `zoom` | `1.3` | Cuánto se acerca: 1,3 = 30 % más cerca. Entre 1,15 y 1,6 queda bien. |
| `focus` | `{"x":0.5,"y":0.38}` | Punto hacia donde va el zoom, de 0 a 1 desde arriba a la izquierda: { x: 0.5, y: 0.38 } es una cara centrada. |
| `hold` | `0.45` | Segundos que se queda cerca antes de volver. |
| `ease` | `"seco"` | «seco»: entra de golpe con un pequeño rebote; «suave»: entra en un instante con aceleración. |
| `blur` | `0.7` | Desenfoque radial en los movimientos rápidos, de 0 a 1. |

**Consejos**

- Envolvé tu toma: <ZoomPunch hits={[1.2, 2.8]} focus={{ x: 0.5, y: 0.35 }}><OffthreadVideo src={…} /></ZoomPunch>. Poné el foco en la cara o en lo que querés remarcar.
- Para videos hablados, usá ease «suave», zoom 1,15 y hold largo (1 o 2 segundos): parece un cambio de plano.
- Combinalo con fx-camera-shake o fx-strobe en los mismos segundos para un golpe más fuerte.

**Código:** [`src/elements/fx/ZoomPunch.tsx`](../../src/elements/fx/ZoomPunch.tsx) · exporta `ZoomPunch`, `zoomPunchEntry`

```bash
npx remotion render src/index.ts fx-zoom-punch out/fx-zoom-punch.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"ease":"seco"}}'
```

> **Pedíselo a Claude:** Sumá **Zoom de golpe** (`fx-zoom-punch`) de Clapy sobre toda mi toma de cámara, con `ease` = "seco". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="fx-cine-bars"></a>

### Barras de cine

`fx-cine-bars` · 5 s · paleta de muestra `blanco-negro`

![Barras de cine en 16:9, 9:16 y 1:1](../previews/fx-cine-bars.jpg)

Dos barras del color de fondo de la paleta entran hasta dejar la imagen en formato de cine (2,39:1 por defecto), con una línea de subtítulo opcional. Va encima de la toma, o sola con fondo transparente para usarla en cualquier editor.

![Secuencia de Barras de cine](../previews/fx-cine-bars.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `ratio` | `2.39` | Proporción de la imagen entre las barras: 2,39 = cinemascope; 2 = más alta; 1,85 = cine clásico. Si el cuadro es más ancho, las barras van a los costados. En vertical y cuadrado, las barras ocupan lo mismo que en 16:9. |
| `subtitle` | `"Esa noche, el mar estaba quieto."` | Subtítulo opcional al pie de la imagen. Vacío = sin subtítulo. |
| `exit` | `true` | Si las barras se van al final del clip. |

**Consejos**

- Envolvé tu toma: <CineBars ratio={2.39}><OffthreadVideo src={…} /></CineBars>. Las barras entran solas al principio del clip.
- Exportalas solas con fondo transparente ("transparent": true y ProRes 4444) y ponelas arriba de todo en CapCut o Premiere.
- En vertical y cuadrado las barras ocupan la misma parte de la altura que en 16:9, así la imagen no queda como una tira finita y hay aire arriba y abajo para títulos.

**Código:** [`src/elements/fx/CineBars.tsx`](../../src/elements/fx/CineBars.tsx) · exporta `CineBars`, `cineBarsEntry`

```bash
npx remotion render src/index.ts fx-cine-bars out/fx-cine-bars.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro","props":{"subtitle":"Esa noche, el mar estaba quieto."}}'
```

> **Pedíselo a Claude:** Sumá **Barras de cine** (`fx-cine-bars`) de Clapy sobre toda mi toma de cámara, con `subtitle` = "Esa noche, el mar estaba quieto.". Formato vertical 1080 y paleta `blanco-negro`.

---

<a id="fx-flare"></a>

### Destello anamórfico

`fx-flare` · 4 s · paleta de muestra `cian-negro`

![Destello anamórfico en 16:9, 9:16 y 1:1](../previews/fx-flare.jpg)

Una luz cruza el cuadro con la estela horizontal larga de los lentes anamórficos, un núcleo caliente, un velo suave y reflejos ovalados, en los colores de la paleta. Va encima de la toma, o solo con fondo transparente para usarlo en cualquier editor.

![Secuencia de Destello anamórfico](../previews/fx-flare.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `1` | Brillo, de 0 a 1,5. |
| `y` | `0.32` | Altura de la luz: 0 = arriba, 1 = abajo. |
| `direction` | `"derecha"` | Hacia dónde viaja la luz: «derecha» o «izquierda». |
| `delay` | `0.3` | Segundo en que la luz entra al cuadro. |
| `seconds` | `3.2` | Segundos que tarda en cruzar el cuadro. |
| `ghosts` | `true` | Reflejos ovalados en la línea que pasa por el centro. |
| `accent` | `1` | En paletas multi, qué acento tiñe la estela (0, 1, 2…). En las dúo usa el color claro. |

**Consejos**

- Envolvé tu toma: <Flare y={0.3}><OffthreadVideo src={…} /></Flare>. Luce más sobre tomas oscuras o de noche.
- Exportalo solo con fondo transparente ("transparent": true y ProRes 4444) y en CapCut o Premiere ponelo en modo Trama (Screen).
- Con seconds 0,6 funciona como transición de luz entre dos clips; con 6 u 8, como un paso lento sobre un título.

**Código:** [`src/elements/fx/Flare.tsx`](../../src/elements/fx/Flare.tsx) · exporta `Flare`, `flareEntry`

```bash
npx remotion render src/index.ts fx-flare out/fx-flare.mp4 --props='{"preset":"vertical-1080","palette":"cian-negro","props":{"direction":"derecha"}}'
```

> **Pedíselo a Claude:** Sumá **Destello anamórfico** (`fx-flare`) de Clapy sobre toda mi toma de cámara, con `direction` = "derecha". Formato vertical 1080 y paleta `cian-negro`.

---

<a id="fx-strobe"></a>

### Flashes al ritmo

`fx-strobe` · 4 s · paleta de muestra `rosa-negro`

![Flashes al ritmo en 16:9, 9:16 y 1:1](../previews/fx-strobe.jpg)

Destellos de pantalla completa en un color de la paleta en cada golpe de la música: un cuadro fuerte que se apaga en los dos siguientes. Con el modo seguro nunca pasa de 3 por segundo. Va encima de la toma, o solo con fondo transparente para usarlo en cualquier editor.

![Secuencia de Flashes al ritmo](../previews/fx-strobe.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `bpm` | `120` | Golpes por minuto de la música. |
| `every` | `1` | Cada cuántos golpes hay flash: 1 = en todos, 2 = uno sí y uno no, 4 = uno por compás. |
| `color` | `"tinta"` | «tinta» o «papel»: el color de figura o de fondo de la paleta; «alterna»: uno y uno; «acentos»: recorre los acentos (paletas multi). |
| `intensity` | `0.85` | Fuerza del flash, de 0 a 1. |
| `offset` | `0.5` | Segundo del primer golpe, para alinearlo con la música. |
| `safe` | `true` | Modo seguro: como máximo 3 flashes por segundo (recomendado). |

**Consejos**

- Ojo: los flashes pueden afectar a personas con epilepsia fotosensible. Dejá safe en true (máximo 3 por segundo), no abuses y avisá al principio del video si hay muchos.
- Envolvé tu toma: <Strobe bpm={128} offset={0.2}><OffthreadVideo src={…} /></Strobe>, o exportalo solo con fondo transparente ("transparent": true y ProRes 4444) y ponelo arriba de todo en CapCut o Premiere.
- Con color «alterna» y every 2 queda un pulso más elegante; combinalo con fx-zoom-punch en los mismos golpes.

**Código:** [`src/elements/fx/Strobe.tsx`](../../src/elements/fx/Strobe.tsx) · exporta `Strobe`, `strobeEntry`

```bash
npx remotion render src/index.ts fx-strobe out/fx-strobe.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro","props":{"color":"tinta"}}'
```

> **Pedíselo a Claude:** Sumá **Flashes al ritmo** (`fx-strobe`) de Clapy sobre toda mi toma de cámara, con `color` = "tinta". Formato vertical 1080 y paleta `rosa-negro`.

---
