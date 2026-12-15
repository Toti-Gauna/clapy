import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, useClapy } from "../../system";
import {
  clamp,
  demoTimeline,
  demoWindow,
  FilterDefs,
  seg,
  TransitionDemo,
  TransitionSfx,
  useImageReady,
  useSafeId,
  type PresentationProps,
} from "./_shared";
import { r3 } from "./_shared-b";

/**
 * Pixel drag: the old scene's rows get dragged sideways in streaks, as in pixel-sorting glitch art,
 * until it melts into horizontal smears; the new scene arrives smeared and its rows snap back into
 * place. One SVG filter per scene: per-row noise (computed on a narrow column and tiled across)
 * decides, in bands of rows, how much each row stretches and where its streak starts; a horizontal
 * ramp turns that into a displacement map that stretches each row from its start point.
 *
 * The ramp and the intermediate images are 8-bit, so the stretch moves in steps of width / 255 px:
 * sharp edges inside a long streak get a slight digital comb, which suits the look. (Smoothing it
 * with a horizontal blur cost about four times the render time at 4K.)
 */
export type PixelSortOptions = {
  /** Where the streaks are dragged to. */
  direction: "left" | "right";
  /** How many bands of rows, roughly (more = thinner streaks). */
  bands: number;
  sound: boolean;
};

export const PIXEL_SORT_DEFAULTS: PixelSortOptions = { direction: "right", bands: 26, sound: true };

/** Recommended timing: 24 frames. */
export const pixelSortTiming = linearTiming({ durationInFrames: 24 });

// Horizontal ramps (red = x / width, or reversed), stretched over the frame by feImage.
const ramp = (reverse: boolean) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="4" viewBox="0 0 256 4" preserveAspectRatio="none">' +
      `<defs><linearGradient id="r" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${reverse ? "rgb(255,0,0)" : "rgb(0,0,0)"}"/><stop offset="1" stop-color="${reverse ? "rgb(0,0,0)" : "rgb(255,0,0)"}"/></linearGradient></defs>` +
      '<rect width="256" height="4" fill="url(#r)"/></svg>',
  )}`;
const RAMP_RIGHT = ramp(false);
const RAMP_LEFT = ramp(true);

/** Most a row can stretch (1 = smeared into a single pixel's color). */
const MAX = 0.94;
/** Where the old scene gives way to the new one. */
const CUT = 0.5;

function PixelSortPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<PixelSortOptions>) {
  const { width: W, height: H } = useClapy();
  const id = useSafeId("clapy-sort");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const toLeft = passedProps.direction === "left";
  const url = toLeft ? RAMP_LEFT : RAMP_RIGHT;
  useImageReady(url);

  // How much the rows are dragged: the old scene melts up to the cut, the new one snaps back.
  const m = !active ? 0 : entering ? MAX * (1 - EASE.inOut(seg(p, CUT, 0.96))) : MAX * Math.pow(seg(p, 0.02, CUT), 1.7);
  // A hard cut at the peak of the smear (a crossfade between two smears only reads as mud); the old
  // scene leaves at the cut, so its filter isn't computed under the new one.
  const shown = entering ? p >= 1 || (active && p >= CUT) : p < CUT;
  const on = shown && m > 0.004;
  // Noise frequency across rows, for about `bands` bands of rows.
  const bands = clamp(Math.round(passedProps.bands), 4, 80);
  const fy = Math.min(0.5, (bands * 0.25) / H).toFixed(5);
  const seed = entering ? 7 : 3;
  // The noise column is a few dozen pixels wide: one that ends up about a pixel wide on screen
  // (a small preview, a reduced-scale render) renders empty in Chrome, and the effect with it.
  const col = Math.ceil(Math.max(W, H) / 24);
  // The map spans twice the width, so even a full-width drag isn't clipped: k = ±m / 2.
  const k = r3((toLeft ? 0.5 : -0.5) * m);

  return (
    <AbsoluteFill style={{ opacity: shown ? undefined : 0 }}>
      {on ? (
        <FilterDefs>
          <filter id={id} x={0} y={0} width={W} height={H} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            {/* Per-row noise: a narrow column (constant across), tiled over the frame. */}
            <feTurbulence type="fractalNoise" baseFrequency={`0.00001 ${fy}`} numOctaves={1} seed={seed} x={0} y={0} width={col} height={H} result="col" />
            <feTile in="col" result="rows" />
            {/* Bands: red = how much the row stretches, green = where its streak starts. */}
            <feComponentTransfer in="rows" result="q">
              <feFuncR type="discrete" tableValues="0 0 0.2 0.55 1 0.85 0.35 0 0.65 1 0.1 0" />
              <feFuncG type="discrete" tableValues="0.05 0.35 0.15 0.55 0.25 0.7 0.1 0.45" />
              <feFuncB type="linear" slope={0} intercept={0} />
              <feFuncA type="linear" slope={0} intercept={1} />
            </feComponentTransfer>
            <feColorMatrix in="q" type="matrix" values="0 0 0 0 0 0 1 0 0 0 1 0 0 0 0 0 0 0 1 0" result="qs" />
            {/* A little wider than the frame, so its anti-aliased ends stay outside. */}
            <feImage href={url} x={-2} y={-2} width={W + 4} height={H + 4} preserveAspectRatio="none" result="ramp" />
            {/* (x, start, amount) in one image, then (x - start) × amount. */}
            <feComposite in="ramp" in2="qs" operator="arithmetic" k2={1} k3={1} result="merged" />
            <feColorMatrix in="merged" type="matrix" values="1 -1 0 0 0 1 -1 0 0 0 1 -1 0 0 0 0 0 0 0 1" result="d" />
            <feColorMatrix in="merged" type="matrix" values="0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 1" result="a" />
            <feComposite in="d" in2="a" operator="arithmetic" k1={1} result="da" />
            {/* This last color matrix is applied in float by the displacement, so 0.5 is exactly "still". */}
            <feColorMatrix in="da" type="matrix" values={`${k} 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0 0 0 0 0 1`} result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={2 * W} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </FilterDefs>
      ) : null}
      <AbsoluteFill style={{ filter: on ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: 0.25 * T - 8, volume: 0.45 },
          { name: "whoosh", at: 0.5 * T - 19, volume: 0.65 },
          { name: "glitch", at: CUT * T, volume: 0.2 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The pixel drag as a @remotion/transitions presentation. */
export function pixelSort(options: Partial<PixelSortOptions> = {}): TransitionPresentation<PixelSortOptions> {
  return { component: PixelSortPresentation, props: { ...PIXEL_SORT_DEFAULTS, ...options } };
}

function PixelSortDemo(props: PixelSortOptions) {
  return <TransitionDemo presentation={pixelSort(props)} timing={pixelSortTiming} />;
}

const T = 24;
export const pixelSortEntry = defineEntry<PixelSortOptions>({
  id: "tr-pixel-sort",
  category: "transitions",
  title: "Arrastre de píxeles",
  description:
    "Las filas de la escena se arrastran de costado en franjas, como en el pixel sorting: la imagen se derrite en estelas horizontales y la escena nueva llega estirada hasta que sus filas vuelven a su lugar.",
  component: PixelSortDemo,
  defaultProps: PIXEL_SORT_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde se arrastran las estelas: right o left.",
    bands: "Cuántas franjas de filas hay, más o menos (de 4 a 80). Más franjas, estelas más finas.",
    sound: "Si suenan el swoosh y el whoosh del arrastre, con un toque de glitch.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 10,
  timeline: demoTimeline(T, 0.2, 0.8),
  palette: "cian-negro",
  sounds: ["swoosh", "whoosh", "glitch"],
  tags: ["píxeles", "pixel sorting", "glitch", "estelas", "derretir", "digital"],
  tips: [
    "Luce más con contenido con detalle y bordes (fotos, texto grande): cada fila arrastra sus propios colores.",
    "Usá direction left en la transición siguiente para que el ida y vuelta se sienta intencional.",
    "Con bands bajo (8 a 12) las franjas son gruesas y gráficas; con 50 o más se parece más a un glitch fino.",
  ],
});
