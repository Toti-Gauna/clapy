<p align="center">
  <img src="docs/media/hero.png" alt="Clapy: efectos premium para hacer videos con Claude" width="100%">
</p>

# Clapy

**Efectos premium para hacer videos con Claude.** Intros, transiciones, textos animados,
overlays, marcos, fondos, motion graphics, gráficos que reaccionan al audio y cierres, hechos con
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

## El catálogo

<!-- catalogo:inicio -->

El catálogo se está completando: intros, transiciones, textos animados, overlays, marcos, fondos,
motion graphics, audio visual, cierres y recetas. Miralo en la [galería en vivo](https://toti-gauna.github.io/clapy/)
o en [docs/elementos](docs/elementos/README.md).

<!-- catalogo:fin -->

## Un elemento, todos los formatos

Nada está medido en píxeles fijos. Los elementos usan unidades que dependen del tamaño del cuadro
(`u` y `ut`), se ubican dentro del área segura y cambian de layout en vertical. El mismo elemento
en 16:9, 9:16 y 1:1:

![Un elemento en 16:9, 9:16 y 1:1](docs/media/ejemplo-formatos.jpg)

Para cambiar de formato alcanza con una prop:

```bash
npx remotion render src/index.ts intro-kinetic-gate out/intro.mp4 --props='{"preset":"vertical-1080","palette":"lima-negro","props":{"name":"Tu Nombre"}}'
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
