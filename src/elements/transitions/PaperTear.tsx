import { noise2D } from "@remotion/noise";
import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, useClapy } from "../../system";
import {
  brightest,
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  FILL,
  lerp,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Direction,
  type PresentationProps,
} from "./_shared";
import { laneFrame, polyPath, type Pt } from "./_shared-a";

/**
 * Paper tear: a sheet of paper (the paper color, or an accent in multi palettes) with a jagged torn
 * front edge (deterministic noise) and a line of fibers along it sweeps in over the old scene. Then
 * it rips in two along a jagged diagonal (the rip runs back from the front edge, both new edges
 * showing fibers) and the halves fly apart with a little spin, uncovering the new scene. The fibers
 * are the ink color in duo palettes (so the torn edges read even over a paper-colored scene) and
 * the brightest color in multi palettes, which also add a colored layer under them.
 */
export type PaperTearOptions = {
  /** Where the sheet travels to. */
  direction: Direction;
  sound: boolean;
};

export const PAPER_TEAR_DEFAULTS: PaperTearOptions = { direction: "right", sound: true };

/** Recommended timing: 34 frames. */
export const paperTearTiming = linearTiming({ durationInFrames: 34 });

/** The sheet has covered the frame by here; the rip starts a moment later. */
const IN_END = 0.28;
const RIP = 0.34;
// The sheet sweeps in at a good clip and lands softly.
const slide = Easing.bezier(0.45, 0, 0.2, 1);
/** Slope of the rip across the sheet. */
const RIP_TILT = 0.14;

/** Offsets of a torn line at evenly spaced stations: a slow wander plus sharp little teeth. */
function torn(key: string, length: number, step: number, amp: number, scale: number): number[] {
  const n = Math.max(2, Math.ceil(length / step));
  return Array.from({ length: n + 1 }, (_, k) => amp * (0.6 * noise2D(key, ((k / n) * length) / scale, 0.37) + 0.4 * (rnd(key, k) * 2 - 1)));
}

/** Width of the fiber line at each station: irregular, sometimes almost nothing. */
function fibers(key: string, count: number, width: number): number[] {
  return Array.from({ length: count }, (_, k) => width * (0.15 + 0.85 * Math.pow(0.5 + 0.5 * noise2D(key, k / 9, 0.71), 1.4)) * (0.65 + 0.35 * rnd(key, "f", k)));
}

function PaperTearPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<PaperTearOptions>) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const { S, C, at } = laneFrame(passedProps.direction, W, H);

  let overlay: ReactNode = null;
  if (entering && active) {
    const amp = 0.02 * vmin;
    const step = 0.011 * vmin;
    const fiberW = (palette.kind === "duo" ? 0.016 : 0.013) * vmin;
    // Sheet coordinates: `sl` along the travel (0 at the base of the front edge), `c` across.
    const REAR = -2.4 * S;
    const CMIN = -0.4 * C;
    const CMAX = 1.4 * C;
    const scale = 0.12 * vmin;

    // Front edge: stations across the sheet.
    const frontOff = torn("tear-front", CMAX - CMIN, step, amp, scale);
    const nf = frontOff.length - 1;
    const frontC = frontOff.map((_, k) => CMIN + ((CMAX - CMIN) * k) / nf);
    const frontFiber = fibers("tear-front", nf + 1, fiberW);
    const frontAt = (c: number) => {
      const x = clamp((c - CMIN) / (CMAX - CMIN)) * nf;
      const k = Math.min(nf - 1, Math.floor(x));
      return lerp(frontOff[k], frontOff[k + 1], x - k);
    };

    // The rip: from the rear of the sheet to the front edge, slightly diagonal.
    const cStar = C / 2 + RIP_TILT * (S / 2);
    const sStar = frontAt(cStar);
    const ripOff = torn("tear-rip", sStar - REAR, step, amp * 1.15, scale);
    const nr = ripOff.length - 1;
    const ripS = ripOff.map((_, k) => REAR + ((sStar - REAR) * k) / nr);
    const ripC = ripOff.map((o, k) => C / 2 + RIP_TILT * (ripS[k] + S / 2) + o * Math.min(1, (sStar - ripS[k]) / (3 * step)));
    const fiberA = fibers("tear-rip-a", nr + 1, fiberW);
    const fiberB = fibers("tear-rip-b", nr + 1, fiberW * 0.6);

    // Slide in, then it settles straight.
    const eIn = slide(seg(p, 0, IN_END));
    const frontEnd = S + 3 * amp + 0.02 * S;
    const front = lerp(-2.5 * amp, frontEnd, eIn);
    const tilt = (-3.5 * (1 - eIn) * Math.PI) / 180;
    // Rip: the halves turn apart around a pivot behind the entry edge, then fly off.
    const r1 = EASE.inOut(seg(p, RIP, 0.62));
    // The halves speed up as they leave (quadratic: they get going sooner than with EASE.in).
    const r2 = Math.pow(seg(p, 0.44, 0.96), 2);
    const ripping = p >= RIP;
    const pivS = -1.08 * S;
    const pivC = C / 2 + RIP_TILT * (pivS + S / 2);

    type Piece = { beta: number; ds: number; dc: number };
    const place = (pts: Pt[], piece: Piece | null): Pt[] =>
      pts.map(([sl, c]) => {
        let s1 = sl;
        let c1 = c;
        if (piece) {
          const cb = Math.cos(piece.beta);
          const sb = Math.sin(piece.beta);
          const ds = sl - pivS;
          const dc = c - pivC;
          s1 = pivS + ds * cb - dc * sb + piece.ds;
          c1 = pivC + ds * sb + dc * cb + piece.dc;
        }
        // Slide: the sheet turns around the middle of its front edge.
        const cs = Math.cos(tilt);
        const ss = Math.sin(tilt);
        const dc = c1 - C / 2;
        return at(front + s1 * cs - dc * ss, C / 2 + s1 * ss + dc * cs);
      });

    // Duo: paper-colored sheet with ink fibers. Multi: colored paper (an accent) with light fibers.
    const sheet = palette.kind === "duo" ? palette.paper : accentAt(palette, 3);
    const fiber = palette.kind === "duo" ? palette.ink : brightest(palette);
    const layer = palette.kind === "multi" ? accentAt(palette, 1) : null;
    const lift = ripping ? 0.4 + 1.6 * r2 : 0.7 * (1 - eIn) + 0.3;
    const sh: Pt = [0.006 * vmin * (1 + lift), 0.014 * vmin * (1 + lift)];
    const shift = (pts: Pt[], k: number) => pts.map(([x, y]) => [x + sh[0] * k, y + sh[1] * k] as Pt);

    // Bands along the torn edges (fibers, and a colored layer under them in multi palettes).
    const band = (edge: Pt[], inner: Pt[]) => [...edge, ...inner.slice().reverse()];
    const frontBand = (k0: number, k1: number, widthK: number): Pt[] => {
      const edge: Pt[] = [];
      const inner: Pt[] = [];
      for (let k = k0; k <= k1; k++) {
        edge.push([frontOff[k], frontC[k]]);
        inner.push([frontOff[k] - frontFiber[k] * widthK, frontC[k]]);
      }
      return band(edge, inner);
    };
    const ripBand = (sign: 1 | -1, widths: number[], widthK: number, from: number): Pt[] => {
      const edge: Pt[] = [];
      const inner: Pt[] = [];
      for (let k = 0; k <= nr; k++) {
        if (ripS[k] < from) continue;
        edge.push([ripS[k], ripC[k]]);
        inner.push([ripS[k], ripC[k] + sign * widths[k] * widthK]);
      }
      return edge.length >= 2 ? band(edge, inner) : [];
    };
    const kStar = frontC.findIndex((c) => c > cStar);
    const frontA: Pt[] = [];
    const frontB: Pt[] = [];
    frontC.forEach((c, k) => (c < cStar ? frontA : frontB).push([frontOff[k], c]));
    const ripPts: Pt[] = ripS.map((s, k) => [s, ripC[k]]);

    const shapes: Array<{ pts: Pt[]; fill: string }> = [];
    const addPiece = (outline: Pt[], bands: Array<[Pt[], Pt[]]>, piece: Piece | null) => {
      const o = place(outline, piece);
      shapes.push({ pts: shift(o, 2.2), fill: alpha(darkest(palette), 0.1) }, { pts: shift(o, 1), fill: alpha(darkest(palette), 0.2) }, { pts: o, fill: sheet });
      for (const [colored, fiberBand] of bands) {
        if (layer && colored.length) shapes.push({ pts: place(colored, piece), fill: layer });
        if (fiberBand.length) shapes.push({ pts: place(fiberBand, piece), fill: fiber });
      }
    };

    if (!ripping) {
      const outline: Pt[] = [...frontC.map((c, k) => [frontOff[k], c] as Pt), [REAR, CMAX], [REAR, CMIN]];
      addPiece(outline, [[frontBand(0, nf, 2.1), frontBand(0, nf, 1)]], null);
    } else {
      // The rip runs back from the front edge in the first frames of the tear.
      const reach = lerp(sStar, -1.15 * S, EASE.out(seg(p, RIP, 0.46)));
      const a: Piece = { beta: (-(7 * r1 + 9 * r2) * Math.PI) / 180, ds: 0.1 * S * r2, dc: -0.02 * C * r1 - 0.8 * C * r2 };
      const b: Piece = { beta: ((6 * r1 + 10 * r2) * Math.PI) / 180, ds: 0.14 * S * r2, dc: 0.02 * C * r1 + 0.82 * C * r2 };
      const outlineA: Pt[] = [[REAR, CMIN], ...frontA, [sStar, cStar], ...ripPts.slice().reverse()];
      const outlineB: Pt[] = [[sStar, cStar], ...frontB, [REAR, CMAX], ...ripPts];
      const split = kStar < 0 ? nf : kStar;
      addPiece(
        outlineA,
        [
          [frontBand(0, Math.max(0, split - 1), 2.1), frontBand(0, Math.max(0, split - 1), 1)],
          [ripBand(-1, fiberA, 2.1, reach), ripBand(-1, fiberA, 1, reach)],
        ],
        a,
      );
      addPiece(
        outlineB,
        [
          [frontBand(split, nf, 2.1), frontBand(split, nf, 1)],
          [ripBand(1, fiberB, 2.1, reach), ripBand(1, fiberB, 1, reach)],
        ],
        b,
      );
    }

    overlay = (
      <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
        {shapes.map((s, i) => (
          <path key={i} d={polyPath(s.pts)} fill={s.fill} />
        ))}
      </svg>
    );
  }

  const zoom = 1 + 0.03 * EASE.in(seg(p, 0, IN_END));

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: !entering && active ? `scale(${zoom})` : undefined,
          opacity: entering && p < IN_END ? 0 : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {overlay}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: 0.17 * T - 8, volume: 0.6 },
          { name: "hit", at: IN_END * T - 1, volume: 0.3 },
          { name: "click", at: RIP * T, volume: 0.55 },
          { name: "whoosh", at: 0.72 * T - 19, volume: 0.6 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The paper tear as a @remotion/transitions presentation. */
export function paperTear(options: Partial<PaperTearOptions> = {}): TransitionPresentation<PaperTearOptions> {
  return { component: PaperTearPresentation, props: { ...PAPER_TEAR_DEFAULTS, ...options } };
}

function PaperTearDemo(props: PaperTearOptions) {
  return <TransitionDemo presentation={paperTear(props)} timing={paperTearTiming} />;
}

const T = 34;
export const paperTearEntry = defineEntry<PaperTearOptions>({
  id: "tr-paper-tear",
  category: "transitions",
  title: "Papel rasgado",
  description:
    "Una hoja de papel con el borde rasgado y una línea de fibras barre la pantalla y la tapa; enseguida se raja en diagonal y las dos mitades salen volando con un leve giro, dejando ver la escena nueva. Artesanal y con textura.",
  component: PaperTearDemo,
  defaultProps: PAPER_TEAR_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde entra la hoja: left, right, up o down. La rajadura corre en esa misma dirección.",
    sound: "Si suenan el swoosh de la hoja, el golpe al apoyarse, el clic de la rotura y el whoosh de las mitades.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 18,
  timeline: demoTimeline(T, 0.12, 0.88),
  palette: "aura",
  sounds: ["swoosh", "hit", "click", "whoosh"],
  tags: ["papel", "rasgado", "collage", "textura", "artesanal", "rotura"],
  tips: [
    "Va muy bien en videos con estética de collage, recortes o scrapbook, y para revelar una sorpresa.",
    "Con paletas de dos colores la hoja es del color papel y las fibras del color tinta; con las de varios colores la hoja toma un acento y las fibras quedan claras, como un papel de color de verdad.",
  ],
});
