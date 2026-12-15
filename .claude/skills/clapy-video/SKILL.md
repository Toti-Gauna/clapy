---
name: clapy-video
description: Make or edit a video with Clapy's Remotion elements (intros, transitions, captions, overlays, screen-recording frames, outros, audio-reactive graphics) in any format, or export elements with a transparent background for another editor. Use when someone in this repo asks for a video, an intro, a short or reel, captions, a lower third, a transition, a vertical version, or an overlay export.
---

# Hacer un video con Clapy

Respondé en el idioma de la persona. Los textos que van en el video, en el idioma que pida.

## 1. Entender el pedido

Antes de tocar código, tené claro (preguntá solo lo que falte):

- Plataforma y formato (preset de `src/system/presets.ts`): YouTube `yt-1080p`, Reels/TikTok/Shorts
  `vertical-1080`, feed `portrait-4x5` o `square`.
- Duración, tono y paleta (`docs/paletas.md`). Por defecto, `amarillo-negro`.
- El material: archivos en `public/media/` (git los ignora). Nunca los agregues a un commit.
- Lo que la persona NO quiere (zoom, subtítulos, efectos sobre la cara…).

## 2. Analizar el material

Con ffprobe y ffmpeg: duración, tamaño y cps de cada archivo; una hoja de contacto por clip
(`fps=1/2,scale=320:-1,tile=6x5`); silencios (`silencedetect`) y volumen (`ebur128`). Mirá las
hojas antes de planear.

## 3. Planear

Proponé una lista de cortes breve (escenas, tiempos, elementos de Clapy con sus props,
transiciones, sonidos, música) y confirmala con la persona si el video es largo o el pedido es
ambiguo. Elegí los elementos leyendo `docs/catalogo.json`.

## 4. Armar

- Creá `src/videos/<Nombre>.tsx` y registralo en `src/videos/index.ts` con su tamaño y duración.
- Si se parece a una receta (presentación, short, lanzamiento, podcast, tutorial, showreel), partí
  de ella: `docs/recetas.md` explica cómo copiarla y cambiar los dobles de prueba por el material.
- Envolvé todo en `<ClapyProvider preset=... palette=...>`.
- Escenas con transiciones: `Reel` y `Cut` de `src/elements/recipes/_kit.tsx` con las transiciones
  de `TR` (`_transitions.ts`), y `reelLength(CUTS)` para la duración total. Por debajo es un
  `TransitionSeries` con las presentaciones de `src/elements/transitions`.
- Overlays, textos y sonidos: `Sequence` con `from` y `durationInFrames`.
- Video: `OffthreadVideo` con `staticFile("media/...")`. Sin zoom sobre grabaciones salvo pedido.
- Música: `Html5Audio` con volumen que baja cuando hay voz.
- Transiciones vistosas solo entre partes; cortes simples dentro de una escena.

## 5. Revisar antes de mostrar

- `npm run typecheck`.
- Cuadros clave con `npx remotion still src/index.ts <id> out/f-<n>.jpg --frame=<n> --scale=0.5`,
  o una hoja con ffmpeg (`tile`). Miralos: texto dentro del área segura, nada cortado, legible.
- Borrador: `npx remotion render src/index.ts <id> out/<id>-borrador.mp4 --scale=0.5`.
- Escuchá la mezcla por números: `ffmpeg -i out/<id>.mp4 -af ebur128 -f null -` (objetivo −14 LUFS
  integrados, picos bajo −1 dBTP).

## 6. Entregar

- Render final (`--codec=h264 --crf=18`) y normalización con `loudnorm=I=-14:TP=-1:LRA=11` si
  hace falta.
- Contá en dos o tres líneas qué hiciste, dónde está el archivo y qué no pudiste verificar.

## Overlays sueltos para otro editor

Para CapCut, Premiere, DaVinci o Final Cut: renderizá el elemento con `"transparent": true` y un
códec con alfa:

```bash
npx remotion render src/index.ts <id> out/<id>.mov --codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le --props='{"preset":"vertical-1080","transparent":true,"props":{}}'
```
