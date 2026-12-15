import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, pairAt, useClapy } from "../../system";
import {
  clamp,
  CLIP_NONE,
  demoTimeline,
  demoWindow,
  dirVector,
  FILL,
  lerp,
  r1,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Direction,
  type PresentationProps,
} from "./_shared";

/**
 * Diagonal stripes: bands of alternating colors shoot across the frame one after another; each band
 * stretches from its head to its tail and, where its tail has passed, the new scene is already there.
 */
export type StripesOptions = {
  /** Where the stripes travel to. */
  direction: Direction;
  /** Number of stripes. */
  count: number;
  /** Tilt of the stripes, in degrees (0 = straight). */
  tilt: number;
  sound: boolean;
};

export const STRIPES_DEFAULTS: StripesOptions = { direction: "right", count: 6, tilt: 24, sound: true };

/** Recommended timing: 28 frames. */
export const stripesTiming = linearTiming({ durationInFrames: 28 });

function StripesPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<StripesOptions>) {
  const { width: W, height: H, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const count = Math.max(1, Math.round(passedProps.count));

  // Lane frame: L along the stripes (their travel), N across them.
  const m = dirVector(passedProps.direction);
  const a = (passedProps.tilt * Math.PI) / 180;
  // Rotate against the clock (screen y points down), so "right" climbs like a slash.
  const L = { x: m.x * Math.cos(a) + m.y * Math.sin(a), y: -m.x * Math.sin(a) + m.y * Math.cos(a) };
  const N = { x: -L.y, y: L.x };
  const cx = W / 2;
  const cy = H / 2;
  const corners = [
    [-cx, -cy],
    [cx, -cy],
    [cx, cy],
    [-cx, cy],
  ];
  const ls = corners.map(([x, y]) => x * L.x + y * L.y);
  const ns = corners.map(([x, y]) => x * N.x + y * N.y);
  const lMin = Math.min(...ls) - 2;
  const lMax = Math.max(...ls) + 2;
  const nMin = Math.min(...ns);
  const nMax = Math.max(...ns);
  // Uneven lanes (thick and thin) read more dynamic than an even grid.
  const weights = Array.from({ length: count }, (_, k) => 0.55 + rnd("stripes-w", k) * 0.9);
  const total = weights.reduce((s, w) => s + w, 0);
  const edges = [nMin];
  for (const w of weights) edges.push(edges[edges.length - 1] + ((nMax - nMin) * w) / total);
  const pt = (l: number, n: number) => `${r1(cx + l * L.x + n * N.x)} ${r1(cy + l * L.y + n * N.y)}`;
  const quad = (l0: number, l1: number, n0: number, n1: number) => `M${pt(l0, n0)}L${pt(l1, n0)}L${pt(l1, n1)}L${pt(l0, n1)}Z`;

  const stagger = Math.min(0.045, 0.32 / Math.max(1, count - 1));
  const span = 1 - stagger * (count - 1) - 0.08;

  // Each lane carries a wide band and a thin band of the opposite color that leads it a little:
  // the pair always shows on any background, and the covered moment reads like a barcode.
  let clip = "";
  let allDone = true;
  const bars: Array<{ d: string; color: string }> = [];
  for (let k = 0; k < count; k++) {
    const n0 = edges[k];
    const n1 = edges[k + 1];
    const thin = (n1 - n0) * 0.24;
    const parts = [
      { a: n1 - thin, b: n1, color: pairAt(palette, k + 1).bg, lead: 0.07 },
      { a: n0, b: n1 - thin, color: pairAt(palette, k).bg, lead: 0 },
    ];
    const start = k * stagger + rnd("stripes-s", k) * 0.08;
    for (const part of parts) {
      const t = seg(p + part.lead, start, start + span);
      const head = lerp(lMin, lMax, EASE.inOut(seg(t, 0, 0.55)));
      const tail = lerp(lMin, lMax, EASE.inOut(seg(t, 0.45, 1)));
      if (tail > lMin) clip += quad(lMin - 4, tail, part.a - 0.5, part.b + 0.5);
      if (tail < lMax) allDone = false;
      if (head > lMin && tail < lMax) bars.push({ d: quad(tail - 1.5, head, part.a - 0.75, part.b + 0.75), color: part.color });
    }
  }

  const clipPath = entering && active ? (allDone ? undefined : clip ? `path("${clip}")` : CLIP_NONE) : undefined;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, visibility: entering && p <= 0 ? "hidden" : undefined }}>{children}</AbsoluteFill>
      {entering && active ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {bars.map((b, i) => (
            <path key={i} d={b.d} fill={b.color} />
          ))}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "whoosh", at: 0.45 * T - 19, volume: 0.65 },
          { name: "swoosh", at: 0.62 * T - 8, volume: 0.5 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** Diagonal stripes as a @remotion/transitions presentation. */
export function stripes(options: Partial<StripesOptions> = {}): TransitionPresentation<StripesOptions> {
  return { component: StripesPresentation, props: { ...STRIPES_DEFAULTS, ...options } };
}

function StripesDemo(props: StripesOptions) {
  return <TransitionDemo presentation={stripes(props)} timing={stripesTiming} />;
}

const T = 28;
export const stripesEntry = defineEntry<StripesOptions>({
  id: "tr-stripes",
  category: "transitions",
  title: "Franjas diagonales",
  description:
    "Franjas en diagonal, de colores alternados, cruzan la pantalla una detrás de otra y dejan la escena nueva a su paso. Gráfica, rápida y muy de afiche.",
  component: StripesDemo,
  defaultProps: STRIPES_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde viajan las franjas: left, right, up o down.",
    count: "Cantidad de franjas (4 a 8 queda bien). Cada una lleva una franja fina del otro color.",
    tilt: "Inclinación de las franjas, en grados (0 = rectas, 24 por defecto).",
    sound: "Si suenan el whoosh y el swoosh de las franjas.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 13,
  timeline: demoTimeline(T, 0.15, 0.85),
  palette: "rojo-negro",
  sounds: ["whoosh", "swoosh"],
  tags: ["franjas", "diagonal", "barrido", "rayas", "afiche"],
  tips: [
    "En una paleta de dos colores las franjas alternan tinta y papel: el momento en que tapan todo es un fondo rayado muy gráfico.",
    "Usá la misma dirección en todo el video para que los cambios de escena se lean como avance.",
  ],
});
