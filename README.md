<p align="center">
  <img src="docs/media/hero.png" alt="Clapy: efectos premium para hacer videos con Claude" width="100%">
</p>

# Clapy

**Efectos premium para hacer videos con Claude.** Intros, transiciones, textos animados,
tipografía cinética, overlays, marcos, efectos y looks (grano, duotono, VHS…), fondos, motion
graphics, gráficos que reaccionan al audio, cierres y recetas de videos completos, hechos con
[Remotion](https://www.remotion.dev).

- **Todas las resoluciones:** 12 formatos, de 720p a 4K, horizontal, vertical, cuadrado, 4:5,
  2:3, 4:3 y 21:9. Cada elemento se reorganiza solo y respeta el área segura de cada plataforma.
- **Colores binarios:** 11 paletas de dos colores (amarillo y negro, lima y negro, azul y blanco…)
  y 3 multicolor. Todo funciona en todas, y también invertido.
- **Con sonido:** 16 efectos sintetizados por código (whoosh, golpes, tics, pops…), libres de usar.
- **Para usar con Claude:** cada elemento tiene sus props documentadas, consejos y un prompt de
  ejemplo, y el repo trae instrucciones para que Claude arme videos completos.
- **Para cualquier editor:** exportá cualquier overlay o transición con fondo transparente
  (ProRes 4444 o WebM) y usalo en CapCut, Premiere, DaVinci o Final Cut.

**[Galería en vivo](https://toti-gauna.github.io/clapy/)** ·
**[Catálogo](docs/elementos/README.md)** ·
**[Empezar](docs/empezar.md)** ·
**[Hacer videos con Claude](docs/trabajar-con-claude.md)**

<p align="center">
  <img src="docs/media/showreel.gif" alt="Showreel de Clapy: intro con monograma, golpe de afiche, palabras que saltan, celular, piso de grilla, título apilado, anillo con porcentaje, grilla de píxeles y cierre" width="100%">
  <br>
  <sub>La receta <code>recipe-showreel</code>: nueve elementos del catálogo, cada uno en su paleta, con cortes rápidos.</sub>
</p>

## El catálogo

<!-- catalogo:inicio -->
![Algunos elementos de Clapy](docs/media/collage.jpg)

| Categoría | Elementos | Algunos |
| --- | --- | --- |
| [Intros](docs/elementos/intros.md) | 11 | [Portal cinético](docs/elementos/intros.md#intro-kinetic-gate) · [Golpe de afiche](docs/elementos/intros.md#intro-duo-slam) · [Revelado partido](docs/elementos/intros.md#intro-split-reveal) · [Cinta de peligro](docs/elementos/intros.md#intro-stripes) … |
| [Transiciones](docs/elementos/transitions.md) | 40 | [Portal de píxeles](docs/elementos/transitions.md#tr-pixel-portal) · [Iris circular](docs/elementos/transitions.md#tr-circle-iris) · [Franjas diagonales](docs/elementos/transitions.md#tr-stripes) · [Persiana](docs/elementos/transitions.md#tr-shutter) … |
| [Texto animado](docs/elementos/text.md) | 10 | [Palabras que saltan](docs/elementos/text.md#txt-word-pop) · [Máquina de escribir](docs/elementos/text.md#txt-typewriter) · [Resaltador](docs/elementos/text.md#txt-marker-highlight) · [Número grande](docs/elementos/text.md#txt-big-number) … |
| [Tipografía cinética](docs/elementos/kinetic.md) | 15 | [Palabras que golpean](docs/elementos/kinetic.md#kin-word-slam) · [Bloque justificado](docs/elementos/kinetic.md#kin-justified) · [Decodificado](docs/elementos/kinetic.md#kin-scramble) · [Ola de letras](docs/elementos/kinetic.md#kin-wave) … |
| [Overlays](docs/elementos/overlays.md) | 13 | [Etiqueta](docs/elementos/overlays.md#ov-tag) · [Lower third](docs/elementos/overlays.md#ov-lower-third) · [Notificaciones (toasts)](docs/elementos/overlays.md#ov-toast) · [Tarjeta de info](docs/elementos/overlays.md#ov-card) … |
| [Marcos y layouts](docs/elementos/frames.md) | 9 | [Recorte de grabación con bandas](docs/elementos/frames.md#fr-screen-letterbox) · [Ventana de navegador flotante](docs/elementos/frames.md#fr-browser-window) · [Celular con titular](docs/elementos/frames.md#fr-device-phone) · [Notebook](docs/elementos/frames.md#fr-device-laptop) … |
| [Efectos y looks](docs/elementos/fx.md) | 15 | [Grano de película](docs/elementos/fx.md#fx-film-grain) · [Filtraciones de luz](docs/elementos/fx.md#fx-light-leak) · [Polvo y rayas](docs/elementos/fx.md#fx-dust) · [Duotono](docs/elementos/fx.md#fx-duotone) … |
| [Fondos](docs/elementos/backgrounds.md) | 9 | [Aura](docs/elementos/backgrounds.md#bg-aura) · [Malla de color](docs/elementos/backgrounds.md#bg-gradient-mesh) · [Piso de grilla](docs/elementos/backgrounds.md#bg-grid-floor) · [Matriz de puntos](docs/elementos/backgrounds.md#bg-dots) … |
| [Motion graphics](docs/elementos/motion.md) | 10 | [Estallido](docs/elementos/motion.md#mg-burst) · [Confeti binario](docs/elementos/motion.md#mg-confetti) · [Íconos que saltan](docs/elementos/motion.md#mg-icon-pop) · [Trazos a mano](docs/elementos/motion.md#mg-line-draw) … |
| [Audio visual](docs/elementos/audio.md) | 3 | [Barras de espectro](docs/elementos/audio.md#au-waveform) · [Anillo que late](docs/elementos/audio.md#au-pulse-ring) · [Audiograma de podcast](docs/elementos/audio.md#au-audiogram) |
| [Cierres](docs/elementos/outros.md) | 5 | [Firma](docs/elementos/outros.md#outro-signature) · [Placa final](docs/elementos/outros.md#outro-end-card) · [Seguime](docs/elementos/outros.md#outro-follow-cta) · [Créditos](docs/elementos/outros.md#outro-credits) … |
| [Recetas](docs/elementos/recipes.md) | 9 | [Presentación personal](docs/elementos/recipes.md#recipe-presentacion) · [Short con subtítulos](docs/elementos/recipes.md#recipe-short) · [Lanzamiento de producto](docs/elementos/recipes.md#recipe-lanzamiento) · [Clip de podcast](docs/elementos/recipes.md#recipe-podcast) … |
| **Total** | **149** | [Ver el catálogo completo](docs/elementos/README.md) |
<!-- catalogo:fin -->

## Un elemento, todos los formatos

Nada está medido en píxeles fijos. Los elementos usan unidades que dependen del tamaño del cuadro
(`u` y `ut`), se ubican dentro del área segura y cambian de layout en vertical. El mismo elemento
en 16:9, 9:16 y 1:1:

![Un elemento en 16:9, 9:16 y 1:1](docs/media/ejemplo-formatos.jpg)

Para cambiar de formato alcanza con una prop:

```bash
npx remotion render src/index.ts outro-end-card out/cierre.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"title":"Gracias por mirar"}}'
```

![Formatos y áreas seguras](docs/media/presets.png)

## Paletas

![Las 14 paletas](docs/media/palettes.png)

## Probalo

```bash
git clone https://github.com/Toti-Gauna/clapy.git
```

```bash
cd clapy && npm install
```

```bash
npm run studio
```

Se abre Remotion Studio con todos los elementos. Elegí uno, cambiá `preset`, `palette` y sus props,
y renderizalo. Más detalles en [Empezar](docs/empezar.md).

## Con Claude

Abrí el repo con [Claude Code](https://claude.com/claude-code) y pedile cosas como:

> Haceme una intro con `intro-kinetic-gate` con mi nombre, en vertical y paleta lima-negro.

> En `public/media/` hay una grabación de mi cara y dos de pantalla. Armá un video de presentación
> con intro, lower third, las grabaciones sin la barra del navegador, transiciones entre partes y
> un cierre con mi firma.

> Exportame `ov-lower-third` con mi nombre con fondo transparente para usarlo en CapCut.

Claude lee [`CLAUDE.md`](CLAUDE.md), el catálogo en [`docs/catalogo.json`](docs/catalogo.json) y
la skill [`clapy-video`](.claude/skills/clapy-video/SKILL.md), que tiene el método completo:
analizar el material, planear los cortes, armar, revisar y entregar.

## Guías

| Guía | De qué se trata |
| --- | --- |
| [Empezar](docs/empezar.md) | Instalar, abrir el Studio, renderizar y hacer tu propio video |
| [Hacer videos con Claude](docs/trabajar-con-claude.md) | El método, prompts listos y errores comunes |
| [Recetas](docs/recetas.md) | Videos completos de ejemplo y cómo usarlos de base para el tuyo |
| [Anatomía de un video](docs/anatomia-de-un-video.md) | Todos los elementos de un video, cuándo usarlos y dónde van en cada formato |
| [Resoluciones y formatos](docs/resoluciones.md) | Los 12 formatos, áreas seguras, unidades y cómo exportar |
| [Paletas](docs/paletas.md) | Cómo funcionan los colores y cómo sumar los de tu marca |
| [Tipografía y movimiento](docs/tipografia-y-movimiento.md) | Fuentes, tamaños, curvas y tiempos |
| [Sonido](docs/sonido.md) | Los 16 efectos, cómo sincronizarlos y cómo mezclar |
| [Crear elementos](docs/crear-elementos.md) | Las reglas para sumar un elemento nuevo al catálogo |
| [Catálogo](docs/elementos/README.md) | Todos los elementos con vistas previas, props y ejemplos |

## Licencias de terceros

- **Remotion** tiene su propia licencia: es gratis para personas, organizaciones sin fines de lucro
  y empresas chicas; las empresas más grandes necesitan una licencia de empresa. Revisá
  [remotion.dev/license](https://www.remotion.dev/license) antes de usar Clapy en una empresa.
- **Tipografías:** Unbounded, Anton, Inter y JetBrains Mono, todas con SIL Open Font License
  (licencias en [`public/fonts`](public/fonts)).
- **Sonidos:** sintetizados desde cero por [`tools/sfx.mjs`](tools/sfx.mjs); no usan muestras de
  ninguna librería.
- Las demos no usan personas reales ni marcas: la cámara, la pantalla y las escenas de ejemplo
  están dibujadas por código.
