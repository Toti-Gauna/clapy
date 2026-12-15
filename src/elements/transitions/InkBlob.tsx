import { noise3D } from "@remotion/noise";
import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, useClapy, type Palette } from "../../system";
import {
  clamp,
  CLIP_NONE,
  demoTimeline,
  demoWindow,
  FILL,
  farthestCorner,
  r1,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Point,
  type PresentationProps,
} from "./_shared";

/**
 * Ink blob: an organic blob of ink spreads from a point, throwing a few drops that it swallows as it
 * grows, and the new scene opens inside it. In a two-color palette the new scene gets a thin rim of
 * the other color; in a multi palette a second blob of another accent comes in between.
 */
export type InkBlobOptions = {
  /** Where the ink falls (0–1 of the frame). */
  seed: Point;
  /** How irregular the edge is: 0 = almost a circle, 1 = very liquid. */
  wobble: number;
  /** Drops thrown around the blob (0 to 16). */
  drops: number;
  sound: boolean;
};

export const INK_BLOB_DEFAULTS: InkBlobOptions = { seed: { x: 0.36, y: 0.58 }, wobble: 0.7, drops: 8, sound: true };

/** Recommended timing: 30 frames. */
export const inkBlobTiming = linearTiming({ durationInFrames: 30 });

/** Delay between the three blobs (lead color, second color or rim, new scene). */
const LAG = 0.13;
/** Points around each blob outline. */
const POINTS = 96;

/** Lead blob color and second color (a full blob in multi palettes, a rim in dúo palettes). */
function blobColors(p: Palette): [string, string] {
  return p.kind === "duo" ? [p.paper, p.ink] : [accentAt(p, 2), accentAt(p, 3)];
}

/** Radius multiplier of the outline at angle `a`: two octaves of looping noise. */
function edge(a: number, wobble: number, time: number): number {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const lo = noise3D("ink-lo", c * 0.85, s * 0.85, time * 0.45);
  const hi = noise3D("ink-hi", c * 2.3, s * 2.3, time * 0.9);
  return 1 + wobble * (0.26 * lo + 0.09 * hi);
}

/** Growth of a blob: a quick splash, then a steady spread that ends covering the frame. */
const growth = (t: number) => 0.1 * EASE.out(seg(t, 0, 0.35)) + 0.9 * EASE.inOut(seg(t, 0.06, 1));

/** Closed Catmull-Rom curve through the points, as cubic Béziers. */
function closedCurve(pts: Array<[number, number]>): string {
  const n = pts.length;
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return `${d}Z`;
}

function InkBlobPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<InkBlobOptions>) {
  const { width: W, height: H, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const sx = passedProps.seed.x * W;
  const sy = passedProps.seed.y * H;
  const wobble = clamp(passedProps.wobble);
  const minDim = Math.min(W, H);
  // Big enough that even the deepest dent of the outline is past the farthest corner.
  const rEnd = (farthestCorner(sx, sy, W, H) / (1 - 0.35 * wobble)) * 1.04;
  const time = p * 1.6;

  const blob = (k: number) => {
    const R = rEnd * growth(seg(p, k * LAG, 1 - (2 - k) * LAG));
    if (R < 0.5) return null;
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < POINTS; i++) {
      const a = (i / POINTS) * Math.PI * 2;
      const r = R * edge(a, wobble, time - k * 0.15);
      pts.push([sx + r * Math.cos(a), sy + r * Math.sin(a)]);
    }
    return closedCurve(pts);
  };

  const [c1, c2] = blobColors(palette);
  const drops: Array<{ x: number; y: number; r: number }> = [];
  if (entering && active) {
    const n = Math.max(0, Math.min(16, Math.round(passedProps.drops)));
    for (let i = 0; i < n; i++) {
      const born = 0.03 + 0.25 * rnd("ink-born", i);
      if (p < born) continue;
      const a = Math.PI * 2 * rnd("ink-angle", i);
      const start = rEnd * growth(seg(born, 0, 1 - 2 * LAG)) * edge(a, wobble, born * 1.6);
      const fly = (0.05 + 0.13 * rnd("ink-fly", i)) * minDim;
      const d = start + fly * EASE.out(seg(p, born, born + 0.28));
      const r = (0.008 + 0.024 * rnd("ink-size", i)) * minDim * EASE.back(seg(p, born, born + 0.07));
      drops.push({ x: sx + d * Math.cos(a), y: sy + d * Math.sin(a), r });
    }
  }

  const reveal = entering && active ? blob(2) : null;
  const clipPath = entering && active ? (reveal ? `path("${reveal}")` : CLIP_NONE) : undefined;
  const zoom = entering ? 1 + 0.08 * (1 - EASE.out(seg(p, 0.2, 1))) : 1 + 0.04 * EASE.in(seg(p, 0, 0.8));
  const origin = `${r1(sx)}px ${r1(sy)}px`;

  // Dúo palettes: a second filled blob would have the old scene's own color and read as a hole,
  // so the new scene gets a rim instead. Multi palettes stack a second accent blob.
  const layered = palette.kind === "multi";
  let lead: string | null = null;
  let second: string | null = null;
  if (entering && active) {
    lead = blob(0);
    second = layered ? blob(1) : null;
  }
  const rim = !layered && reveal ? Math.max(2, 0.015 * minDim) : 0;

  return (
    <AbsoluteFill>
      {entering && active ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {lead ? <path d={lead} fill={c1} /> : null}
          {drops.map((d, i) => (
            <circle key={i} cx={r1(d.x)} cy={r1(d.y)} r={r1(Math.max(0, d.r))} fill={c1} />
          ))}
          {second ? <path d={second} fill={c2} /> : null}
        </svg>
      ) : null}
      <AbsoluteFill style={{ clipPath, visibility: entering && p <= 0 ? "hidden" : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined, transformOrigin: origin }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {rim > 0 && reveal ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          <path d={reveal} fill="none" stroke={c2} strokeWidth={r1(rim)} />
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "pop", at: 1, volume: 0.6 },
          { name: "whoosh", at: 0.5 * T - 19, volume: 0.6 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The ink blob as a @remotion/transitions presentation. */
export function inkBlob(options: Partial<InkBlobOptions> = {}): TransitionPresentation<InkBlobOptions> {
  return { component: InkBlobPresentation, props: { ...INK_BLOB_DEFAULTS, ...options } };
}

function InkBlobDemo(props: InkBlobOptions) {
  return <TransitionDemo presentation={inkBlob(props)} timing={inkBlobTiming} />;
}

const T = 30;
export const inkBlobEntry = defineEntry<InkBlobOptions>({
  id: "tr-ink-blob",
  category: "transitions",
  title: "Mancha de tinta",
  description:
    "Una mancha orgánica de tinta se expande desde un punto, tira gotas que después se traga y deja ver la escena nueva adentro, con un filo del otro color (en paletas multicolor, en capas de dos acentos). Suave, líquida y muy gráfica.",
  component: InkBlobDemo,
  defaultProps: INK_BLOB_DEFAULTS,
  propsDoc: {
    seed: "Punto donde cae la tinta, de 0 a 1 en x e y ({ x: 0.5, y: 0.5 } es el centro).",
    wobble: "Qué tan irregular es el borde: 0 es casi un círculo, 1 es muy líquido.",
    drops: "Cantidad de gotas que salpica alrededor (0 a 16).",
    sound: "Si suenan el pop de la gota y el whoosh de la expansión.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 16,
  timeline: demoTimeline(T, 0.12, 0.82),
  palette: "violeta-crema",
  sounds: ["pop", "whoosh"],
  tags: ["tinta", "mancha", "orgánico", "líquido", "blob", "acuarela"],
  tips: [
    "Hacé caer la tinta donde está el foco de la escena que entra: la mancha parece abrir una ventana justo ahí.",
    "Con wobble bajo (0.2 a 0.4) queda elegante y suave; arriba de 0.8 se vuelve más divertido y caricaturesco.",
  ],
});
