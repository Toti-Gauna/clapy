import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill, Easing } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, useClapy } from "../../system";
import {
  clamp,
  demoTimeline,
  demoWindow,
  dirVector,
  FILL,
  FilterDefs,
  r1,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  useSafeId,
  type Direction,
  type PresentationProps,
} from "./_shared";

/**
 * Whip pan: the camera whips sideways from the old scene to the new one, with directional motion
 * blur that follows the speed and a few speed lines on top.
 */
export type WhipPanOptions = {
  /** Where the image moves to (the camera turns the other way). */
  direction: Direction;
  /** Motion blur strength: 0 = none, 1 = normal, up to 2. */
  blur: number;
  /** Speed lines on top (0 = none). */
  lines: number;
  sound: boolean;
};

export const WHIP_PAN_DEFAULTS: WhipPanOptions = { direction: "left", blur: 1, lines: 12, sound: true };

/** Recommended timing: 16 frames. */
export const whipPanTiming = linearTiming({ durationInFrames: 16 });

const ease = Easing.bezier(0.8, 0, 0.2, 1);
/** Speed of the ease at t, in "frames per transition" units (its peak is about 5). */
function slope(t: number): number {
  const h = 0.005;
  return (ease(Math.min(1, t + h)) - ease(Math.max(0, t - h))) / (2 * h);
}

function WhipPanPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<WhipPanOptions>) {
  const { width: W, height: H, u, palette } = useClapy();
  const id = useSafeId("whip");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const m = dirVector(passedProps.direction);
  const horizontal = m.x !== 0;
  const S = horizontal ? W : H;
  const e = S * ease(p);
  // Pixels per frame at this moment, and the same normalized to 0–1.
  const v = (S * slope(p)) / Math.max(1, T);
  const speed = clamp(slope(p) / 5);

  const shift = entering ? e - S : e;
  const stretch = 1 + 0.08 * speed;
  const settle = entering ? 1 + 0.035 * (1 - EASE.out(seg(p, 0.55, 1))) : 1 + 0.035 * EASE.in(seg(p, 0, 0.45));
  const sigma = Math.min(0.12 * S, 0.2 * v * clamp(passedProps.blur, 0, 2));
  const blurred = active && sigma >= 0.5;
  const transform = active
    ? `translate(${r1(m.x * shift)}px, ${r1(m.y * shift)}px) scale(${horizontal ? settle * stretch : settle}, ${horizontal ? settle : settle * stretch})`
    : undefined;

  // Speed lines: thin streaks that travel faster than the image (foreground parallax).
  const lines: Array<{ x: number; y: number; w: number; h: number; color: string; opacity: number }> = [];
  if (entering && active && speed > 0.05) {
    const n = Math.max(0, Math.min(40, Math.round(passedProps.lines)));
    const colors = palette.kind === "duo" ? [palette.ink, palette.paper] : palette.accents;
    const across = horizontal ? H : W;
    for (let i = 0; i < n; i++) {
      const len = (0.25 + 0.5 * rnd("whip-len", i)) * S * (0.4 + 0.6 * speed);
      const th = Math.max(2, (3 + 10 * Math.pow(rnd("whip-th", i), 2)) * u);
      const lane = rnd("whip-lane", i) * across;
      const run = S + len;
      // Travels with the image (same direction), 1.3–2.2 times faster.
      const along = (((rnd("whip-phase", i) * run + e * (1.3 + 0.9 * rnd("whip-k", i))) % run) + run) % run - len;
      const a = m.x + m.y > 0 ? along : S - along - len;
      lines.push({
        x: horizontal ? a : lane - th / 2,
        y: horizontal ? lane - th / 2 : a,
        w: horizontal ? len : th,
        h: horizontal ? th : len,
        color: colors[i % colors.length],
        opacity: clamp((speed - 0.05) * 1.6) * (0.55 + 0.45 * rnd("whip-o", i)),
      });
    }
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform, visibility: entering && p <= 0 ? "hidden" : undefined }}>
        <AbsoluteFill style={{ filter: blurred ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <FilterDefs>
        {blurred ? (
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation={horizontal ? `${r1(sigma)} 0` : `0 ${r1(sigma)}`} result="smear" />
            {/* Blur fades the edges to transparent; making alpha solid again keeps the true edge colors. */}
            <feComponentTransfer in="smear">
              <feFuncA type="linear" slope="0" intercept="1" />
            </feComponentTransfer>
          </filter>
        ) : null}
      </FilterDefs>
      {lines.length ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {lines.map((l, i) => (
            <rect
              key={i}
              x={r1(l.x)}
              y={r1(l.y)}
              width={r1(l.w)}
              height={r1(l.h)}
              rx={r1(Math.min(l.w, l.h) / 2)}
              fill={l.color}
              opacity={r1(l.opacity * 100) / 100}
            />
          ))}
        </svg>
      ) : null}
      <TransitionSfx side={side} enabled={passedProps.sound} cues={[{ name: "swoosh", at: 0.5 * T - 8, volume: 0.85 }]} />
    </AbsoluteFill>
  );
}

/** The whip pan as a @remotion/transitions presentation. */
export function whipPan(options: Partial<WhipPanOptions> = {}): TransitionPresentation<WhipPanOptions> {
  return { component: WhipPanPresentation, props: { ...WHIP_PAN_DEFAULTS, ...options } };
}

function WhipPanDemo(props: WhipPanOptions) {
  return <TransitionDemo presentation={whipPan(props)} timing={whipPanTiming} />;
}

const T = 16;
export const whipPanEntry = defineEntry<WhipPanOptions>({
  id: "tr-whip-pan",
  category: "transitions",
  title: "Paneo látigo",
  description:
    "La cámara pega un latigazo de costado de una escena a la otra, con desenfoque de movimiento que sigue la velocidad y líneas de velocidad encima. El clásico de los videos con energía.",
  component: WhipPanDemo,
  defaultProps: WHIP_PAN_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde se va la imagen: left, right, up o down.",
    blur: "Fuerza del desenfoque de movimiento: 0 lo apaga, 1 es lo normal, hasta 2.",
    lines: "Cantidad de líneas de velocidad encima (0 las apaga; 8 a 16 queda bien).",
    sound: "Si suena el swoosh del latigazo.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 7,
  timeline: demoTimeline(T, 0.2, 0.8),
  palette: "menta-tinta",
  sounds: ["swoosh"],
  tags: ["paneo", "latigazo", "whip", "desenfoque", "velocidad"],
  tips: [
    "Encadená varios en la misma dirección para un montaje rápido; alterná left y right para un ida y vuelta.",
    "Queda más natural si las dos escenas ya tienen algo de movimiento hacia el mismo lado.",
    "En vertical probá direction up: se siente como deslizar al siguiente video.",
  ],
});
