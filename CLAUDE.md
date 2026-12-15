# Clapy

Biblioteca y documentación de efectos para videos hechos con Remotion: intros, transiciones,
textos, tipografía cinética, overlays, marcos, efectos y looks, fondos, motion graphics, audio
visual, cierres y recetas. Cada elemento
se adapta a 12 formatos y a 14 paletas. La documentación y los textos visibles están en castellano
rioplatense (voseo).

## Comandos

- `npm run studio`: Remotion Studio con todo el catálogo.
- `npm run typecheck`: TypeScript.
- `node tools/check.mjs <id> [id2 id3] [--presets=a,b] [--palette=x] [--invert] [--frames=..]`:
  hoja de revisión en `out/check/<id>.jpg`. Abrila y mirala siempre.
- `npm run docs -- --only=<id>`: rehace la vista previa y las páginas de un elemento.
  `npm run docs` las rehace todas; `--art` también las imágenes de `docs/media`.
- `npm run site:dev` / `npm run site:build`: el sitio con la galería en vivo (`site/`).
- `npm run sfx`: regenera los sonidos de `public/sfx`.

## Encontrar elementos

`docs/catalogo.json` tiene cada elemento con su id, descripción, props (valor por defecto y
explicación), duración, sonidos, consejos y archivo de código. Leelo antes de elegir qué usar.
Las páginas para personas están en `docs/elementos/`.

## Crear o cambiar un elemento

Seguí `docs/crear-elementos.md` al pie de la letra. Lo esencial:

- Tamaños en `u` y texto en `ut` de `useClapy()`; nada de píxeles fijos.
- Texto e información importante dentro de `safe` / `box`; layout distinto según `orientation`.
- Colores solo de la paleta (`palette.paper`, `palette.ink`, `accentAt`, `pairAt`, `onColor`, `alpha`).
- Solo las cuatro familias de `font` y sus pesos cargados.
- `random(semilla)` de Remotion, nunca `Math.random()`.
- Props serializables, `sound: boolean` si suena, `propsDoc` y `tips` en castellano.
- Verificá en 16:9, 9:16 y 1:1, en `cinetica` invertida y en `ultrawide-21x9`, `portrait-4x5` y
  `vertical-720` antes de darlo por terminado.

## Hacer un video para alguien

Usá la skill `clapy-video` (`.claude/skills/clapy-video/SKILL.md`) y la guía
`docs/trabajar-con-claude.md`. Los videos propios van en `src/videos/` y se registran en
`src/videos/index.ts`. Las recetas (`src/elements/recipes`, guía `docs/recetas.md`) son videos
completos para usar de base.

## Reglas

- El material personal (caras, voces, grabaciones, música con derechos) va en `public/media/`, que
  git ignora. Nunca lo agregues a un commit: el repositorio es público.
- Nada de logos de marcas reales, personas reales, footage de terceros ni recreaciones de diseños o
  personajes existentes en el catálogo. Las demos usan `FakeCamera`, `FakeScreen` y `DemoScene`.
- Los archivos de `docs/elementos/`, `docs/previews/` y `docs/catalogo.json` se generan con
  `npm run docs`: no los edites a mano.
