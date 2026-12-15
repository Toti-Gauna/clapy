import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, useClapy } from "../../system";
import {
  brightest,
  bump,
  clamp,
  CLIP_NONE,
  darkest,
  demoTimeline,
  demoWindow,
  FILL,
  polygonCss,
  seg,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";

/**
 * Split: a thin line flashes down the seam, then the old scene breaks into two halves that slide
 * apart and reveal the new scene in the gap. Vertical seam in landscape, horizontal in portrait.
 * The exiting scene is drawn twice while the halves move (one copy per half).
 */
export type SplitOptions = {
  /** Seam direction. auto: vertical in landscape and square, horizontal in portrait. */
  axis: "auto" | "vertical" | "horizontal";
  /** Tilt of the seam, in degrees (0 = straight, 8–15 = dynamic diagonal). */
  tilt: number;
  sound: boolean;
};

export const SPLIT_DEFAULTS: SplitOptions = { axis: "auto", tilt: 0, sound: true };

/** Recommended timing: 24 frames. */
export const splitTiming = linearTiming({ durationInFrames: 24 });

const DRAW_END = 0.22;
const SPLIT_FROM = 0.2;

function useSplitGeometry(opts: SplitOptions) {
  const { width: W, height: H, isPortrait } = useClapy();
  const vertical = opts.axis === "auto" ? !isPortrait : opts.axis === "vertical";
  const phi = ((vertical ? 90 : 0) + opts.tilt) * (Math.PI / 180);
  const s = { x: Math.cos(phi), y: Math.sin(phi) };
  const n = { x: -s.y, y: s.x };
  const cx = W / 2;
  const cy = H / 2;
  const L = Math.hypot(W, H);
  const reach = Math.max(...[[0, 0], [W, 0], [W, H], [0, H]].map(([x, y]) => Math.abs((x - cx) * n.x + (y - cy) * n.y)));
  const at = (a: number, b: number): [number, number] => [cx + s.x * a + n.x * b, cy + s.y * a + n.y * b];
  return { W, H, s, n, L, reach, at };
}

function SplitPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<SplitOptions>) {
  const { u, palette } = useClapy();
  const { W, H, n, L, reach, at } = useSplitGeometry(passedProps);
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const lw = Math.max(2, 5 * u);
  const outline = Math.max(1.5, 3 * u);

  // Opening distance of each half: a small squeeze (anticipation), then they part.
  const dMax = reach + lw * 4;
  const d = dMax * EASE.inOut(seg(p, SPLIT_FROM, 1)) - 10 * u * bump(p, 0.08, SPLIT_FROM + 0.06);
  const parted = active && p >= SPLIT_FROM;

  if (!entering) {
    // Two copies of the old scene, each clipped to its half and moved away from the seam.
    const half = (sign: number) =>
      polygonCss([at(-L, 0), at(L, 0), at(L, sign * L), at(-L, sign * L)]);
    return (
      <AbsoluteFill>
        <AbsoluteFill
          style={{
            clipPath: parted ? half(-1) : undefined,
            transform: parted ? `translate(${-n.x * d}px, ${-n.y * d}px)` : undefined,
          }}
        >
          {children}
        </AbsoluteFill>
        {parted ? (
          <AbsoluteFill style={{ clipPath: half(1), transform: `translate(${n.x * d}px, ${n.y * d}px)` }}>{children}</AbsoluteFill>
        ) : null}
      </AbsoluteFill>
    );
  }

  // The new scene shows only in the gap, with a slight zoom that settles.
  const gap = Math.max(0, d);
  const clipPath = p <= 0 ? CLIP_NONE : active ? (gap > 0.5 && parted ? polygonCss([at(-L, -gap), at(L, -gap), at(L, gap), at(-L, gap)]) : CLIP_NONE) : undefined;
  const zoom = 1 + 0.1 * (1 - EASE.out(seg(p, SPLIT_FROM, 1)));

  // The seam line: drawn top to bottom, flashes wider when it splits, then rides the two edges.
  const draw = EASE.out(seg(p, 0, DRAW_END));
  const flash = bump(p, 0.1, 0.36);
  const width = lw * (1 + 1.6 * flash) * (parted ? 1 - 0.5 * seg(p, 0.5, 1) : 1);
  const core = brightest(palette);
  const edge = darkest(palette);
  const line = (offset: number) => {
    const a0 = -L / 2;
    const a1 = -L / 2 + L * draw;
    const w2 = width / 2;
    const o = outline;
    return (
      <>
        <polygon points={[at(a0, offset - w2 - o), at(a1, offset - w2 - o), at(a1, offset + w2 + o), at(a0, offset + w2 + o)].join(" ")} fill={edge} />
        <polygon points={[at(a0, offset - w2), at(a1, offset - w2), at(a1, offset + w2), at(a0, offset + w2)].join(" ")} fill={core} />
      </>
    );
  };

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, visibility: p <= 0 ? "hidden" : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {active ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {parted && gap > 0.5 ? (
            <>
              {line(-gap)}
              {line(gap)}
            </>
          ) : (
            line(0)
          )}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "tick", at: 1, volume: 0.7 },
          { name: "whoosh", at: 0.62 * T - 19, volume: 0.65 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The split as a @remotion/transitions presentation. */
export function split(options: Partial<SplitOptions> = {}): TransitionPresentation<SplitOptions> {
  return { component: SplitPresentation, props: { ...SPLIT_DEFAULTS, ...options } };
}

function SplitDemo(props: SplitOptions) {
  return <TransitionDemo presentation={split(props)} timing={splitTiming} />;
}

const T = 24;
export const splitEntry = defineEntry<SplitOptions>({
  id: "tr-split",
  category: "transitions",
  title: "Pantalla partida",
  description:
    "Una línea fina destella en el medio, la escena se parte en dos mitades que se abren hacia los costados y en el hueco aparece la escena nueva.",
  component: SplitDemo,
  defaultProps: SPLIT_DEFAULTS,
  propsDoc: {
    axis: "Dirección del corte: auto (vertical en apaisado y cuadrado, horizontal en vertical), vertical u horizontal.",
    tilt: "Inclinación del corte en grados: 0 es recto; entre 8 y 15 queda una diagonal con más energía.",
    sound: "Si suenan el tic de la línea y el whoosh de la apertura.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 14,
  timeline: demoTimeline(T, 0.1, 0.8),
  palette: "crema-tinta",
  sounds: ["tick", "whoosh"],
  tags: ["partida", "mitades", "apertura", "línea", "corte"],
  tips: [
    "Ideal para pasar de una presentación a un tema nuevo: se siente como abrir una puerta.",
    "Mientras se abren las mitades, la escena que sale se dibuja dos veces: si tiene audio propio, ponelo en una pista aparte para que no se duplique.",
  ],
});
