<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->

# Cierres

Finales: firmas, tarjetas de cierre, llamados a la acción y créditos.

[← Catálogo](README.md) · 5 elementos · cada vista previa muestra 16:9, 9:16 y 1:1

| Elemento | id | Duración | Sonido |
| --- | --- | --- | --- |
| [Firma](#outro-signature) | `outro-signature` | 5 s | pop, swish-up, swoosh, click, tick, ding |
| [Placa final](#outro-end-card) | `outro-end-card` | 6 s | swoosh, pop, tick, click, ding |
| [Seguime](#outro-follow-cta) | `outro-follow-cta` | 5 s | tick, pop, click, ding, sparkle, swoosh |
| [Créditos](#outro-credits) | `outro-credits` | 6 s | swish-up, tick, pop, ding |
| [Logo que se arma](#outro-logo-resolve) | `outro-logo-resolve` | 5 s | swoosh, hit, impact, sparkle, swish-up, whoosh |

---

<a id="outro-signature"></a>

### Firma

`outro-signature` · 5 s · paleta de muestra `blanco-negro` · sonido: pop, swish-up, swoosh, click, tick, ding

![Firma en 16:9, 9:16 y 1:1](../previews/outro-signature.jpg)

El cierre que hace juego con el «Portal cinético»: un punto salta y abre un círculo, el monograma se escribe, el nombre se arma y queda respirando antes de desarmarse sobre el fondo.

![Secuencia de Firma](../previews/outro-signature.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `name` | `"Martina Sol"` | Nombre completo. La primera palabra va en el color principal y el resto en un acento (en paletas dúo, calado). |
| `subtitle` | `"Directora creativa"` | Línea chica en mono debajo del nombre (rol, canal o lema). Vacío para no mostrarla. |
| `monogram` | `"MS"` | Iniciales que se dibujan con trazos (letras A–Z y números). Vacío usa las iniciales del nombre. |
| `sound` | `true` | Si suenan el punto, el barrido, los trazos, el tipeo y el salto final. |

**Consejos**

- Usala con los mismos textos que la intro «Portal cinético» (intro-kinetic-gate): el video abre y cierra con la misma firma.
- Termina en el color de fondo liso: podés cortar a negro o encadenar una placa final sin saltos.

**Código:** [`src/elements/outros/Signature.tsx`](../../src/elements/outros/Signature.tsx) · exporta `Signature`, `signatureEntry`

```bash
npx remotion render src/index.ts outro-signature out/outro-signature.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro","props":{"name":"Martina Sol"}}'
```

> **Pedíselo a Claude:** Sumá **Firma** (`outro-signature`) de Clapy al final del video, con `name` = "Martina Sol". Formato vertical 1080 y paleta `blanco-negro`.

---

<a id="outro-end-card"></a>

### Placa final

`outro-end-card` · 6 s · paleta de muestra `naranja-tinta` · sonido: swoosh, pop, tick, click, ding

![Placa final en 16:9, 9:16 y 1:1](../previews/outro-end-card.jpg)

Placa de cierre con «Gracias por mirar», un botón de suscripción que un cursor aprieta y dos espacios marcados para los videos sugeridos. Al costado en horizontal, apilado en vertical.

![Secuencia de Placa final](../previews/outro-end-card.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `title` | `"Gracias por mirar"` | Título grande de cierre. |
| `kicker` | `"Fin del episodio"` | Línea chica en mono arriba del título. Vacío para no mostrarla. |
| `cta` | `"Suscribite"` | Texto del botón antes del clic. |
| `ctaDone` | `"Suscripto"` | Texto del botón después del clic. |
| `slots` | `["Próximo video","Mirá también"]` | Etiquetas de los espacios para videos (uno o dos). Los espacios quedan vacíos para poner encima las tarjetas de la plataforma. |
| `sound` | `true` | Si suenan las entradas, la campanita, el clic y el «ding». |

**Consejos**

- Pensada para la pantalla final de YouTube: alargá la duración (de 5 a 20 segundos) y ubicá las tarjetas de video sobre los recuadros punteados.
- Todo sale en los últimos 18 cuadros: si la alargás, el cierre se mantiene quieto más tiempo y la salida queda al final.

**Código:** [`src/elements/outros/EndCard.tsx`](../../src/elements/outros/EndCard.tsx) · exporta `EndCard`, `endCardEntry`

```bash
npx remotion render src/index.ts outro-end-card out/outro-end-card.mp4 --props='{"preset":"vertical-1080","palette":"naranja-tinta","props":{"title":"Gracias por mirar"}}'
```

> **Pedíselo a Claude:** Sumá **Placa final** (`outro-end-card`) de Clapy al final del video, con `title` = "Gracias por mirar". Formato vertical 1080 y paleta `naranja-tinta`.

---

<a id="outro-follow-cta"></a>

### Seguime

`outro-follow-cta` · 5 s · paleta de muestra `cian-negro` · sonido: tick, pop, click, ding, sparkle, swoosh

![Seguime en 16:9, 9:16 y 1:1](../previews/outro-follow-cta.jpg)

Llamado a seguir la cuenta: el título rebota letra por letra, aparece el usuario en una píldora y tres botones (reproducir, campanita y corazón) se encienden uno por uno.

![Secuencia de Seguime](../previews/outro-follow-cta.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `title` | `"Seguime"` | Título grande (una o dos palabras). |
| `handle` | `"@martinasol"` | Usuario o dirección que aparece en la píldora. Vacío para no mostrarla. |
| `sound` | `true` | Si suenan las letras, los botones, el clic, la campanita y el corazón. |

**Consejos**

- Sirve para cerrar reels y shorts: en vertical todo se apila en una columna centrada.
- Los íconos son genéricos (no son logos de plataformas), así que funciona para cualquier red.

**Código:** [`src/elements/outros/FollowCta.tsx`](../../src/elements/outros/FollowCta.tsx) · exporta `FollowCta`, `followCtaEntry`

```bash
npx remotion render src/index.ts outro-follow-cta out/outro-follow-cta.mp4 --props='{"preset":"vertical-1080","palette":"cian-negro","props":{"title":"Seguime"}}'
```

> **Pedíselo a Claude:** Sumá **Seguime** (`outro-follow-cta`) de Clapy al final del video, con `title` = "Seguime". Formato vertical 1080 y paleta `cian-negro`.

---

<a id="outro-credits"></a>

### Créditos

`outro-credits` · 6 s · paleta de muestra `blanco-negro` · sonido: swish-up, tick, pop, ding

![Créditos en 16:9, 9:16 y 1:1](../previews/outro-credits.jpg)

Créditos que suben con un arranque y un frenado suaves debajo de un título fijo, y terminan quietos en el monograma y el nombre de quien firma.

![Secuencia de Créditos](../previews/outro-credits.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `title` | `"Créditos"` | Título fijo arriba. Vacío para que los créditos usen toda la altura. |
| `credits` | `[{"role":"Idea y dirección","name":"Martina Sol"},{"role":"Gu…` | Lista de créditos, cada uno con `role` (rol, chico en mono) y `name` (nombre, grande). Los nombres largos se achican para entrar. |
| `name` | `"Martina Sol"` | Nombre con el que termina la lista, debajo del monograma. |
| `monogram` | `"MS"` | Iniciales que se dibujan al final (letras A–Z y números). Vacío usa las iniciales del nombre. |
| `sound` | `true` | Si suenan el arranque, un tic suave por cada crédito y el cierre. |

**Consejos**

- La velocidad se adapta a la duración: con muchos créditos, alargá el video para que se puedan leer (alrededor de un segundo por crédito).
- En horizontal el rol y el nombre van enfrentados; en vertical se apilan centrados.

**Código:** [`src/elements/outros/Credits.tsx`](../../src/elements/outros/Credits.tsx) · exporta `Credits`, `creditsEntry`

```bash
npx remotion render src/index.ts outro-credits out/outro-credits.mp4 --props='{"preset":"vertical-1080","palette":"blanco-negro","props":{"title":"Créditos"}}'
```

> **Pedíselo a Claude:** Sumá **Créditos** (`outro-credits`) de Clapy al final del video, con `title` = "Créditos". Formato vertical 1080 y paleta `blanco-negro`.

---

<a id="outro-logo-resolve"></a>

### Logo que se arma

`outro-logo-resolve` · 5 s · paleta de muestra `amarillo-negro` · sonido: swoosh, hit, impact, sparkle, swish-up, whoosh

![Logo que se arma en 16:9, 9:16 y 1:1](../previews/outro-logo-resolve.jpg)

Cuatro formas planas entran girando desde las esquinas y encajan en una marca con un golpe cada una; un brillo la cruza y el nombre sale de atrás con su bajada.

![Secuencia de Logo que se arma](../previews/outro-logo-resolve.sec.jpg)

| Prop | Por defecto | Qué hace |
| --- | --- | --- |
| `name` | `"Estudio Sol"` | Nombre de la marca, al lado de la marca en horizontal y debajo en vertical. |
| `tagline` | `"Diseño en movimiento"` | Bajada chica en mono. Vacío para no mostrarla. |
| `sound` | `true` | Si suenan las entradas, los encastres, el brillo y la salida. |

**Consejos**

- La marca está hecha de formas genéricas: sirve como logo provisorio o para cerrar con el nombre de un proyecto.
- En paletas multicolor cada pieza toma un acento distinto; en dúo, el brillo es un corte del color de fondo.

**Código:** [`src/elements/outros/LogoResolve.tsx`](../../src/elements/outros/LogoResolve.tsx) · exporta `LogoResolve`, `logoResolveEntry`

```bash
npx remotion render src/index.ts outro-logo-resolve out/outro-logo-resolve.mp4 --props='{"preset":"vertical-1080","palette":"amarillo-negro","props":{"name":"Estudio Sol"}}'
```

> **Pedíselo a Claude:** Sumá **Logo que se arma** (`outro-logo-resolve`) de Clapy al final del video, con `name` = "Estudio Sol". Formato vertical 1080 y paleta `amarillo-negro`.

---
