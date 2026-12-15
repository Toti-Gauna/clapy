# Recetas: videos completos

Las recetas son videos enteros hechos solo con elementos del catálogo, transiciones y música. Sirven
de dos formas: para ver cómo combinan los elementos y como punto de partida para tu propio video.
Todas se adaptan a los 12 formatos, igual que cualquier elemento.

Las vistas previas, las props y los comandos de cada una están en el
[catálogo de recetas](elementos/recipes.md).

| Receta | Para qué | Duración | Escenas |
| --- | --- | --- | --- |
| [`recipe-presentacion`](elementos/recipes.md#recipe-presentacion) | Presentarte, portfolio | 18 s | intro con tu nombre → cámara con lower third → pantalla recortada con aviso → firma |
| [`recipe-short`](elementos/recipes.md#recipe-short) | Reels, Shorts, TikTok | 15 s | gancho → cámara con subtítulos y sticker → número con confeti → «Seguime» |
| [`recipe-lanzamiento`](elementos/recipes.md#recipe-lanzamiento) | Anunciar un producto | 17 s | cuenta regresiva → producto en notebook → anillo con porcentaje → placa final |
| [`recipe-podcast`](elementos/recipes.md#recipe-podcast) | Clips de podcast | 19 s | tipografía cinética → audiograma → cita → «Suscribite» |
| [`recipe-tutorial`](elementos/recipes.md#recipe-tutorial) | Tutoriales paso a paso | 19 s | rótulo 01 → navegador con clics → rótulo 02 → checklist → placa final |
| [`recipe-showreel`](elementos/recipes.md#recipe-showreel) | Reel rápido de efectos | 13 s | 9 elementos en su mejor momento, cada uno en su paleta |
| [`recipe-looks`](elementos/recipes.md#recipe-looks) | Elegir el look de tu video | 16 s | barras de cine → duotono → umbral binario → VHS → monitor CRT → cine → título |
| [`recipe-cinetica`](elementos/recipes.md#recipe-cinetica) | Tipografía cinética al ritmo | 26 s | palabras que golpean → carrusel → título en tiras → túnel → afiche → relleno → palabra con video → bloque justificado |
| [`recipe-transiciones`](elementos/recipes.md#recipe-transiciones) | Elegir transiciones | 42 s | las 26 transiciones nuevas seguidas, cada una con su nombre y su id |

## Verlas y exportarlas

En el Studio (`npm run studio`) están en la carpeta **recipes**. Para exportar una:

```bash
npx remotion render src/index.ts recipe-presentacion out/presentacion.mp4
```

En vertical, con otra paleta y tus textos:

```bash
npx remotion render src/index.ts recipe-short out/short.mp4 --props='{"preset":"vertical-1080","palette":"rosa-negro","props":{"hook":"Tres atajos que no conocías","handle":"@tuusuario"}}'
```

## Cómo están hechas

Cada receta es una lista de escenas (`Cut`) y un componente que dibuja cada escena. El kit está en
[`src/elements/recipes/_kit.tsx`](../src/elements/recipes/_kit.tsx):

- **`Reel`** encadena las escenas con transiciones a pantalla completa (`TransitionSeries` de
  Remotion por debajo).
- **`Cut`** dice cuántos cuadros dura cada escena (`d`) y con qué transición pasa a la siguiente
  (`next`). Las transiciones del catálogo están listas en
  [`_transitions.ts`](../src/elements/recipes/_transitions.ts): `TR.portal`, `TR.iris`,
  `TR.glitch`, `TR.cube`, `TR.page`, `TR.tvOff`, `TR.typeMask` y el resto de las 40.
- **`reelLength`** calcula la duración total: la suma de las escenas menos lo que se superponen
  las transiciones.
- **`Flip`** invierte la paleta en una escena (la tinta pasa a ser el fondo), para alternar escenas
  claras y oscuras con los mismos dos colores.
- **`Paper`** pone el fondo de la paleta, y **`MusicBed`** la música de fondo, baja y con fundidos.

Así se ve la receta de presentación, resumida:

```tsx
const CUTS: Cut[] = [
  { d: 135, next: TR.portal },  // intro
  { d: 165, next: TR.stripes }, // cámara
  { d: 180, next: TR.iris },    // pantalla
  { d: 150 },                   // firma
];

<Reel
  cuts={CUTS}
  sound={sound}
  scenes={[
    <KineticGate name={name} subtitle={role} monogram={monogram} speed={1} sound={sound} />,
    <Camera name={name} role={role} sound={sound} />,
    <Screen title={screenTitle} sound={sound} />,
    <Signature name={name} subtitle={role} monogram={monogram} sound={sound} />,
  ]}
/>
```

Cada elemento se acomoda a la duración de su escena: si le das más cuadros, se queda más tiempo
quieto antes de salir.

## Hacer tu video a partir de una receta

1. Copiá la receta a `src/videos/` (por ejemplo `src/videos/MiPresentacion.tsx`) y cambiá los
   imports de `./_kit` y `./_transitions` por `../elements/recipes/_kit` y
   `../elements/recipes/_transitions`.
2. Reemplazá los dobles de prueba por tu material, que va en `public/media/` (git no lo sube):
   - `FakeCamera` → `<OffthreadVideo src={staticFile("media/camara.mp4")} />`
   - `FakeScreen` → `<OffthreadVideo src={staticFile("media/pantalla.mp4")} />`
   - el audio del podcast → la prop `src` con `"media/episodio.mp3"`
   - la música → `<MusicBed enabled src="media/musica.mp3" />`
3. Ajustá las duraciones de los `Cut` al largo de tus clips (a 30 cuadros por segundo: 4 s = 120).
4. Registralo en `src/videos/index.ts` con `durationInFrames: reelLength(CUTS)` y renderizalo. Los
   pasos completos están en [Empezar → Hacer tu propio video](empezar.md#hacer-tu-propio-video).

Lo más rápido es pedírselo a Claude:

> Usá la receta `recipe-tutorial` como base para un video con mi grabación
> `public/media/pantalla.mp4`. Los pasos son «Crear la cuenta» y «Invitar al equipo». Ubicá los
> clics del cursor donde hago clic en el video y ajustá las duraciones al largo real del clip.

## Consejos

- **Ritmo:** escenas de 3 a 6 segundos para contar algo; de 1,5 a 2 para un reel. En cortes cortos,
  las transiciones rápidas (`TR.glitch`, `TR.flash`, `TR.whip`) se sienten mejor que las lentas.
- **Variedad con orden:** alterná escenas claras y oscuras con `Flip`, pero dejá la misma paleta en
  todo el video.
- **Sonido:** cada transición y elemento trae su efecto. Si suenan demasiados, apagá `sound` en
  los elementos de fondo y dejalo en las transiciones. La mezcla está explicada en
  [Sonido](sonido.md).
