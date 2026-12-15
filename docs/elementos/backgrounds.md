<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Fondos

Fondos animados que funcionan detrás de cualquier cosa.

[← Catálogo](README.md) · 9 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Aura](#bg-aura) | `bg-aura` | 6 s | — |
| [Malla de color](#bg-gradient-mesh) | `bg-gradient-mesh` | 6 s | — |
| [Piso de grilla](#bg-grid-floor) | `bg-grid-floor` | 6 s | — |
| [Matriz de puntos](#bg-dots) | `bg-dots` | 6 s | — |
| [Semitono](#bg-halftone) | `bg-halftone` | 6 s | — |
| [Rayas en movimiento](#bg-stripes) | `bg-stripes` | 5 s | — |
| [Anillos](#bg-rings) | `bg-rings` | 5 s | — |
| [Partículas](#bg-particles) | `bg-particles` | 6 s | — |
| [Ruido (grano)](#bg-noise) | `bg-noise` | 3 s | — |

---

<a id="bg-aura"></a>

### Aura

`bg-aura` · 6 s · paleta de muestra `aura`

![Aura en 16:9, 9:16 y 1:1](../previews/bg-aura.jpg)

Manchas de color suaves que flotan sin parar, con grano de película. En las paletas de varios colores usa los acentos; en las de dos colores, la tinta muy transparente sobre el fondo.

![Secuencia de Aura](../previews/bg-aura.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `0.6` | Fuerza del color, de 0 a 1. Bajala si encima va mucho texto. |
| `speed` | `1` | Velocidad de la deriva (1 = lenta, 2 = el doble). |
| `blobs` | `5` | Cantidad de manchas, de 2 a 8. |
| `grain` | `0.1` | Opacidad del grano, de 0 a 1 (0 = sin grano). |
| `seed` | `3` | Semilla: cambiala para otra disposición de manchas. |

**Consejos**

- Es el fondo más seguro para títulos y placas: no tiene bordes duros que compitan con el texto.
- Funciona igual con cualquier duración porque deriva con ruido: no hay un corte de loop.
- Con paletas de dos colores queda sobrio; con aura, cinetica o neon, más vibrante.

**Código:** [`src/elements/backgrounds/Aura.tsx`](../../src/elements/backgrounds/Aura.tsx) · exporta `Aura`, `auraEntry`

```bash
npx remotion render src/index.ts bg-aura out/bg-aura.mp4 --props='{"preset":"vertical-1080","palette":"aura"}'
```

> **Pedíselo a Claude:** Sumá **Aura** (`bg-aura`) de Clapy de fondo en todo el video. Formato vertical 1080 y paleta `aura`.

---

<a id="bg-gradient-mesh"></a>

### Malla de color

`bg-gradient-mesh` · 6 s · paleta de muestra `cinetica`

![Malla de color en 16:9, 9:16 y 1:1](../previews/bg-gradient-mesh.jpg)

Un degradado tipo malla que se mueve lento: puntos de color que derivan y se mezclan con un leve remolino. En paletas de varios colores usa los acentos; en las de dos colores es un degradado entre fondo y tinta.

![Secuencia de Malla de color](../previews/bg-gradient-mesh.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `0.8` | Cuánto se alejan los colores del fondo, de 0 a 1. |
| `speed` | `1` | Velocidad con la que derivan los puntos de color. |
| `swirl` | `0.5` | Remolino del degradado, de 0 (liso) a 1 (muy ondulado). |
| `grain` | `0.07` | Opacidad del grano encima, de 0 a 1 (también evita el banding). |
| `seed` | `2` | Semilla: cambiala para otro recorrido. |

**Consejos**

- Es el fondo más colorido del catálogo: brilla con cinetica, aura o neon.
- Con una paleta de dos colores queda un degradado sobrio, ideal para placas con texto.
- Bajá intensity a 0,5 si el texto encima es chico o fino.

**Código:** [`src/elements/backgrounds/GradientMesh.tsx`](../../src/elements/backgrounds/GradientMesh.tsx) · exporta `GradientMesh`, `gradientMeshEntry`

```bash
npx remotion render src/index.ts bg-gradient-mesh out/bg-gradient-mesh.mp4 --props='{"preset":"vertical-1080","palette":"cinetica"}'
```

> **Pedíselo a Claude:** Sumá **Malla de color** (`bg-gradient-mesh`) de Clapy de fondo en todo el video. Formato vertical 1080 y paleta `cinetica`.

---

<a id="bg-grid-floor"></a>

### Piso de grilla

`bg-grid-floor` · 6 s · paleta de muestra `neon`

![Piso de grilla en 16:9, 9:16 y 1:1](../previews/bg-grid-floor.jpg)

Una grilla en perspectiva que avanza hacia la cámara sin fin, con un resplandor en el horizonte, un sol rayado y estrellas. Estética synthwave, pero con los colores de la paleta.

![Secuencia de Piso de grilla](../previews/bg-grid-floor.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `0.7` | Fuerza de líneas, resplandor y sol, de 0 a 1. |
| `speed` | `1` | Velocidad de avance (1 ≈ una celda y algo por segundo). |
| `horizon` | `0.62` | Altura del horizonte: 0 arriba, 1 abajo. |
| `cell` | `170` | Ancho de una celda en el borde inferior, en unidades u. |
| `sun` | `true` | Muestra el sol rayado sobre el horizonte. |
| `stars` | `true` | Muestra estrellas titilando en el cielo. |

**Consejos**

- Poné el texto arriba del horizonte: el piso tiene más movimiento que el cielo.
- Con neon o cinetica queda bien retro; con amarillo-negro, más técnico.
- Para un tono más calmo bajá speed a 0,5 y apagá las estrellas.

**Código:** [`src/elements/backgrounds/GridFloor.tsx`](../../src/elements/backgrounds/GridFloor.tsx) · exporta `GridFloor`, `gridFloorEntry`

```bash
npx remotion render src/index.ts bg-grid-floor out/bg-grid-floor.mp4 --props='{"preset":"vertical-1080","palette":"neon"}'
```

> **Pedíselo a Claude:** Sumá **Piso de grilla** (`bg-grid-floor`) de Clapy de fondo en todo el video. Formato vertical 1080 y paleta `neon`.

---

<a id="bg-dots"></a>

### Matriz de puntos

`bg-dots` · 6 s · paleta de muestra `lima-negro`

![Matriz de puntos en 16:9, 9:16 y 1:1](../previews/bg-dots.jpg)

Una matriz de puntos donde pasan ondas de puntos «encendidos», como un cartel de LEDs. Look binario y digital que se mueve sin fin.

![Secuencia de Matriz de puntos](../previews/bg-dots.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `0.6` | Fuerza de los puntos, de 0 a 1. |
| `spacing` | `38` | Distancia entre puntos, en unidades u (más chico = más denso). |
| `speed` | `1` | Velocidad de las ondas. |
| `angle` | `24` | Dirección en la que viaja la onda, en grados (0 = hacia la derecha, 90 = hacia abajo). |
| `shape` | `"dot"` | «dot»: puntos redondos; «square»: píxeles cuadrados. |
| `seed` | `0` | Semilla del ruido y de los parpadeos. |

**Consejos**

- Con shape «square» y spacing chico parece una pantalla de píxeles.
- Ideal para temas de tecnología, datos o IA; combina con textos en fuente mono.
- Si el texto es chico, bajá intensity a 0,4 para que las ondas no distraigan.

**Código:** [`src/elements/backgrounds/Dots.tsx`](../../src/elements/backgrounds/Dots.tsx) · exporta `Dots`, `dotsEntry`

```bash
npx remotion render src/index.ts bg-dots out/bg-dots.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"shape":"dot"}}'
```

> **Pedíselo a Claude:** Sumá **Matriz de puntos** (`bg-dots`) de Clapy de fondo en todo el video, con `shape` = "dot". Formato vertical 1080 y paleta `lima-negro`.

---

<a id="bg-halftone"></a>

### Semitono

`bg-halftone` · 6 s · paleta de muestra `rojo-negro`

![Semitono en 16:9, 9:16 y 1:1](../previews/bg-halftone.jpg)

Una trama de semitono como la de imprenta: el tamaño de cada punto sigue un degradado animado, que se hincha hasta ser tinta sólida y se desvanece. Look de afiche y cómic.

![Secuencia de Semitono](../previews/bg-halftone.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `0.6` | Opacidad de la trama, de 0 a 1. |
| `cell` | `26` | Tamaño de la celda en unidades u (más grande = puntos más gordos). |
| `angle` | `45` | Ángulo de la trama en grados (45 es el clásico de imprenta). |
| `speed` | `1` | Velocidad con la que se mueve el degradado. |
| `shape` | `"circle"` | «circle»: puntos redondos; «square»: rombos. |
| `seed` | `5` | Semilla: cambiala para otro recorrido de las manchas. |

**Consejos**

- En crema-tinta parece papel impreso; en rojo-negro, afiche pop.
- Celdas grandes (40 o más) se leen mejor en vertical y en pantallas chicas.
- Poné el texto con fondo sólido o subí el contraste si cae sobre una zona de tinta llena.

**Código:** [`src/elements/backgrounds/Halftone.tsx`](../../src/elements/backgrounds/Halftone.tsx) · exporta `Halftone`, `halftoneEntry`

```bash
npx remotion render src/index.ts bg-halftone out/bg-halftone.mp4 --props='{"preset":"vertical-1080","palette":"rojo-negro","props":{"shape":"circle"}}'
```

> **Pedíselo a Claude:** Sumá **Semitono** (`bg-halftone`) de Clapy de fondo en todo el video, con `shape` = "circle". Formato vertical 1080 y paleta `rojo-negro`.

---

<a id="bg-stripes"></a>

### Rayas en movimiento

`bg-stripes` · 5 s · paleta de muestra `amarillo-negro`

![Rayas en movimiento en 16:9, 9:16 y 1:1](../previews/bg-stripes.jpg)

Rayas diagonales que avanzan sin fin, estilo cinta de peligro. Ángulo, ancho y velocidad configurables; en paletas de varios colores cada raya toma el acento siguiente.

![Secuencia de Rayas en movimiento](../previews/bg-stripes.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `0.45` | Opacidad de las rayas, de 0 a 1 (1 = cinta de peligro a todo contraste). |
| `angle` | `45` | Inclinación en grados: 0 = horizontales, 45 = diagonales, 90 = verticales. |
| `width` | `64` | Ancho de cada raya en unidades u (el hueco mide lo mismo). |
| `speed` | `48` | Velocidad en u por segundo (negativo = hacia el otro lado). |
| `focus` | `0.6` | Cuánto se aclaran en el centro, de 0 a 1, para dejar lugar al texto. |

**Consejos**

- Con intensity 1 y focus 0 es una cinta de peligro a pantalla completa: usala sola, sin texto encima.
- Para «en construcción», «atención» o «spoiler», combiná con un título en Anton.
- Rayas anchas y lentas se ven más premium que finas y rápidas (las finas hacen moiré en pantallas chicas).

**Código:** [`src/elements/backgrounds/Stripes.tsx`](../../src/elements/backgrounds/Stripes.tsx) · exporta `Stripes`, `stripesEntry`

```bash
npx remotion render src/index.ts bg-stripes out/bg-stripes.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro"}'
```

> **Pedíselo a Claude:** Sumá **Rayas en movimiento** (`bg-stripes`) de Clapy de fondo en todo el video. Formato vertical 1080 y paleta `amarillo-negro`.

---

<a id="bg-rings"></a>

### Anillos

`bg-rings` · 5 s · paleta de muestra `cian-negro`

![Anillos en 16:9, 9:16 y 1:1](../previews/bg-rings.jpg)

Anillos concéntricos que laten hacia afuera sin fin, con anillos punteados que giran entre ellos. Con pulse alto parece un sonar o un latido; con pulse 0, un flujo continuo.

![Secuencia de Anillos](../previews/bg-rings.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `0.55` | Fuerza de los anillos, de 0 a 1. |
| `spacing` | `92` | Distancia entre anillos, en unidades u. |
| `beat` | `30` | Cuadros por pulso: a 30 cuadros por segundo, 30 = un pulso por segundo (15 = 120 BPM). |
| `pulse` | `0.8` | 0 = avanzan a velocidad constante; 1 = saltan en cada pulso y frenan suave. |
| `x` | `0.5` | Centro horizontal, de 0 (izquierda) a 1 (derecha). |
| `y` | `0.5` | Centro vertical, de 0 (arriba) a 1 (abajo). |

**Consejos**

- Sincronizá beat con la música: 15 cuadros son 120 BPM, 20 son 90 BPM.
- Corré el centro (x, y) detrás de un logo o de la cara del presentador para enfocar la atención.
- Con pulse 0 y spacing grande queda hipnótico y muy calmo.

**Código:** [`src/elements/backgrounds/Rings.tsx`](../../src/elements/backgrounds/Rings.tsx) · exporta `Rings`, `ringsEntry`

```bash
npx remotion render src/index.ts bg-rings out/bg-rings.mp4 --props='{"preset":"vertical-1080","palette":"cian-negro"}'
```

> **Pedíselo a Claude:** Sumá **Anillos** (`bg-rings`) de Clapy de fondo en todo el video. Formato vertical 1080 y paleta `cian-negro`.

---

<a id="bg-particles"></a>

### Partículas

`bg-particles` · 6 s · paleta de muestra `violeta-crema`

![Partículas en 16:9, 9:16 y 1:1](../previews/bg-particles.jpg)

Cuadrados, puntos, anillos y cruces que flotan con profundidad: los cercanos son más grandes, rápidos y brillantes. Derivan sin fin y siempre igual en cada render (semilla).

![Secuencia de Partículas](../previews/bg-particles.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `intensity` | `0.7` | Fuerza de las partículas, de 0 a 1. |
| `count` | `70` | Cantidad de partículas, de 20 a 200. |
| `speed` | `1` | Velocidad de la deriva (1 = flotan lento). |
| `direction` | `"up"` | Hacia dónde flotan: up, down, left o right. |
| `paper` | `true` | Pinta el fondo con el color de la paleta. Apagalo para poner las partículas encima de otro fondo. |
| `seed` | `4` | Semilla: cambiala para otra distribución. |

**Consejos**

- Con direction «up» transmite ligereza; con «down», calma (como nieve).
- Para un fondo detrás de mucho texto, usá count 40 e intensity 0,5.
- Combina con bg-aura: poné el aura primero y encima las partículas con paper en false.

**Código:** [`src/elements/backgrounds/Particles.tsx`](../../src/elements/backgrounds/Particles.tsx) · exporta `Particles`, `particlesEntry`

```bash
npx remotion render src/index.ts bg-particles out/bg-particles.mp4 --props='{"preset":"vertical-1080","palette":"violeta-crema","props":{"direction":"up"}}'
```

> **Pedíselo a Claude:** Sumá **Partículas** (`bg-particles`) de Clapy de fondo en todo el video, con `direction` = "up". Formato vertical 1080 y paleta `violeta-crema`.

---

<a id="bg-noise"></a>

### Ruido (grano)

`bg-noise` · 3 s · paleta de muestra `blanco-negro`

![Ruido (grano) en 16:9, 9:16 y 1:1](../previews/bg-noise.jpg)

Grano de película animado, en los colores de la paleta, que se pone encima de cualquier cosa: grabaciones, fondos o títulos. Le da textura y disimula el banding de los degradados.

![Secuencia de Ruido (grano)](../previews/bg-noise.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `opacity` | `0.2` | Opacidad, de 0 a 1. Entre 0,1 y 0,25 encima de video; más para un look sucio. |
| `size` | `1` | Tamaño del grano: 1 = fino, 2 = grueso. |
| `refresh` | `1` | Cada cuántos cuadros cambia el grano: 1 = en cada cuadro, 2 = más cinematográfico. |
| `mode` | `"duo"` | «duo»: motas de tinta y de fondo; «ink» o «paper»: solo de un color. |
| `seed` | `0` | Semilla del grano. |

**Consejos**

- Ponelo al final de la escena, encima de todo: es transparente y no tapa nada.
- Sobre degradados oscuros (como bg-gradient-mesh) evita las franjas de banding.
- Con refresh 2 y size 1,5 queda más analógico; con opacidad alta, muy sucio.

**Código:** [`src/elements/backgrounds/Noise.tsx`](../../src/elements/backgrounds/Noise.tsx) · exporta `Noise`, `noiseEntry`

```bash
npx remotion render src/index.ts bg-noise out/bg-noise.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro","props":{"mode":"duo"}}'
```

> **Pedíselo a Claude:** Sumá **Ruido (grano)** (`bg-noise`) de Clapy de fondo en todo el video, con `mode` = "duo". Formato vertical 1080 y paleta `blanco-negro`.

---
