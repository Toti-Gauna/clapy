<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Motion graphics

Formas, líneas, íconos y partículas para acentuar momentos.

[← Catálogo](README.md) · 10 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Estallido](#mg-burst) | `mg-burst` | 3 s | hit, pop |
| [Confeti binario](#mg-confetti) | `mg-confetti` | 4 s | pop |
| [Íconos que saltan](#mg-icon-pop) | `mg-icon-pop` | 5 s | pop |
| [Trazos a mano](#mg-line-draw) | `mg-line-draw` | 5 s | swoosh |
| [Flechas en loop](#mg-arrows) | `mg-arrows` | 4,8 s | — |
| [Anillo con porcentaje](#mg-counter-ring) | `mg-counter-ring` | 4 s | ding |
| [Mancha líquida](#mg-morph-blob) | `mg-morph-blob` | 5 s | — |
| [Grilla de formas](#mg-shape-grid) | `mg-shape-grid` | 6 s | — |
| [Órbitas](#mg-orbit) | `mg-orbit` | 4 s | — |
| [Loaders](#mg-loaders) | `mg-loaders` | 6 s | — |

---

<a id="mg-burst"></a>

### Estallido

`mg-burst` · 3 s · paleta de muestra `rosa-negro` · sonido: hit, pop

![Estallido en 16:9, 9:16 y 1:1](../previews/mg-burst.jpg)

Un estallido geométrico (rayos, onda, círculos, triángulos y cuadrados) que sale de un punto. Para acentos, golpes de ritmo y para remarcar una palabra o un número.

![Secuencia de Estallido](../previews/mg-burst.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `x` | `0.5` | Centro horizontal, de 0 (izquierda) a 1 (derecha). |
| `y` | `0.5` | Centro vertical, de 0 (arriba) a 1 (abajo). |
| `size` | `420` | Alcance del estallido, en unidades u. |
| `rays` | `14` | Cantidad de rayos, de 6 a 24. |
| `delay` | `6` | Cuadro del golpe (el estallido dura un segundo). |
| `sfx` | `"hit"` | Sonido del golpe: hit, pop o impact. |
| `seed` | `1` | Semilla: cambia el giro y las formas que salen. |
| `sound` | `true` | Si suena el golpe. |

**Consejos**

- Ponelo detrás de una palabra o un número justo cuando aparece: le da peso al momento.
- Sincronizá delay con los golpes de la música; varios chicos seguidos funcionan mejor que uno enorme.
- Con sfx «pop» queda más liviano; con «impact», más dramático.

**Código:** [`src/elements/motion/Burst.tsx`](../../src/elements/motion/Burst.tsx) · exporta `Burst`, `burstEntry`

```bash
npx remotion render src/index.ts mg-burst out/mg-burst.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro","props":{"sfx":"hit"}}'
```

> **Pedíselo a Claude:** Sumá **Estallido** (`mg-burst`) de Clapy en el segundo 5, con `sfx` = "hit". Formato vertical 1080 y paleta `rosa-negro`.

---

<a id="mg-confetti"></a>

### Confeti binario

`mg-confetti` · 4 s · paleta de muestra `lima-negro` · sonido: pop

![Confeti binario en 16:9, 9:16 y 1:1](../previews/mg-confetti.jpg)

Confeti de cuadrados y tiras que sale disparado, frena en el aire y cae girando en 3D, con un «pop» al estallar. Tres modos: estallido, cañones desde las esquinas o lluvia sin fin.

![Secuencia de Confeti binario](../previews/mg-confetti.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `mode` | `"burst"` | «burst»: desde un punto; «cannons»: desde las dos esquinas de abajo; «rain»: cae sin fin. |
| `count` | `160` | Cantidad de papelitos, de 20 a 300. |
| `delay` | `8` | Cuadro del estallido (en burst y cannons). |
| `x` | `0.5` | Punto del estallido, de 0 (izquierda) a 1 (derecha). En la demo se centra en el área segura. |
| `y` | `0.5` | Punto del estallido, de 0 (arriba) a 1 (abajo). En la demo se centra en el área segura. |
| `power` | `1` | Fuerza del disparo (1 = normal; 1,4 = llega más lejos). |
| `layer` | `"all"` | Qué papelitos dibuja: «all» todos; «back» los de atrás; «front» los de adelante. Para meter un texto en el medio, poné uno «back», el texto y otro «front» (la demo ya lo hace). |
| `seed` | `7` | Semilla: cambiala para otra tanda de papelitos. |
| `sound` | `true` | Si suena un «pop» al estallar. |

**Consejos**

- Para un logro, un número récord o el cierre de un video; con mode «cannons» se siente más grande.
- En las paletas de dos colores el reverso de los cuadrados se dibuja hueco: se lee binario.
- Con mode «rain» y count 60 sirve de fondo festivo que no termina nunca.

**Código:** [`src/elements/motion/Confetti.tsx`](../../src/elements/motion/Confetti.tsx) · exporta `Confetti`, `confettiEntry`

```bash
npx remotion render src/index.ts mg-confetti out/mg-confetti.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"mode":"burst"}}'
```

> **Pedíselo a Claude:** Sumá **Confeti binario** (`mg-confetti`) de Clapy en el segundo 5, con `mode` = "burst". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="mg-icon-pop"></a>

### Íconos que saltan

`mg-icon-pop` · 5 s · paleta de muestra `rojo-negro` · sonido: pop

![Íconos que saltan en 16:9, 9:16 y 1:1](../previews/mg-icon-pop.jpg)

Íconos geométricos (play, corazón, estrella, tilde, rayo, campana y más) que aparecen de a uno con rebote, anillo y chispas, y después siguen vivos con un pequeño loop propio.

![Secuencia de Íconos que saltan](../previews/mg-icon-pop.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `icons` | `["play","heart","star","check","bolt","bell","plus"]` | Lista de íconos, en orden: play, heart, star, check, bolt, bell, plus. |
| `size` | `170` | Diámetro de cada ícono, en unidades u (se achica si no entra). |
| `delay` | `6` | Cuadro del primer salto. |
| `stagger` | `6` | Cuadros entre un ícono y el siguiente. |
| `badge` | `"circle"` | Forma de fondo: «circle», «square» o «none» (solo el ícono). |
| `exitAt` | `128` | Cuadro en el que se van (-1: se quedan). |
| `sound` | `true` | Si suena un «pop» con cada ícono. |

**Consejos**

- Para el clásico «like, suscribite y activá la campana», usá icons [heart, play, bell].
- Con stagger chico (3–4) se siente como una ráfaga; con 10–12, cada ícono tiene su momento.
- Usá badge «none» sobre un fondo con color para un look más limpio.

**Código:** [`src/elements/motion/IconPop.tsx`](../../src/elements/motion/IconPop.tsx) · exporta `ICON_NAMES`, `IconPop`, `iconPopEntry`

```bash
npx remotion render src/index.ts mg-icon-pop out/mg-icon-pop.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"badge":"circle"}}'
```

> **Pedíselo a Claude:** Sumá **Íconos que saltan** (`mg-icon-pop`) de Clapy en el segundo 5, con `badge` = "circle". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="mg-line-draw"></a>

### Trazos a mano

`mg-line-draw` · 5 s · paleta de muestra `azul-blanco` · sonido: swoosh

![Trazos a mano en 16:9, 9:16 y 1:1](../previews/mg-line-draw.jpg)

Líneas que se dibujan solas para señalar: subrayado, círculo a mano, flecha, zigzag y tilde. Se trazan con evolvePath y se pueden borrar solas desde el comienzo, como un marcador.

![Secuencia de Trazos a mano](../previews/mg-line-draw.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `shape` | `"all"` | Qué trazo: underline, circle, arrow, zigzag o check («all» muestra los cinco en la demo). |
| `strokeWidth` | `12` | Grosor de la línea en unidades u. |
| `sound` | `true` | Si suena un «swoosh» suave al empezar a dibujar. |

**Consejos**

- Usá LineDraw con x, y y width para marcar una palabra de un título o una parte de una grabación de pantalla.
- Dibujá en 20–28 cuadros: más rápido parece un error, más lento aburre.
- Con hold ≥ 0 se borra solo: ideal para señalar algo y despejar la pantalla.

**Código:** [`src/elements/motion/LineDraw.tsx`](../../src/elements/motion/LineDraw.tsx) · exporta `LineDraw`, `lineDrawEntry`

```bash
npx remotion render src/index.ts mg-line-draw out/mg-line-draw.mp4 --props='{"preset":"vertical-1080","palette":"azul-blanco","props":{"shape":"all"}}'
```

> **Pedíselo a Claude:** Sumá **Trazos a mano** (`mg-line-draw`) de Clapy en el segundo 5, con `shape` = "all". Formato vertical 1080 y paleta `azul-blanco`.

---

<a id="mg-arrows"></a>

### Flechas en loop

`mg-arrows` · 4,8 s · paleta de muestra `amarillo-negro`

![Flechas en loop en 16:9, 9:16 y 1:1](../previews/mg-arrows.jpg)

Chevrones gruesos que se encienden en cascada y avanzan, o una cinta de flechas de borde a borde que corre sin fin. Para «deslizá», «mirá acá» o «seguí».

![Secuencia de Flechas en loop](../previews/mg-arrows.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `direction` | `"right"` | Hacia dónde apuntan: up, down, left o right. |
| `count` | `4` | Cantidad de chevrones en la cascada, de 2 a 8 (la cinta no lo usa). |
| `size` | `220` | Alto de cada chevrón, o grosor de la cinta, en unidades u. |
| `speed` | `1` | Velocidad: 1 = un pulso cada 1,2 s; 2 = el doble. |
| `style` | `"chevron"` | «chevron»: chevrones en cascada; «tape»: cinta de flechas que corre de borde a borde. |
| `x` | `0.5` | Centro horizontal, de 0 a 1 (la cinta lo ignora si corre de costado). |
| `y` | `0.5` | Centro vertical, de 0 a 1 (la cinta lo ignora si corre hacia arriba o abajo). |

**Consejos**

- En vertical, direction «up» cerca del borde de abajo es el clásico «deslizá para ver más».
- La cinta (style «tape») funciona como separador o transición: ponela arriba o abajo de un título.
- El loop dura 36 cuadros a speed 1: cortá el clip en múltiplos de 36 para que cierre perfecto.

**Código:** [`src/elements/motion/Arrows.tsx`](../../src/elements/motion/Arrows.tsx) · exporta `cascadeLength`, `Arrows`, `arrowsEntry`

```bash
npx remotion render src/index.ts mg-arrows out/mg-arrows.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"direction":"right"}}'
```

> **Pedíselo a Claude:** Sumá **Flechas en loop** (`mg-arrows`) de Clapy en el segundo 5, con `direction` = "right". Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="mg-counter-ring"></a>

### Anillo con porcentaje

`mg-counter-ring` · 4 s · paleta de muestra `blanco-negro` · sonido: ding

![Anillo con porcentaje en 16:9, 9:16 y 1:1](../previews/mg-counter-ring.jpg)

Un anillo de progreso que cuenta de 0 al valor: el arco gira con una perilla en la punta, las marcas se encienden a su paso y al llegar el número rebota, sale un pulso y suena un «ding».

![Secuencia de Anillo con porcentaje](../previews/mg-counter-ring.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `value` | `87` | Porcentaje final, de 0 a 100. |
| `duration` | `66` | Cuadros que tarda en contar. |
| `delay` | `10` | Cuadro en el que empieza a contar. |
| `size` | `520` | Diámetro del anillo, en unidades u (las marcas salen un poco por fuera). |
| `label` | `"Completado"` | Texto chico debajo del número (vacío para ninguno). |
| `suffix` | `"%"` | Texto después del número, como «%» (vacío para ninguno). |
| `ticks` | `60` | Cantidad de marcas alrededor (0 para ninguna). |
| `x` | `0.5` | Centro horizontal, de 0 a 1 (en la demo se centra en el área segura). |
| `y` | `0.5` | Centro vertical, de 0 a 1 (en la demo se centra en el área segura). |
| `sound` | `true` | Si suena un «ding» cuando termina de contar. |

**Consejos**

- Para varios datos lado a lado, usá varios anillos con delay escalonado (cada 8–10 cuadros).
- Con value 100 y label «Listo» funciona como cierre de una carga.
- Dale al menos 45 cuadros de duration para que el número se pueda leer mientras sube.

**Código:** [`src/elements/motion/CounterRing.tsx`](../../src/elements/motion/CounterRing.tsx) · exporta `CounterRing`, `counterRingEntry`

```bash
npx remotion render src/index.ts mg-counter-ring out/mg-counter-ring.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro","props":{"label":"Completado"}}'
```

> **Pedíselo a Claude:** Sumá **Anillo con porcentaje** (`mg-counter-ring`) de Clapy en el segundo 5, con `label` = "Completado". Formato vertical 1080 y paleta `blanco-negro`.

---

<a id="mg-morph-blob"></a>

### Mancha líquida

`mg-morph-blob` · 5 s · paleta de muestra `aura`

![Mancha líquida en 16:9, 9:16 y 1:1](../previews/mg-morph-blob.jpg)

Una mancha orgánica que se deforma sin parar como un líquido, con contornos que la siguen como un eco y una palabra adentro. El loop cierra perfecto.

![Secuencia de Mancha líquida](../previews/mg-morph-blob.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `size` | `560` | Diámetro, en unidades u (en la demo se achica si no entra). |
| `wobble` | `0.45` | Cuánto se deforma, de 0 (un círculo) a 1 (muy líquida). |
| `loop` | `150` | Duración del loop en cuadros: la forma vuelve exacta al inicio. |
| `echoes` | `3` | Contornos que la siguen, de 0 a 4. |
| `text` | `"Hola"` | Texto adentro (vacío para ninguno). |
| `seed` | `0` | Semilla: cambiala para otra forma. |
| `x` | `0.5` | Centro horizontal, de 0 a 1 (en la demo se centra en el área segura). |
| `y` | `0.5` | Centro vertical, de 0 a 1 (en la demo se centra en el área segura). |

**Consejos**

- Detrás de un logo o de una cara recortada queda muy bien: bajale el wobble a 0,25 para que sea sutil.
- Hacé que el clip dure exactamente loop cuadros (o un múltiplo) y el loop cierra sin salto.
- Con text vacío y echoes 4 sirve como fondo animado para un título corto.

**Código:** [`src/elements/motion/MorphBlob.tsx`](../../src/elements/motion/MorphBlob.tsx) · exporta `MorphBlob`, `morphBlobEntry`

```bash
npx remotion render src/index.ts mg-morph-blob out/mg-morph-blob.mp4 --props='{"preset":"vertical-1080","palette":"aura","props":{"text":"Hola"}}'
```

> **Pedíselo a Claude:** Sumá **Mancha líquida** (`mg-morph-blob`) de Clapy en el segundo 5, con `text` = "Hola". Formato vertical 1080 y paleta `aura`.

---

<a id="mg-shape-grid"></a>

### Grilla de formas

`mg-shape-grid` · 6 s · paleta de muestra `crema-tinta`

![Grilla de formas en 16:9, 9:16 y 1:1](../previews/mg-shape-grid.jpg)

Una grilla suiza de formas que pasan de cuadrado a círculo y vuelven, girando 45° en cada paso, en una ola que cruza la grilla. Loop perfecto.

![Secuencia de Grilla de formas](../previews/mg-shape-grid.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `cols` | `0` | Columnas (0 = automático: 8 en horizontal, 6 en cuadrado, 4 en vertical). |
| `wave` | `"diagonal"` | Cómo cruza la ola: «diagonal», «radial» (desde el centro) o «rows» (por filas). |
| `speed` | `1` | Velocidad: 1 = un ciclo cuadrado → círculo → cuadrado cada 2 s. |
| `gap` | `0.24` | Espacio libre alrededor de cada forma, de 0 a 0,6 de la celda. |
| `checker` | `true` | Alterna formas llenas y huecas, como un tablero. |
| `marks` | `true` | Crucecitas en las intersecciones de la grilla. |

**Consejos**

- Sirve de fondo para un dato o de transición entre partes: con speed 2 se vuelve más nervioso.
- Con wave «radial» y cols impar la ola nace justo en el centro.
- El ciclo dura 60 cuadros a speed 1: cortá el clip en múltiplos de 60 para que cierre perfecto.

**Código:** [`src/elements/motion/ShapeGrid.tsx`](../../src/elements/motion/ShapeGrid.tsx) · exporta `ShapeGrid`, `shapeGridEntry`

```bash
npx remotion render src/index.ts mg-shape-grid out/mg-shape-grid.mp4 --props='{"preset":"vertical-1080","palette":"crema-tinta","props":{"wave":"diagonal"}}'
```

> **Pedíselo a Claude:** Sumá **Grilla de formas** (`mg-shape-grid`) de Clapy en el segundo 5, con `wave` = "diagonal". Formato vertical 1080 y paleta `crema-tinta`.

---

<a id="mg-orbit"></a>

### Órbitas

`mg-orbit` · 4 s · paleta de muestra `menta-tinta`

![Órbitas en 16:9, 9:16 y 1:1](../previews/mg-orbit.jpg)

Puntos que orbitan un centro en órbitas inclinadas, con estela, como un átomo. Sirve de loader o de fondo para un logo, y hace loop perfecto.

![Secuencia de Órbitas](../previews/mg-orbit.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `size` | `380` | Radio de la órbita exterior, en unidades u. |
| `rings` | `3` | Cantidad de órbitas, de 1 a 5. |
| `dots` | `2` | Puntos por órbita, de 1 a 4. |
| `tilt` | `0.55` | Inclinación: 0 = círculos planos; cerca de 1, elipses como un átomo. |
| `loop` | `120` | Cuadros de un ciclo completo (hace loop perfecto en ese largo). |
| `core` | `true` | Muestra el núcleo sólido con un pulso. |

**Consejos**

- Poné un logo o una inicial en el centro con core en false: las órbitas lo enmarcan.
- Para un loader que no canse, usá loop de 90 a 150 cuadros.
- Con tilt 0 queda más gráfico y plano; con 0,6, más tecnológico.

**Código:** [`src/elements/motion/Orbit.tsx`](../../src/elements/motion/Orbit.tsx) · exporta `Orbit`, `orbitEntry`

```bash
npx remotion render src/index.ts mg-orbit out/mg-orbit.mp4 --props='{"preset":"vertical-1080","palette":"menta-tinta"}'
```

> **Pedíselo a Claude:** Sumá **Órbitas** (`mg-orbit`) de Clapy en el segundo 5. Formato vertical 1080 y paleta `menta-tinta`.

---

<a id="mg-loaders"></a>

### Loaders

`mg-loaders` · 6 s · paleta de muestra `naranja-tinta`

![Loaders en 16:9, 9:16 y 1:1](../previews/mg-loaders.jpg)

Cuatro indicadores de carga que hacen loop perfecto: spinner, puntos que saltan, barra indeterminada y anillo. Para simular esperas, procesos o «pensando…».

![Secuencia de Loaders](../previews/mg-loaders.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `variant` | `"all"` | Cuál mostrar: spinner, dots, bar o ring («all» muestra los cuatro en grilla). |
| `size` | `220` | Tamaño de cada loader, en unidades u. |
| `speed` | `1` | Velocidad: 1 = normal, 2 = el doble. |

**Consejos**

- Los cuatro hacen loop exacto en 6 segundos (180 cuadros) a velocidad 1.
- Usá Loader con variant directo dentro de una tarjeta o un botón para simular un proceso.
- Con la barra o el anillo más un texto tipo «Generando…» queda muy de interfaz.

**Código:** [`src/elements/motion/Loaders.tsx`](../../src/elements/motion/Loaders.tsx) · exporta `Loader`, `loadersEntry`

```bash
npx remotion render src/index.ts mg-loaders out/mg-loaders.mp4 --props='{"preset":"vertical-1080","palette":"naranja-tinta","props":{"variant":"all"}}'
```

> **Pedíselo a Claude:** Sumá **Loaders** (`mg-loaders`) de Clapy en el segundo 5, con `variant` = "all". Formato vertical 1080 y paleta `naranja-tinta`.

---
