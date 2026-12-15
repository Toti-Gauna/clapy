import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill, Easing } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, useClapy } from "../../system";
import {
  clamp,
  demoTimeline,
  demoWindow,
  dirVector,
  FILL,
  TransitionDemo,
  TransitionSfx,
  type Direction,
  type PresentationProps,
} from "./_shared";

/**
 * Push led by a bar: a solid bar with pinstripes runs across the frame, pushing the old scene out
 * in front of it and pulling the new one in behind it. The band stretches with the speed.
 */
export type PushBarOptions = {
  /** Where everything moves to. */
  direction: Direction;
  /** Thickness of the bar at rest, in u. */
  barWidth: number;
  sound: boolean;
};

export const PUSH_BAR_DEFAULTS: PushBarOptions = { direction: "left", barWidth: 90, sound: true };

/** Recommended timing: 20 frames. */
export const pushBarTiming = linearTiming({ durationInFrames: 20 });

// Quartic in-out: a decisive push without the long dead start of EASE.snap.
const ease = Easing.bezier(0.76, 0, 0.24, 1);
/** Speed of the ease at t, 0–1 (normalized by its peak). */
function speed(t: number): number {
  const h = 0.01;
  const v = (ease(Math.min(1, t + h)) - ease(Math.max(0, t - h))) / (2 * h);
  return clamp(v / 4);
}

function PushBarPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<PushBarOptions>) {
  const { width: W, height: H, u, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const m = dirVector(passedProps.direction);
  const horizontal = m.x !== 0;
  const S = horizontal ? W : H;
  const bw0 = passedProps.barWidth * u;
  // The band, front to back: thin line, main bar, gap, pinstripe. Every part differs from its
  // neighbours, so the band reads over both scenes even in a two-color palette.
  const k = 1 + 0.9 * speed(p);
  const parts = [0.1, 1, 0.12, 0.22].map((f) => f * bw0 * k);
  const band = parts.reduce((a, b) => a + b, 0);
  const band0 = band / k;
  const e = (S + band0) * ease(p);

  // Distance each scene travels along the movement.
  const shift = entering ? e - band - S : e;
  const tx = m.x * shift;
  const ty = m.y * shift;

  // Band rectangles in "movement" coordinates q ∈ [0, S], measured from the edge the new scene comes from.
  const toRect = (a: number, b: number) => {
    if (horizontal) {
      const x = m.x > 0 ? a : W - b;
      return { x, y: 0, width: b - a, height: H };
    }
    const y = m.y > 0 ? a : H - b;
    return { x: 0, y, width: W, height: b - a };
  };
  const barColor = palette.kind === "multi" ? accentAt(palette, 2) : palette.ink;
  const lineColor = palette.paper;
  const rects: Array<{ r: ReturnType<typeof toRect>; c: string }> = [];
  let q = e;
  parts.forEach((w, i) => {
    // Overlap each piece by a pixel so no seam shows between them.
    rects.push({ r: toRect(q - w - 1, q), c: i % 2 === 0 ? lineColor : barColor });
    q -= w;
  });

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: active ? `translate(${tx}px, ${ty}px)` : undefined,
          visibility: entering && p <= 0 ? "hidden" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {entering && active ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {rects.map((x, i) => (
            <rect key={i} {...x.r} fill={x.c} />
          ))}
        </svg>
      ) : null}
      <TransitionSfx side={side} enabled={passedProps.sound} cues={[{ name: "swoosh", at: 0.5 * T - 8, volume: 0.75 }]} />
    </AbsoluteFill>
  );
}

/** The bar push as a @remotion/transitions presentation. */
export function pushBar(options: Partial<PushBarOptions> = {}): TransitionPresentation<PushBarOptions> {
  return { component: PushBarPresentation, props: { ...PUSH_BAR_DEFAULTS, ...options } };
}

function PushBarDemo(props: PushBarOptions) {
  return <TransitionDemo presentation={pushBar(props)} timing={pushBarTiming} />;
}

const T = 20;
export const pushBarEntry = defineEntry<PushBarOptions>({
  id: "tr-push-bar",
  category: "transitions",
  title: "Empuje con barra",
  description:
    "La escena nueva empuja a la vieja fuera del cuadro, encabezada por una barra sólida con filetes, como una franja de carrera, que se estira con la velocidad. Directo, limpio y con mucha energía.",
  component: PushBarDemo,
  defaultProps: PUSH_BAR_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde se mueve todo: left, right, up o down.",
    barWidth: "Grosor de la barra principal en reposo, en u (los filetes se calculan a partir de ella y todo se estira casi al doble en el momento más rápido).",
    sound: "Si suena el swoosh del empuje.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 9,
  timeline: demoTimeline(T, 0.25, 0.75),
  palette: "lima-negro",
  sounds: ["swoosh"],
  tags: ["empuje", "push", "barra", "deslizar"],
  tips: [
    "Mantené la misma dirección para avanzar (left) y la contraria para volver atrás: el espectador lo lee como navegación.",
    "En vertical queda muy bien con direction up, como si se deslizara al siguiente video.",
  ],
});
