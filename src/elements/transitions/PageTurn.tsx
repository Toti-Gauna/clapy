import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill, Easing } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, useClapy, type Palette } from "../../system";
import {
  brightest,
  clamp,
  CLIP_NONE,
  darkest,
  demoTimeline,
  demoWindow,
  FILL,
  lerp,
  polygonCss,
  r1,
  TransitionDemo,
  TransitionSfx,
  useSafeId,
  type PresentationProps,
} from "./_shared";
import { clipHalfPlane, opposite, rectPts, svgPoints, type Pt } from "./_shared-a";

/**
 * Page turn: the old scene is a page that peels from the far edge (one corner first) and folds back
 * over itself toward its spine, uncovering the new scene underneath. The back of the page is a solid
 * palette color with a bright highlight where it bends and a darker far end; it casts a soft shadow
 * on the old page, and the curl casts a moving shadow on the new one.
 *
 * Geometry: a fold line sweeps across the frame. Beyond it the new scene shows; the peeled part of
 * the page is mirrored across the fold line and drawn on top as the flap.
 */
export type PageTurnOptions = {
  /** The edge the page turns around (its spine): the page lifts from the opposite side. */
  edge: "left" | "right" | "top" | "bottom";
  sound: boolean;
};

export const PAGE_TURN_DEFAULTS: PageTurnOptions = { edge: "left", sound: true };

/** Recommended timing: 32 frames. */
export const pageTurnTiming = linearTiming({ durationInFrames: 32 });

/** Tilt of the fold at the start and at the end, in degrees: a corner lifts first, then it straightens. */
const TILT0 = 32;
const TILT1 = 9;
const turnEase = Easing.bezier(0.45, 0, 0.25, 1);

function flapColor(p: Palette): string {
  // The back of a sheet: the palette's paper in dúo palettes, the light figure color in multi ones.
  return p.kind === "duo" ? p.paper : p.ink;
}

function PageTurnPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<PageTurnOptions>) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const id = useSafeId("page");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const edge = passedProps.edge;
  const cx = W / 2;
  const cy = H / 2;
  // n0 points from the spine to the free edge; t0 toward the corner that lifts first.
  const n0: Pt = edge === "left" ? [1, 0] : edge === "right" ? [-1, 0] : edge === "top" ? [0, 1] : [0, -1];
  const t0: Pt = edge === "left" || edge === "right" ? [0, 1] : [1, 0];
  const ext0 = edge === "left" || edge === "right" ? W / 2 : H / 2;
  const normalAt = (deg: number): Pt => {
    const a = (deg * Math.PI) / 180;
    return [n0[0] * Math.cos(a) + t0[0] * Math.sin(a), n0[1] * Math.cos(a) + t0[1] * Math.sin(a)];
  };
  const frame = rectPts(0, 0, W, H);
  const proj = (q: Pt, n: Pt) => (q[0] - cx) * n[0] + (q[1] - cy) * n[1];

  // Fold position (signed distance from the center along the normal): it starts just past the
  // farthest corner (nothing peeled) and ends where even the mirrored flap is out of the frame.
  const nStart = normalAt(TILT0);
  const nEnd = normalAt(TILT1);
  const margin = 0.14 * vmin;
  const dStart = Math.max(...frame.map((q) => proj(q, nStart))) + 1;
  const cosEnd = nEnd[0] * n0[0] + nEnd[1] * n0[1];
  const dEnd = Math.min(...frame.map((q) => proj(q, nEnd) - (proj(q, n0) + ext0 + margin) / (2 * cosEnd)));
  const e = turnEase(p);
  const n = normalAt(lerp(TILT0, TILT1, e));
  const d = lerp(dStart, dEnd, e);
  const off = d + cx * n[0] + cy * n[1];
  const peeled = active ? clipHalfPlane(frame, n[0], n[1], off) : [];
  const fullyPeeled = peeled.length >= 3 && frame.every((q) => q[0] * n[0] + q[1] * n[1] >= off);
  const mirror = (q: Pt): Pt => {
    const k = 2 * (q[0] * n[0] + q[1] * n[1] - off);
    return [q[0] - k * n[0], q[1] - k * n[1]];
  };
  const flap = peeled.map(mirror);

  let clipPath: string | undefined;
  if (entering && active) clipPath = fullyPeeled ? undefined : peeled.length >= 3 ? polygonCss(peeled) : CLIP_NONE;

  // Overlay: shadows, then the flap with its shading, then a fine rim.
  let overlay = null;
  if (entering && active && peeled.length >= 3) {
    const dark = darkest(palette);
    const bright = brightest(palette);
    const back = flapColor(palette);
    const F: Pt = [n[0] * off, n[1] * off];
    // Depth of the flap from the fold line to its far end.
    const depth = Math.max(1, ...peeled.map((q) => q[0] * n[0] + q[1] * n[1] - off));
    const lift = Math.sin(Math.PI * Math.min(1, e * 1.15));
    const band = Math.max(depth, 0.18 * vmin);
    const hl = 0.035 * vmin;
    const stop = (px: number) => r1(clamp(px / band) * 100);
    const sigma = 0.1 * vmin * (0.6 + 0.6 * lift);
    // The flap lies a little above the old page: its shadow falls just beyond its outer edge.
    const sh = 0.02 * vmin * (0.4 + lift);
    const shadowLayers = [0.45, 1, 1.7].map((k, i) => ({
      pts: flap.map(([x, y]) => [x - n[0] * sh * k, y - n[1] * sh * k + sh * 0.35 * k] as Pt),
      a: [0.16, 0.1, 0.06][i],
    }));
    overlay = (
      <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
        <defs>
          <linearGradient id={`${id}-curl`} gradientUnits="userSpaceOnUse" x1={r1(F[0])} y1={r1(F[1])} x2={r1(F[0] + n[0] * sigma)} y2={r1(F[1] + n[1] * sigma)}>
            <stop offset="0" stopColor={dark} stopOpacity={0.55} />
            <stop offset="1" stopColor={dark} stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`${id}-flap`} gradientUnits="userSpaceOnUse" x1={r1(F[0])} y1={r1(F[1])} x2={r1(F[0] - n[0] * band)} y2={r1(F[1] - n[1] * band)}>
            <stop offset="0" stopColor={dark} stopOpacity={0.35} />
            <stop offset={`${stop(hl * 0.35)}%`} stopColor={dark} stopOpacity={0.05} />
            <stop offset={`${stop(hl)}%`} stopColor={bright} stopOpacity={0.6} />
            <stop offset={`${stop(hl * 2.6)}%`} stopColor={bright} stopOpacity={0.16} />
            <stop offset={`${stop(hl * 6)}%`} stopColor={bright} stopOpacity={0} />
            <stop offset="100%" stopColor={dark} stopOpacity={0.22} />
          </linearGradient>
        </defs>
        {/* The new page sits in the shade of the turning page, deepest right under the curl. */}
        <polygon points={svgPoints(peeled)} fill={alpha(dark, 0.22 * (1 - e))} />
        <polygon points={svgPoints(peeled)} fill={`url(#${id}-curl)`} />
        {shadowLayers.map((s, i) => (
          <polygon key={i} points={svgPoints(s.pts)} fill={alpha(dark, s.a)} />
        ))}
        <polygon points={svgPoints(flap)} fill={back} />
        <polygon points={svgPoints(flap)} fill={`url(#${id}-flap)`} />
        <polygon points={svgPoints(flap)} fill="none" stroke={alpha(opposite(palette, back), 0.45)} strokeWidth={r1(Math.max(1, 0.0022 * vmin))} strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, opacity: entering && p <= 0 ? 0 : undefined }}>{children}</AbsoluteFill>
      {overlay}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: 0.12 * T - 8, volume: 0.45 },
          { name: "whoosh", at: 0.55 * T - 19, volume: 0.55 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The page turn as a @remotion/transitions presentation. */
export function pageTurn(options: Partial<PageTurnOptions> = {}): TransitionPresentation<PageTurnOptions> {
  return { component: PageTurnPresentation, props: { ...PAGE_TURN_DEFAULTS, ...options } };
}

function PageTurnDemo(props: PageTurnOptions) {
  return <TransitionDemo presentation={pageTurn(props)} timing={pageTurnTiming} />;
}

const T = 32;
export const pageTurnEntry = defineEntry<PageTurnOptions>({
  id: "tr-page-turn",
  category: "transitions",
  title: "Vuelta de página",
  description:
    "La escena vieja se levanta como la hoja de un libro: empieza por una esquina, se dobla sobre sí misma hacia el lomo y deja ver la escena nueva abajo. El dorso de la hoja tiene un brillo donde se curva y proyecta sombras que se mueven con ella.",
  component: PageTurnDemo,
  defaultProps: PAGE_TURN_DEFAULTS,
  propsDoc: {
    edge: "El lomo de la hoja, el borde que queda fijo: left, right, top o bottom. La hoja se levanta desde el lado opuesto.",
    sound: "Si suenan el swoosh al levantar la hoja y el whoosh de la vuelta.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 9,
  timeline: demoTimeline(T, 0.12, 0.88),
  palette: "crema-tinta",
  sounds: ["swoosh", "whoosh"],
  tags: ["página", "libro", "hoja", "doblez", "revista", "capítulo"],
  tips: [
    "Perfecta para pasar de capítulo, de receta o de nota: con el lomo a la izquierda se lee como avanzar en un libro.",
    "Con edge en right la hoja vuelve hacia atrás: usala para regresar a algo que ya se vio.",
    "En paletas claras (crema-tinta) el dorso parece papel de verdad.",
  ],
});
