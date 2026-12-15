# Sonido

El sonido es la mitad del efecto: una transición sin whoosh se siente vacía y un título que cae
sin golpe pierde peso. Clapy trae **16 efectos de sonido** y un ritmo de prueba, todos sintetizados
desde cero por código.

## Los efectos

| Nombre | Dura | Cómo suena | Para |
| --- | --- | --- | --- |
| `whoosh` | 1 s | Aire que pasa de grave a agudo | Transiciones, barridos, cosas que cruzan |
| `whoosh-reverse` | 1 s | Aire que crece y se corta | Justo antes de un corte o una aparición |
| `swoosh` | 0,45 s | Un pase corto y rápido | Paneles, tarjetas, lower thirds |
| `swish-up` | 0,6 s | Un barrido que sube | Cosas que suben, menús, subtítulos |
| `hit` | 0,9 s | Golpe con cuerpo | El final de una intro, un título que cae |
| `impact` | 1,4 s | Golpe grave y largo, cinematográfico | Revelaciones, logos, el gran momento |
| `bass-drop` | 1,8 s | Caída de un bajo grave | Drops, cambios de escena con música |
| `tick` | 0,07 s | Un tic seco | Letras, números que cuentan, segundos |
| `click` | 0,04 s | Un clic de mouse | Cursores, botones, grabaciones de pantalla |
| `pop` | 0,2 s | Una burbuja | Etiquetas, stickers, íconos que aparecen |
| `ding` | 1,5 s | Una campanita | Notificaciones, logros, checklists |
| `sparkle` | 1 s | Brillitos | Algo nuevo, mágico o terminado |
| `glitch` | 0,6 s | Interferencia digital | Glitches, cortes tech, errores |
| `riser` | 2,2 s | Tensión que sube | La previa de un drop o de un título |
| `shutter` | 0,3 s | Un obturador de cámara | Fotos, capturas, persianas |
| `type` | 1,2 s | Teclas de una máquina de escribir | Textos que se tipean, terminales |

Los archivos están en [`public/sfx`](../public/sfx) (WAV, 48 kHz, estéreo). Como no salen de
ninguna librería de sonidos, se pueden usar en cualquier proyecto, también comercial.

Para regenerarlos (o cambiarlos), editá [`tools/sfx.mjs`](../tools/sfx.mjs) y corré:

```bash
npm run sfx
```

## Usarlos

```tsx
import { Sfx } from "../system";

<Sfx name="whoosh" at={12} volume={0.8} enabled={sound} />
```

- `at`: el cuadro en el que arranca (relativo al elemento).
- `volume`: de 0 a 1.
- `enabled`: todos los elementos con sonido tienen la prop `sound`; con `false` quedan mudos.

Para apagar el sonido de un elemento desde la línea de comandos:

```bash
npx remotion render src/index.ts intro-kinetic-gate out/intro.mp4 --props='{"props":{"sound":false}}'
```

## Sincronizar

- Un **whoosh** arranca 3 a 6 cuadros **antes** del movimiento más rápido de la transición, así
  el pico de aire coincide con el cruce.
- Un **golpe** (`hit`, `impact`) va **en el cuadro exacto** en que algo aterriza.
- Un **riser** termina justo donde empieza el golpe o la transición.
- Los **tics** de letras o números van uno por letra, pero si son más de 12 por segundo usá uno
  cada dos: si no, suena a ruido.

## Volúmenes y mezcla

| Capa | Dónde va | Ejemplo con `volume` |
| --- | --- | --- |
| Voz | Siempre adelante | 1 |
| Efectos | Por debajo de la voz | 0,4–0,8 |
| Música de fondo con voz | Bien abajo | 0,1–0,2 |
| Música sin voz (intro, cierre) | Arriba | 0,6–0,9 |

- **Baja la música cuando alguien habla** (ducking). En Remotion, el volumen puede ser una función
  del cuadro:

  ```tsx
  <Html5Audio src={staticFile("musica.mp3")} volume={(f) => interpolate(f, [0, 30, 60, 90], [0.8, 0.8, 0.15, 0.15], { extrapolateRight: "clamp" })} />
  ```

- **Loudness final:** YouTube y la mayoría de las redes normalizan alrededor de −14 LUFS. Apuntá a
  eso, con picos por debajo de −1 dBTP. Con ffmpeg:

  ```bash
  ffmpeg -i video.mp4 -af loudnorm=I=-14:TP=-1:LRA=11 -c:v copy video-final.mp4
  ```

- Para medir: `ffmpeg -i video.mp4 -af ebur128 -f null -` y mirá el valor `I:` del resumen.

## Elementos que reaccionan al audio

Los elementos de la categoría [Audio visual](elementos/audio.md) leen el volumen por frecuencia
con `useAudioData` y `visualizeAudio` de `@remotion/media-utils`. En las demos usan
`demoBeatUrl()`: un ritmo de 8 segundos a 120 BPM que está en
[`public/audio/demo-beat.wav`](../public/audio/demo-beat.wav). Para usar tu propio audio, pasale
la ruta en la prop `src`: un archivo dentro de `public/` (por ejemplo `"media/mi-podcast.mp3"`) o
una URL. Con `src` vacío usan el ritmo de prueba, y `sound` decide si ese audio también suena.
