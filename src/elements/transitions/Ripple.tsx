import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, useClapy } from "../../system";
import {
  brightest,
  clamp,
  CLIP_NONE,
  darkest,
  demoTimeline,
  demoWindow,
  farthestCorner,
  FILL,
  r1,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Point,
  type PresentationProps,
} from "./_shared";

/**
 * Ripple: the new scene opens in concentric rings from a point. Each ring starts as a thin line and
 * widens until it meets its neighbors, so the front of the wave is a band of stripes (old and new
 * scene interleaved). Two outlined rings run ahead of the front, like ripples on water.
 */
export type RippleOptions = {
  /** Where the ripple starts (0 to 1 on each axis; 0.5, 0.5 is the center). */
  origin: Point;
  sound: boolean;
};

export const RIPPLE_DEFAULTS: RippleOptions = { origin: { x: 0.5, y: 0.5 }, sound: true };

/** Recommended timing: 32 frames. */
export const rippleTiming = linearTiming({ durationInFrames: 32 });

/** Time the front takes to reach the farthest corner, and how long each ring takes to open. */
const SPREAD = 0.62;
const OPEN = 0.34;
/** Ring width (vmin). */
const RING = 0.07;

const circle = (cx: number, cy: number, r: number) =>
  `M${r1(cx - r)} ${r1(cy)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z`;

function RipplePresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<RippleOptions>) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const cx = clamp(passedProps.origin.x, -0.5, 1.5) * W;
  const cy = clamp(passedProps.origin.y, -0.5, 1.5) * H;
  const rw = RING * vmin;
  const R = farthestCorner(cx, cy, W, H) + rw;
  const rings = Math.ceil(R / rw);
  const front = (R * p) / SPREAD;

  // Opened part of every ring slot [i·rw, (i+1)·rw], merged into runs where neighbors touch.
  let clip: string | undefined;
  if (entering && active) {
    const runs: Array<[number, number]> = [];
    let complete = true;
    for (let i = 0; i < rings; i++) {
      const t0 = SPREAD * ((i * rw) / R);
      const open = EASE.inOut(seg(p, t0, t0 + OPEN));
      if (open < 1) complete = false;
      if (open <= 0) continue;
      const mid = (i + 0.5) * rw;
      const a = i === 0 ? 0 : mid - (rw / 2) * open;
      const b = i === 0 ? rw * open : mid + (rw / 2) * open;
      const last = runs[runs.length - 1];
      // Hairline gaps are closed (the runs are drawn 0.5 px larger on each side and must not overlap).
      if (last && a <= last[1] + Math.max(1.2, 0.08 * rw)) last[1] = b;
      else runs.push([a, b]);
    }
    if (!complete) {
      let d = "";
      for (const [a, b] of runs) d += circle(cx, cy, b + 0.5) + (a > 0.5 ? circle(cx, cy, a - 0.5) : "");
      clip = d ? `path(evenodd, "${d}")` : CLIP_NONE;
    }
  }

  // Outlined rings ahead of the front.
  const lead = [1, 2.3].map((k, j) => {
    const r = front + k * rw * 1.6;
    const fade = Math.min(seg(p, 0.02 + j * 0.04, 0.1 + j * 0.04), 1 - seg(r, R - 2 * rw, R + rw));
    return { r, a: fade, color: palette.kind === "duo" ? brightest(palette) : accentAt(palette, 1 + j) };
  });
  const stroke = 0.011 * vmin;

  const zoom = entering ? 1 + 0.05 * (1 - EASE.out(seg(p, 0, 0.95))) : 1 + 0.025 * EASE.in(seg(p, 0, 0.9));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip, opacity: entering && p <= 0 ? 0 : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined, transformOrigin: `${r1(cx)}px ${r1(cy)}px` }}>
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
      {entering && active ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {lead.map((l, j) =>
            l.a <= 0.01 ? null : (
              <g key={j} opacity={l.a} fill="none">
                <circle cx={cx} cy={cy} r={l.r} stroke={darkest(palette)} strokeWidth={stroke * 2.6} />
                <circle cx={cx} cy={cy} r={l.r} stroke={l.color} strokeWidth={stroke} />
              </g>
            ),
          )}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "pop", at: 0, volume: 0.5 },
          { name: "ding", at: 0.12 * T, volume: 0.2 },
          { name: "whoosh", at: 0.5 * T - 19, volume: 0.45 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The ripple reveal as a @remotion/transitions presentation. */
export function ripple(options: Partial<RippleOptions> = {}): TransitionPresentation<RippleOptions> {
  return { component: RipplePresentation, props: { ...RIPPLE_DEFAULTS, ...options } };
}

function RippleDemo(props: RippleOptions) {
  return <TransitionDemo presentation={ripple(props)} timing={rippleTiming} />;
}

const T = 32;
export const rippleEntry = defineEntry<RippleOptions>({
  id: "tr-ripple",
  category: "transitions",
  title: "Onda",
  description:
    "La escena nueva se abre en anillos concéntricos desde un punto, como una piedra en el agua: cada anillo nace finito y se ensancha hasta tocar a sus vecinos. Dos anillos de contorno corren adelante del frente de la onda.",
  component: RippleDemo,
  defaultProps: RIPPLE_DEFAULTS,
  propsDoc: {
    origin: "Dónde nace la onda, de 0 a 1 en cada eje ({ x: 0.5, y: 0.5 } es el centro). Ponelo sobre un botón o un objeto para que la escena salga de ahí.",
    sound: "Si suenan la gota del inicio, el ding y el whoosh de la expansión.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 12,
  timeline: demoTimeline(T, 0.1, 0.85),
  palette: "violeta-crema",
  sounds: ["pop", "ding", "whoosh"],
  tags: ["onda", "anillos", "círculos", "agua", "radar", "revelar"],
  tips: [
    "Poné el origin donde está el foco de la escena que sale (un botón, una cara, un logo genérico) y la onda nace ahí.",
    "Con el origin en una esquina, por ejemplo { x: 0, y: 1 }, la onda barre la pantalla en diagonal.",
  ],
});
