import type { ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { FakeCamera, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, progress, useClapy } from "../../system";
import { brightest, clamp, darkest, FxRoot, GrainLayer, num } from "./_shared";

export type FilmGrainProps = {
  /** Grain amount, 0 to 1. */
  intensity: number;
  /** Grain size: 1 = fine (35 mm), 2 = coarse (16 mm). */
  size: number;
  /** Exposure flicker, 0 to 1 (0 = steady). */
  flicker: number;
  /** Darkened corners, 0 to 1 (0 = none). */
  vignette: number;
  seed: number;
};

/**
 * Film grain overlay: fine grain plus a softer clump layer, both reseeded on every frame, a gentle
 * exposure flicker and an optional vignette, all in the palette's light and dark colors.
 * `children` (the footage) goes underneath; without it, it is a transparent layer for any editor.
 */
export function FilmGrain({ intensity, size, flicker, vignette, seed = 0, children }: FilmGrainProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { palette } = useClapy();
  const I = clamp(num(intensity, 0.5));
  const S = Math.max(0.5, Math.min(3, num(size, 1)));
  const V = clamp(num(vignette, 0.5));
  const light = brightest(palette);
  const dark = darkest(palette);

  // Exposure flicker: a fast frame-to-frame part and a slow breathing. Projectors mostly dip.
  const r = (k: number) => random(`fx-flicker-${seed}-${k}`) * 2 - 1;
  const f = clamp(num(flicker, 0.5)) * (0.65 * r(frame) + 0.35 * r(frame - 1) + 0.3 * Math.sin(frame * 0.23 + seed));
  const dip = f < 0 ? -f * 0.075 : 0;
  const lift = f > 0 ? f * 0.03 : 0;

  return (
    <FxRoot>
      {children}
      {V > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse farthest-corner at 50% 50%, ${alpha(dark, 0)} 38%, ${alpha(dark, 0.07 * V)} 58%, ${alpha(dark, 0.24 * V)} 76%, ${alpha(dark, 0.48 * V)} 90%, ${alpha(dark, 0.66 * V)} 100%)`,
          }}
        />
      )}
      {dip > 0 && <AbsoluteFill style={{ backgroundColor: alpha(dark, dip) }} />}
      {lift > 0 && <AbsoluteFill style={{ backgroundColor: alpha(light, lift) }} />}
      {/* Fine grain on top (it also dithers the vignette), and a softer layer of clumps. Overlay
          blending makes it strongest in the midtones and gentle in highlights and shadows, like film. */}
      <GrainLayer frame={frame} seed={seed + 71} size={S * 2.4} amount={I * 0.32} light={light} dark={dark} tile={410} octaves={1} blend="overlay" />
      <GrainLayer frame={frame} seed={seed} size={S} amount={I * 0.8} light={light} dark={dark} tile={330} blend="overlay" />
    </FxRoot>
  );
}

function FilmGrainDemo(props: FilmGrainProps) {
  const frame = useCurrentFrame();
  // Before/after: the look comes in over the first second (but not in a transparent export,
  // where the layer must be complete from the first frame).
  const k = useDemoHidden() ? 1 : progress(frame, 8, 26, EASE.inOut);
  return (
    <FilmGrain {...props} intensity={props.intensity * k} flicker={props.flicker * k} vignette={props.vignette * k}>
      <FakeCamera />
    </FilmGrain>
  );
}

export const filmGrainEntry = defineEntry<FilmGrainProps>({
  id: "fx-film-grain",
  category: "fx",
  title: "Grano de película",
  description:
    "Grano de película que cambia en cada cuadro, con un parpadeo suave de exposición y viñeta opcional, en los colores de la paleta. Va encima de la toma, o solo con fondo transparente para usarlo en cualquier editor.",
  component: FilmGrainDemo,
  defaultProps: { intensity: 0.5, size: 1, flicker: 0.5, vignette: 0.5, seed: 0 },
  propsDoc: {
    intensity: "Cantidad de grano, de 0 a 1. Entre 0,3 y 0,6 queda natural; más, sucio y gastado.",
    size: "Tamaño del grano: 1 = fino (35 mm), 2 = grueso (16 mm).",
    flicker: "Parpadeo de exposición, de 0 a 1 (0 = estable).",
    vignette: "Esquinas oscurecidas, de 0 a 1 (0 = sin viñeta).",
    seed: "Semilla del grano: cambiala para que dos clips no tengan el mismo ruido.",
  },
  durationInFrames: 120,
  stillFrame: 75,
  palette: "blanco-negro",
  tags: ["grano", "película", "film", "textura", "viñeta", "analógico", "overlay"],
  tips: [
    "Envolvé tu toma: <FilmGrain intensity={0.5}><OffthreadVideo src={…} /></FilmGrain>. El grano va arriba y la toma abajo.",
    "Exportalo solo con fondo transparente (\"transparent\": true y ProRes 4444) y ponelo arriba de todo en CapCut o Premiere; en modo Superponer queda todavía más fílmico.",
    "Sumá fx-dust para un look de película vieja, o usalo suave encima de fondos con degradé para disimular el banding.",
  ],
});
