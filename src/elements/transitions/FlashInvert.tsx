import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, useClapy } from "../../system";
import {
  brightest,
  clamp,
  darkest,
  demoWindow,
  DuotonePrimitives,
  duoRamp,
  FilterDefs,
  TransitionDemo,
  TransitionSfx,
  useSafeId,
  type PresentationProps,
} from "./_shared";

/**
 * Duotone strobe for beat drops: 2 or 3 single frames print the scene in inverted duotone (exact
 * palette colors) with a punch of zoom, around a hard cut. The cut itself lands on an inverted frame.
 */
export type FlashInvertOptions = {
  /** Inverted frames: 1, 2 or 3. */
  flashes: number;
  /** Extra zoom on the inverted frames (0.05 = 5 %). */
  punch: number;
  sound: boolean;
};

export const FLASH_INVERT_DEFAULTS: FlashInvertOptions = { flashes: 3, punch: 0.05, sound: true };

/** Recommended timing: 8 frames; the cut falls on frame 4 (put it on the beat). */
export const flashInvertTiming = linearTiming({ durationInFrames: 8 });

function FlashInvertPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<FlashInvertOptions>) {
  const { palette } = useClapy();
  const id = useSafeId("flash");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const frame = Math.min(T - 1, Math.floor(p * T + 1e-6));
  const cut = Math.floor(T / 2);
  const n = Math.max(1, Math.min(3, Math.round(passedProps.flashes)));
  const flashFrames = [cut, cut - 2, cut + 2].slice(0, n);
  const mine = entering ? frame >= cut : frame < cut;
  const k = flashFrames.indexOf(frame);
  const inverted = active && mine && k >= 0;
  // Each flash takes the next accent in a multi palette; in a dúo it is the brighter color.
  const light = palette.kind === "multi" ? accentAt(palette, k + 1) : brightest(palette);
  const dark = darkest(palette);
  // The cut frame and flashes punch in; the frames after the cut settle back.
  const zoom = inverted ? 1 + passedProps.punch : active && mine && entering ? 1 + passedProps.punch * 0.35 * (1 - (frame - cut) / Math.max(1, T - cut)) : 1;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          filter: inverted ? `url(#${id})` : undefined,
          transform: zoom !== 1 ? `scale(${zoom})` : undefined,
          visibility: (active && !mine) || (entering && p <= 0) ? "hidden" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      <FilterDefs>
        {inverted ? (
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <DuotonePrimitives input="SourceGraphic" result="out" dark={light} light={dark} ramp={duoRamp(palette)} />
          </filter>
        ) : null}
      </FilterDefs>
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          ...(n > 1 ? [{ name: "tick" as const, at: cut - 2, volume: 0.6 }] : []),
          { name: "impact", at: cut, volume: 0.9 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The duotone strobe as a @remotion/transitions presentation. */
export function flashInvert(options: Partial<FlashInvertOptions> = {}): TransitionPresentation<FlashInvertOptions> {
  return { component: FlashInvertPresentation, props: { ...FLASH_INVERT_DEFAULTS, ...options } };
}

function FlashInvertDemo(props: FlashInvertOptions) {
  return <TransitionDemo presentation={flashInvert(props)} timing={flashInvertTiming} />;
}

const T = 8;
const W0 = demoWindow(T).start;
export const flashInvertEntry = defineEntry<FlashInvertOptions>({
  id: "tr-flash-invert",
  category: "transitions",
  title: "Destello invertido",
  description:
    "Estrobo en dos colores para los drops: dos o tres cuadros sueltos se imprimen en negativo con un golpe de zoom y el corte cae justo en uno de ellos.",
  component: FlashInvertDemo,
  defaultProps: FLASH_INVERT_DEFAULTS,
  propsDoc: {
    flashes: "Cuántos cuadros invertidos: 1 (solo el corte), 2 o 3.",
    punch: "Zoom extra en los cuadros invertidos (0.05 = 5 %; 0 lo apaga).",
    sound: "Si suenan el tic previo y el impacto del corte.",
  },
  durationInFrames: 90,
  stillFrame: W0 + 4,
  timeline: [W0 + 1, W0 + 2, W0 + 4, W0 + 5, W0 + 6],
  palette: "rosa-negro",
  sounds: ["tick", "impact"],
  tags: ["flash", "estrobo", "drop", "negativo", "beat"],
  tips: [
    "Poné el cuadro 4 de la transición justo en el golpe de la música: el corte y el impacto caen juntos.",
    "Usalo pocas veces y solo en los picos de energía; repetido pierde fuerza y cansa la vista.",
    "Los destellos rápidos pueden molestar a personas sensibles a la luz: no encadenes muchos seguidos.",
  ],
});
