# Anatomía de un video

Todos los elementos que puede tener un video, en el orden en que aparecen: qué son, cuándo
conviene usarlos, cuánto duran y dónde van en cada formato. Al lado de cada uno, el elemento de
Clapy que lo resuelve.

## Apertura (los primeros 3 segundos)

En redes, la mayoría decide en los primeros segundos si sigue mirando. Lo primero que se ve tiene
que decir de qué se trata el video.

| Elemento | Qué es | Duración | En Clapy |
| --- | --- | --- | --- |
| Gancho | Una frase o una imagen que da ganas de seguir mirando («3 errores que…») | 1–3 s | [`intro-kinetic-type`](elementos/intros.md#intro-kinetic-type), [`txt-word-pop`](elementos/text.md#txt-word-pop), [`intro-duo-slam`](elementos/intros.md#intro-duo-slam) |
| Intro con nombre o logo | Presenta quién habla o de qué marca es | 2–5 s | [`intro-kinetic-gate`](elementos/intros.md#intro-kinetic-gate), [`intro-logo-orbit`](elementos/intros.md#intro-logo-orbit), [`intro-circle-burst`](elementos/intros.md#intro-circle-burst) |
| Cuenta regresiva | Genera expectativa antes de un lanzamiento o un vivo | 3 s | [`intro-countdown`](elementos/intros.md#intro-countdown) |
| Título del video | El tema, grande | 2–3 s | [`intro-split-reveal`](elementos/intros.md#intro-split-reveal), [`intro-stripes`](elementos/intros.md#intro-stripes), [`txt-stacked-title`](elementos/text.md#txt-stacked-title) |

- **Horizontal (YouTube):** podés darte el lujo de una intro de marca de 3 a 5 segundos.
- **Vertical (Shorts, Reels, TikTok):** el gancho va primero y la intro, si la hay, dura menos de
  2 segundos.
- **Cuadrado y 4:5 (feeds):** muchos lo miran sin sonido: el gancho tiene que leerse.

## Desarrollo

| Elemento | Qué es | Cuándo | En Clapy |
| --- | --- | --- | --- |
| Lower third | Nombre y rol de quien habla, abajo | La primera vez que aparece alguien, 4–6 s | [`ov-lower-third`](elementos/overlays.md#ov-lower-third) |
| Subtítulos | El texto de lo que se dice | Siempre en redes: mucha gente mira sin sonido | [`txt-captions`](elementos/text.md#txt-captions) |
| Palabras clave | Una palabra importante que salta a la pantalla | Para remarcar, no en cada frase | [`txt-word-pop`](elementos/text.md#txt-word-pop), [`txt-marker-highlight`](elementos/text.md#txt-marker-highlight) |
| Placa de capítulo | Separa partes de un video largo | Al empezar cada parte | [`ov-chapter`](elementos/overlays.md#ov-chapter) |
| Barra de progreso | Cuánto falta y en qué parte estás | Videos largos, tutoriales | [`ov-progress`](elementos/overlays.md#ov-progress) |
| Aviso o notificación | Un dato extra sin cortar el video («Podés calibrarlo desde el tutorial») | Sobre grabaciones de pantalla | [`ov-toast`](elementos/overlays.md#ov-toast) |
| Señalador | Marca dónde mirar en una pantalla | Demos de producto, tutoriales | [`ov-callout`](elementos/overlays.md#ov-callout), [`ov-cursor-click`](elementos/overlays.md#ov-cursor-click) |
| Dato o cifra | Un número que impacta | Resultados, estadísticas | [`txt-big-number`](elementos/text.md#txt-big-number), [`ov-stat-pill`](elementos/overlays.md#ov-stat-pill), [`mg-counter-ring`](elementos/motion.md#mg-counter-ring) |
| Cita | Una frase destacada con su autor | Testimonios, entrevistas | [`txt-quote`](elementos/text.md#txt-quote) |
| Lista | Pasos o puntos que se van tildando | Tutoriales, resúmenes | [`ov-checklist`](elementos/overlays.md#ov-checklist) |
| Etiqueta | Una palabra corta en una esquina (EN VIVO, NUEVO, DEMO) | Contexto rápido | [`ov-tag`](elementos/overlays.md#ov-tag), [`ov-sticker`](elementos/overlays.md#ov-sticker) |
| Marquesina | Una franja de texto que corre | Noticias, eventos, energía | [`txt-marquee`](elementos/text.md#txt-marquee) |

### Cómo mostrar grabaciones

| Situación | Solución | En Clapy |
| --- | --- | --- |
| Grabaste la pantalla con el navegador y la barra de Windows | Recortá arriba y abajo, mostrala entera sin zoom y usá las bandas para un aviso | [`fr-screen-letterbox`](elementos/frames.md#fr-screen-letterbox) |
| Una app de celular | Dentro de un celular dibujado | [`fr-device-phone`](elementos/frames.md#fr-device-phone) |
| Una web o un sistema | Dentro de una ventana o de una laptop | [`fr-browser-window`](elementos/frames.md#fr-browser-window), [`fr-device-laptop`](elementos/frames.md#fr-device-laptop) |
| Tu cara y la pantalla a la vez | Cámara en burbuja en una esquina | [`fr-pip`](elementos/frames.md#fr-pip) |
| Comparar dos cosas | Pantalla partida: lado a lado en horizontal, una arriba de otra en vertical | [`fr-split-screen`](elementos/frames.md#fr-split-screen) |
| Varias tomas cortas | Grilla o collage | [`fr-grid-collage`](elementos/frames.md#fr-grid-collage), [`fr-polaroid-stack`](elementos/frames.md#fr-polaroid-stack) |

### Transiciones

| Tipo | Cuándo | En Clapy |
| --- | --- | --- |
| Corte seco | Dentro de una misma escena. Es la transición más usada | (sin elemento) |
| Transición de marca | Entre partes del video; siempre la misma, para que se reconozca | [`tr-pixel-portal`](elementos/transitions.md#tr-pixel-portal), [`tr-circle-iris`](elementos/transitions.md#tr-circle-iris), [`tr-stripes`](elementos/transitions.md#tr-stripes) |
| Con ritmo | En un golpe de la música | [`tr-flash-invert`](elementos/transitions.md#tr-flash-invert), [`tr-glitch-cut`](elementos/transitions.md#tr-glitch-cut) |
| De movimiento | Para seguir una dirección o acelerar | [`tr-whip-pan`](elementos/transitions.md#tr-whip-pan), [`tr-push-bar`](elementos/transitions.md#tr-push-bar), [`tr-zoom-through`](elementos/transitions.md#tr-zoom-through) |

### Fondos y acentos

Para las partes sin grabación (títulos, datos, citas) o detrás de un marco:
[`bg-aura`](elementos/backgrounds.md#bg-aura), [`bg-grid-floor`](elementos/backgrounds.md#bg-grid-floor),
[`bg-dots`](elementos/backgrounds.md#bg-dots), [`bg-stripes`](elementos/backgrounds.md#bg-stripes) y
los demás [fondos](elementos/backgrounds.md). Para acentuar un momento:
[`mg-burst`](elementos/motion.md#mg-burst), [`mg-line-draw`](elementos/motion.md#mg-line-draw),
[`mg-confetti`](elementos/motion.md#mg-confetti) y los demás [motion graphics](elementos/motion.md).

## Cierre

| Elemento | Qué es | Duración | En Clapy |
| --- | --- | --- | --- |
| Resumen | La idea principal en una frase | 2–4 s | [`txt-stacked-title`](elementos/text.md#txt-stacked-title) |
| Llamado a la acción | Qué querés que haga quien mira: seguir, suscribirse, comentar | 2–4 s | [`outro-follow-cta`](elementos/outros.md#outro-follow-cta) |
| Pantalla final | Agradecimiento y los próximos videos | 5–20 s en YouTube | [`outro-end-card`](elementos/outros.md#outro-end-card) |
| Firma | Tu nombre o tu marca, para cerrar | 2–4 s | [`outro-signature`](elementos/outros.md#outro-signature), [`outro-logo-resolve`](elementos/outros.md#outro-logo-resolve) |
| Créditos | Quién hizo qué | Lo necesario | [`outro-credits`](elementos/outros.md#outro-credits) |

- En **YouTube**, la pantalla final con los videos sugeridos puede durar hasta 20 segundos: dejá
  lugar libre para ellos.
- En **vertical**, el video se repite solo: un cierre que empalme con el principio hace que lo
  miren dos veces.

## Sonido

| Capa | Qué es | Ver |
| --- | --- | --- |
| Voz | Lo más importante: siempre adelante | [Sonido](sonido.md#volúmenes-y-mezcla) |
| Música | Marca el ritmo y la emoción; baja cuando hay voz | [Sonido](sonido.md#volúmenes-y-mezcla) |
| Efectos | Acompañan cada movimiento: whoosh, golpes, tics | [Sonido](sonido.md#los-efectos) |
| Gráficos que reaccionan al audio | Ondas y anillos para podcasts y música | [Audio visual](elementos/audio.md) |

## Por formato, de un vistazo

| | Horizontal 16:9 | Vertical 9:16 | Cuadrado y 4:5 |
| --- | --- | --- | --- |
| Gancho | En los primeros 5 s | En el primer segundo | En el primer segundo, que se lea sin sonido |
| Intro de marca | 3–5 s | 1–2 s o nada | 1–2 s |
| Texto | Abajo o a un costado | Al centro, arriba de los botones | Al centro |
| Subtítulos | Opcionales | Casi obligatorios | Obligatorios |
| Lower third | Abajo a la izquierda | Abajo al centro, por encima del área de los botones | Abajo a la izquierda |
| Pantalla final | Hasta 20 s | Corta o un loop | Corta |

Los elementos de Clapy ya aplican estas reglas de posición en cada formato.
