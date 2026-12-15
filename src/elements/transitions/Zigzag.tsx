import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, useClapy } from "../../system";
import {
  clamp,
  CLIP_NONE,
  darkest,
  demoTimeline,
  demoWindow,
  dirVector,
  FILL,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Direction,
  type PresentationProps,
} from "./_shared";
import { laneFrame, layerColors, opposite, pathClip, polyPath, type Pt } from "./_shared-a";

/**
 * Zigzag: three bands with saw-tooth edges (big teeth below, finer teeth on top) slide across one
 * after the other until they cover the frame, then peel off in reverse order; the new scene appears
 * behind the last band. Each band casts a short shadow on the one below, and the bottom band has a
 * thin rim in the opposite color so it reads even over a background of its own color.
 */
export type ZigzagOptions = {
  /** Where the bands travel: left, right, up or down. */
  direction: Direction;
  sound: boolean;
};

export const ZIGZAG_DEFAULTS: ZigzagOptions = { direction: "left", sound: true };

/** Recommended timing: 28 frames. */
export const zigzagTiming = linearTiming({ durationInFrames: 28 });

const N = 3;
/** Time one edge takes to cross, the delay between bands, and when the first edge starts leaving. */
const DUR = 0.54;
const STEP = 0.07;
const TRAIL0 = 0.28;
/** Tooth width of each band (vmin) and where its teeth start across the frame (in teeth). */
const TEETH = [0.16, 0.11, 0.075];
const PHASE = [0, 0.5, 0.25];

const leadStart = (k: number) => STEP * k;
const trailStart = (k: number) => TRAIL0 + STEP * (N - 1 - k);

/** Saw-tooth edge in lane coordinates [s, c]: tips at `s`, valleys `depth` behind, across [−tw, C + tw]. */
function zigEdge(s: number, depth: number, tw: number, phase: number, C: number): Pt[] {
  const pts: Pt[] = [];
  const first = Math.floor((-tw - phase) / tw);
  for (let j = first; ; j++) {
    const c = phase + j * tw;
    pts.push([s, c]);
    pts.push([s - depth, c + tw / 2]);
    if (c > C + tw) break;
  }
  return pts;
}

function ZigzagPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<ZigzagOptions>) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const { S, C, at } = laneFrame(passedProps.direction, W, H);
  const dir = dirVector(passedProps.direction);
  const colors = layerColors(palette, N, 1);
  const shadowColor = darkest(palette);
  const rimW = 0.012 * vmin;
  const shadowShift = 0.02 * vmin;

  const bands = TEETH.map((t, k) => {
    const tw = t * vmin;
    const depth = 0.55 * tw;
    const travel = S + depth + rimW;
    const lead = travel * EASE.inOut(seg(p, leadStart(k), leadStart(k) + DUR));
    const trail = travel * EASE.inOut(seg(p, trailStart(k), trailStart(k) + DUR));
    const phase = PHASE[k] * tw;
    return { tw, depth, lead, trail, phase, color: colors[k] };
  });

  const toScreen = (pts: Pt[], shift = 0): Pt[] => pts.map(([s, c]) => at(s + shift, c));
  const bandPoly = (b: (typeof bands)[number], shift = 0): Pt[] => {
    const front = zigEdge(b.lead, b.depth, b.tw, b.phase, C);
    const back = zigEdge(b.trail, b.depth, b.tw, b.phase, C).reverse();
    return toScreen([...front, ...back], shift);
  };

  // New scene: everything behind the bottom band's trailing edge.
  let clip: string | undefined;
  if (entering && active) {
    const b = bands[0];
    if (p <= trailStart(0)) clip = CLIP_NONE;
    else if (p < trailStart(0) + DUR) {
      const edge = zigEdge(b.trail, b.depth, b.tw, b.phase, C);
      const back = -(b.depth + rimW + 10);
      clip = pathClip(polyPath(toScreen([...edge, [back, C + b.tw * 2], [back, -b.tw * 2]])));
    }
  }

  // The old scene drifts ahead of the bands; the new one settles in from behind.
  const push = entering ? -(1 - EASE.out(seg(p, trailStart(0), 1))) : EASE.inOut(seg(p, 0, DUR));
  const shift = 0.03 * S * push;
  const drift = active && Math.abs(push) > 1e-4 ? `translate(${dir.x * shift}px, ${dir.y * shift}px) scale(${1 + 0.06 * Math.abs(push)})` : undefined;

  const rimPath = (s: number) => {
    const b = bands[0];
    const pts = toScreen(zigEdge(s, b.depth, b.tw, b.phase, C));
    return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
  };

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip, opacity: entering && p <= 0 ? 0 : undefined }}>
        <AbsoluteFill style={{ transform: drift }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {entering && active ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {bands.map((b, k) =>
            b.lead - b.trail < 0.5 ? null : (
              <g key={k}>
                <path d={polyPath(bandPoly(b, shadowShift))} fill={shadowColor} opacity={0.3} />
                <path d={polyPath(bandPoly(b))} fill={b.color} />
                {k === 0 ? (
                  <g fill="none" stroke={opposite(palette, b.color)} strokeWidth={rimW} strokeLinejoin="miter">
                    {b.lead > 0 && b.lead < S + b.depth + rimW ? <path d={rimPath(b.lead - rimW / 2)} /> : null}
                    {b.trail > 0 && b.trail < S + b.depth + rimW ? <path d={rimPath(b.trail + rimW / 2)} /> : null}
                  </g>
                ) : null}
              </g>
            ),
          )}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: (STEP + DUR / 2) * T - 8, volume: 0.6 },
          { name: "whoosh", at: (trailStart(1) + DUR / 2) * T - 19, volume: 0.45 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The zigzag wipe as a @remotion/transitions presentation. */
export function zigzag(options: Partial<ZigzagOptions> = {}): TransitionPresentation<ZigzagOptions> {
  return { component: ZigzagPresentation, props: { ...ZIGZAG_DEFAULTS, ...options } };
}

function ZigzagDemo(props: ZigzagOptions) {
  return <TransitionDemo presentation={zigzag(props)} timing={zigzagTiming} />;
}

const T = 28;
export const zigzagEntry = defineEntry<ZigzagOptions>({
  id: "tr-zigzag",
  category: "transitions",
  title: "Zigzag",
  description:
    "Tres bandas con bordes en zigzag cruzan la pantalla una detrás de otra hasta taparla y después se van en orden inverso; la escena nueva aparece detrás de la última. Cada banda tiene dientes de otro tamaño y proyecta una sombra corta sobre la de abajo.",
  component: ZigzagDemo,
  defaultProps: ZIGZAG_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde viajan las bandas: left, right, up o down.",
    sound: "Si suenan el swoosh de entrada y el whoosh de salida.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 20,
  timeline: demoTimeline(T, 0.12, 0.9),
  palette: "rojo-negro",
  sounds: ["swoosh", "whoosh"],
  tags: ["zigzag", "dientes", "bandas", "capas", "barrido", "gráfico"],
  tips: [
    "Usá up o down en videos verticales: las bandas cruzan el lado largo y el movimiento se luce más.",
    "Con paletas de varios colores cada banda toma un acento distinto; con las de dos colores se alternan tinta y papel.",
  ],
});
