import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import type { CSSProperties } from "react";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, useClapy } from "../../system";
import {
  bump,
  clamp,
  r1,
  demoTimeline,
  demoWindow,
  farthestCorner,
  FILL,
  lerp,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Cue,
  type Point,
  type PresentationProps,
} from "./_shared";

/**
 * Circle iris. "close-open": the old scene closes into a circle around a point (the background
 * closes in, an ink ring trails the edge), the ring collapses into a dot that pops, and the new
 * scene opens from that dot with the ring following behind the edge. "open": only the opening.
 */
export type CircleIrisOptions = {
  /** Center of the iris, 0–1 of the frame. */
  seed: Point;
  /** Thickness of the ink ring, in u. */
  ringWidth: number;
  mode: "close-open" | "open";
  sound: boolean;
};

export const CIRCLE_IRIS_DEFAULTS: CircleIrisOptions = { seed: { x: 0.5, y: 0.5 }, ringWidth: 26, mode: "close-open", sound: true };

/** Recommended timing: 28 frames for "close-open" (use about 20 for "open"). */
export const circleIrisTiming = linearTiming({ durationInFrames: 28 });

// close-open: the iris closes fast and lingers on the point, the ring collapses into a dot that pops,
// and the dot opens into the ring around the new scene. open: a short pop, then the opening.
const CLOSE_END = 0.42;
const HOLD_END = 0.54;
const OPEN_HOLD = 0.1;
const LAG = 0.07;

type Mode = CircleIrisOptions["mode"];

function holeRadius(p: number, mode: Mode, rc: number, rEnd: number): number {
  if (mode === "open") return p < OPEN_HOLD ? 0 : rEnd * EASE.inOut(seg(p, OPEN_HOLD, 1));
  if (p < CLOSE_END) {
    // Fast at first, then it lingers a moment on the point (half linear, half expo-out).
    const t = seg(p, 0, CLOSE_END);
    return rc * (1 - (0.45 * t + 0.55 * EASE.out(t)));
  }
  if (p < HOLD_END) return 0;
  return rEnd * EASE.inOut(seg(p, HOLD_END, 0.97));
}

/** An annulus (or a disk when inner ≤ 0) as a path. */
function ringPath(x: number, y: number, inner: number, outer: number): string {
  const c = (r: number) => `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z`;
  return inner > 0.5 ? c(outer) + c(inner) : c(outer);
}

function CircleIrisPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<CircleIrisOptions>) {
  const { width: W, height: H, u, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const { mode } = passedProps;
  const closeOpen = mode === "close-open";
  const sx = passedProps.seed.x * W;
  const sy = passedProps.seed.y * H;
  const rw = passedProps.ringWidth * u;
  const rc = farthestCorner(sx, sy, W, H);
  const rEnd = rc + 1.4 * rw;
  const R = holeRadius(p, mode, rc, rEnd);
  const openFrom = closeOpen ? HOLD_END : OPEN_HOLD;
  const opening = p >= openFrom;

  // Scene styles: a slight push-in on the way out and a settle on the way in.
  let sceneStyle: CSSProperties = {};
  if (entering) {
    const zoom = 1 + 0.08 * (1 - EASE.inOut(seg(p, openFrom, 1)));
    sceneStyle = {
      transform: active ? `scale(${zoom})` : undefined,
      transformOrigin: `${sx}px ${sy}px`,
      visibility: p <= 0 || (active && !opening) ? "hidden" : undefined,
      clipPath: !closeOpen && active ? `circle(${r1(R)}px at ${r1(sx)}px ${r1(sy)}px)` : undefined,
    };
  } else {
    const zoom = 1 + 0.07 * seg(p, 0, CLOSE_END, EASE.out);
    sceneStyle = {
      transform: active && closeOpen ? `scale(${zoom})` : undefined,
      transformOrigin: `${sx}px ${sy}px`,
      visibility: closeOpen && opening ? "hidden" : undefined,
    };
  }

  // The ink ring always sits on the outside of the iris. Closing, it trails the edge a few frames
  // late; then it collapses into a dot that pops; opening, the dot becomes the ring around the edge.
  const w = rw * lerp(1.45, 0.8, clamp(R / rc));
  const gap = rw * 0.55;
  let inner: number;
  let outer: number;
  let thin = 0;
  const dotPop = 0.4 * bump(p, closeOpen ? CLOSE_END + 0.02 : 0, openFrom + 0.04);
  if (closeOpen && p < CLOSE_END) {
    inner = holeRadius(Math.max(0, p - LAG), mode, rc, rEnd) + gap;
    outer = inner + w;
    thin = holeRadius(Math.max(0, p - LAG * 2.2), mode, rc, rEnd) + gap * 2 + w;
  } else if (!opening) {
    const s = closeOpen ? seg(p, CLOSE_END, CLOSE_END + 0.05, EASE.in) : 1;
    inner = gap * (1 - s);
    outer = (inner + w) * (1 + dotPop) * (closeOpen ? 1 : EASE.back(seg(p, 0, OPEN_HOLD)));
  } else {
    inner = R;
    outer = R + w * (1 + dotPop);
    thin = R * 1.22 + w + gap * 1.5;
  }
  const thinW = Math.max(2 * u, rw * 0.22);
  const second = palette.kind === "multi" ? accentAt(palette, 2) : palette.ink;

  const cues: Cue[] = closeOpen
    ? [
        { name: "swoosh", at: -3, volume: 0.6 },
        { name: "pop", at: CLOSE_END * T + 1, volume: 0.8 },
        { name: "whoosh", at: HOLD_END * T - 10, volume: 0.6 },
      ]
    : [
        { name: "pop", at: 0, volume: 0.7 },
        { name: "whoosh", at: OPEN_HOLD * T - 10, volume: 0.6 },
      ];

  return (
    <AbsoluteFill>
      <AbsoluteFill style={sceneStyle}>{children}</AbsoluteFill>
      {entering && active ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {closeOpen && R < rc ? <path d={`M0 0H${W}V${H}H0Z${R > 0.5 ? ringPath(sx, sy, 0, R) : ""}`} fill={palette.paper} fillRule="evenodd" /> : null}
          {thin > 0 && thin < rc + thinW ? <circle cx={sx} cy={sy} r={thin} fill="none" stroke={second} strokeWidth={thinW} /> : null}
          {inner < rc ? <path d={ringPath(sx, sy, inner, outer)} fill={palette.ink} fillRule="evenodd" /> : null}
        </svg>
      ) : null}
      <TransitionSfx side={side} enabled={passedProps.sound} cues={cues} />
    </AbsoluteFill>
  );
}

/** The circle iris as a @remotion/transitions presentation. */
export function circleIris(options: Partial<CircleIrisOptions> = {}): TransitionPresentation<CircleIrisOptions> {
  return { component: CircleIrisPresentation, props: { ...CIRCLE_IRIS_DEFAULTS, ...options } };
}

function CircleIrisDemo(props: CircleIrisOptions) {
  return <TransitionDemo presentation={circleIris(props)} timing={circleIrisTiming} />;
}

const T = 28;
export const circleIrisEntry = defineEntry<CircleIrisOptions>({
  id: "tr-circle-iris",
  category: "transitions",
  title: "Iris circular",
  description:
    "El clásico iris de cine: la escena se cierra en un círculo con un anillo de tinta que persigue el borde, queda un punto que late y la escena nueva se abre desde ahí.",
  component: CircleIrisDemo,
  defaultProps: CIRCLE_IRIS_DEFAULTS,
  propsDoc: {
    seed: "Centro del iris, de 0 a 1 ({ x: 0.5, y: 0.5 } es el centro). Ponelo sobre la cara o el objeto que querés señalar.",
    ringWidth: "Grosor del anillo de tinta, en u.",
    mode: "close-open: cierra sobre la escena que sale y abre la nueva (28 cuadros). open: solo abre la nueva encima de la vieja (mejor con unos 20 cuadros).",
    sound: "Si suenan el whoosh de cierre, el pop del punto y el swoosh de apertura.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 22,
  timeline: demoTimeline(T, 0.18, 0.82),
  palette: "amarillo-negro",
  sounds: ["whoosh-reverse", "pop", "swoosh"],
  tags: ["iris", "círculo", "anillo", "clásico", "cine"],
  tips: [
    "Cerrá sobre algo concreto (una cara, un botón, un logo) moviendo la semilla: el iris dirige la mirada.",
    "Queda muy bien al cerrar un capítulo o antes de un remate; para cortes frecuentes usá el modo open, que es más corto.",
  ],
});
