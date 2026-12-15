import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, useClapy, type Palette } from "../../system";
import {
  brightest,
  clamp,
  CLIP_NONE,
  darkest,
  demoTimeline,
  demoWindow,
  FILL,
  farthestCorner,
  polygonCss,
  r1,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Cue,
  type PresentationProps,
} from "./_shared";
import { clockPoint, firstReach, makeSpeed, svgPoints, type Pt } from "./_shared-a";

/**
 * Clock wipe: a hub pops in the middle of the frame, a thick two-tone hand grows out of it and sweeps
 * a full turn, opening the new scene behind it like a radar sweep (with a fading afterglow and a
 * soft shadow ahead), while the ticks of a dial around the edge of the frame flash as the hand
 * passes them. Then the hand pulls back into the hub and the hub pops away.
 */
export type ClockWipeOptions = {
  /** Which way the hand turns. */
  direction: "clockwise" | "counterclockwise";
  /** Where the hand starts, in degrees: 0 = twelve o'clock, 90 = three, 180 = six, 270 = nine. */
  startAngle: number;
  sound: boolean;
};

export const CLOCK_WIPE_DEFAULTS: ClockWipeOptions = { direction: "clockwise", startAngle: 0, sound: true };

/** Recommended timing: 30 frames. */
export const clockWipeTiming = linearTiming({ durationInFrames: 30 });

// Phases, as shares of the transition.
const GROW = [0, 0.14] as const;
const SWEEP = [0.04, 0.8] as const;
const RETRACT = [0.8, 0.95] as const;
const TICKS = 60;

const sweepEase = EASE.inOut;
/** Degrees swept by the hand at progress p. */
const sweepAt = (p: number) => 360 * sweepEase(seg(p, SWEEP[0], SWEEP[1]));
const sweepSpeed = makeSpeed(sweepEase);

/** The hand is split down the middle: one color on the side it moves toward, another behind. */
function handColors(p: Palette): { lead: string; trail: string } {
  return p.kind === "duo" ? { lead: p.paper, trail: p.ink } : { lead: p.ink, trail: accentAt(p, 1) };
}

function ClockWipePresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<ClockWipeOptions>) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const sgn = passedProps.direction === "counterclockwise" ? -1 : 1;
  const a0 = passedProps.startAngle;
  const cx = W / 2;
  const cy = H / 2;
  const reach = farthestCorner(cx, cy, W, H) * 1.03;

  const sweep = sweepAt(p);
  const hand = a0 + sgn * sweep;
  const grow = EASE.out(seg(p, GROW[0], GROW[1]));
  const retract = EASE.inOut(seg(p, RETRACT[0], RETRACT[1]));
  const len = reach * grow * (1 - retract);
  // The reveal follows the hand while it grows, and stays open while it pulls back.
  const revealR = reach * grow;

  let clipPath: string | undefined;
  if (entering && active) {
    if (sweep >= 359.9 && grow >= 1) clipPath = undefined;
    else if (sweep < 0.05 || revealR < 1) clipPath = CLIP_NONE;
    else {
      const pts: Pt[] = [[cx, cy]];
      const n = Math.max(2, Math.ceil(sweep / 4));
      for (let i = 0; i <= n; i++) pts.push(clockPoint(cx, cy, revealR, a0 + (sgn * sweep * i) / n));
      clipPath = polygonCss(pts);
    }
  }
  const zoom = entering ? 1 + 0.05 * (1 - EASE.out(seg(p, 0.1, 1))) : 1 + 0.035 * EASE.in(seg(p, 0, 0.9));

  let overlay: ReactNode = null;
  if (entering && active) {
    const { lead, trail } = handColors(palette);
    const core = brightest(palette);
    const edge = darkest(palette);
    const flashColor = palette.kind === "multi" ? accentAt(palette, 2) : core;
    const speed = sweepSpeed(seg(p, SWEEP[0], SWEEP[1]));
    const life = grow * (1 - retract);

    // Afterglow behind the hand (like a radar), longer when the hand is fast; shadow just ahead of it.
    const tl = Math.min(sweep, 14 + 62 * speed);
    const glowA = 0.42 * life;
    const at = `at ${r1(cx)}px ${r1(cy)}px`;
    const afterglow =
      sgn > 0
        ? `conic-gradient(from ${r1(hand - tl)}deg ${at}, ${alpha(trail, 0)} 0deg, ${alpha(trail, glowA)} ${r1(tl)}deg, ${alpha(trail, 0)} ${r1(tl)}deg 360deg)`
        : `conic-gradient(from ${r1(hand)}deg ${at}, ${alpha(trail, glowA)} 0deg, ${alpha(trail, 0)} ${r1(tl)}deg 360deg)`;
    const ts = 11;
    const shadowA = 0.3 * life;
    const shadow =
      sgn > 0
        ? `conic-gradient(from ${r1(hand)}deg ${at}, ${alpha(edge, shadowA)} 0deg, ${alpha(edge, 0)} ${ts}deg 360deg)`
        : `conic-gradient(from ${r1(hand - ts)}deg ${at}, ${alpha(edge, 0)} 0deg, ${alpha(edge, shadowA)} ${ts}deg, ${alpha(edge, 0)} ${ts}deg 360deg)`;

    // Dial: ticks on a rectangle just inside the frame, every 6° (longer every 30°).
    const m = 0.045 * vmin;
    const ticks: ReactNode[] = [];
    const fadeOut = 1 - seg(p, 0.82, 0.96);
    for (let k = 0; k < TICKS; k++) {
      const appear = EASE.out(seg(p, 0.1 * (k / TICKS), 0.1 * (k / TICKS) + 0.1));
      const op = appear * fadeOut;
      if (op <= 0.01) continue;
      const deg = a0 + sgn * k * 6;
      const rad = (deg * Math.PI) / 180;
      const ux = Math.sin(rad);
      const uy = -Math.cos(rad);
      const tx = ux > 1e-6 ? (W - m - cx) / ux : ux < -1e-6 ? (m - cx) / ux : Infinity;
      const ty = uy > 1e-6 ? (H - m - cy) / uy : uy < -1e-6 ? (m - cy) / uy : Infinity;
      const t = Math.min(tx, ty);
      const ox = cx + ux * t;
      const oy = cy + uy * t;
      const major = k % 5 === 0;
      // Flash when the hand passes: a quick swell as it arrives, a slower fade after it.
      const dt = sweep - k * 6;
      const f = grow < 0.2 ? 0 : dt >= 0 ? Math.exp(-dt / 38) : Math.exp(dt / 5);
      const tlen = (major ? 0.032 : 0.016) * vmin * (0.4 + 0.6 * appear) * (1 + 1.9 * f);
      const tw = Math.max(1.5, (major ? 0.0075 : 0.004) * vmin * (1 + 1.1 * f));
      const ix = ox - ux * tlen;
      const iy = oy - uy * tlen;
      const ow = Math.max(1, tw * 0.45);
      ticks.push(
        <g key={k} opacity={r1(op * 100) / 100}>
          <line x1={r1(ox)} y1={r1(oy)} x2={r1(ix)} y2={r1(iy)} stroke={edge} strokeWidth={r1(tw + 2 * ow)} strokeLinecap="round" />
          <line x1={r1(ox)} y1={r1(oy)} x2={r1(ix)} y2={r1(iy)} stroke={core} strokeWidth={r1(tw)} strokeLinecap="round" />
          {f > 0.02 && flashColor !== core ? (
            <line x1={r1(ox)} y1={r1(oy)} x2={r1(ix)} y2={r1(iy)} stroke={flashColor} strokeWidth={r1(tw)} strokeLinecap="round" opacity={r1(f * 100) / 100} />
          ) : null}
        </g>,
      );
    }

    // The hand: two halves that meet on its center line (where the reveal edge runs), tapering out.
    const rad = (hand * Math.PI) / 180;
    const d: Pt = [Math.sin(rad), -Math.cos(rad)];
    const q: Pt = [Math.cos(rad) * sgn, Math.sin(rad) * sgn];
    const wb = 0.078 * vmin;
    const wt = wb * 0.6;
    const pt = (along: number, across: number): Pt => [cx + d[0] * along + q[0] * across, cy + d[1] * along + q[1] * across];
    const hub = 0.066 * vmin * EASE.back(seg(p, 0, 0.12)) * (1 - EASE.in(seg(p, 0.84, 0.97)));
    const tail = 0.11 * vmin * grow * (1 - retract);

    overlay = (
      <>
        <AbsoluteFill style={{ backgroundImage: afterglow }} />
        <AbsoluteFill style={{ backgroundImage: shadow }} />
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {ticks}
          {tail > 1 ? (
            <line x1={r1(cx)} y1={r1(cy)} x2={r1(cx - d[0] * tail)} y2={r1(cy - d[1] * tail)} stroke={trail} strokeWidth={r1(wb * 0.8)} strokeLinecap="round" />
          ) : null}
          {len > 1 ? (
            <>
              <polygon points={svgPoints([pt(0, wb / 2), pt(len, wt / 2), pt(len, 0), pt(0, 0)])} fill={lead} />
              <polygon points={svgPoints([pt(0, 0), pt(len, 0), pt(len, -wt / 2), pt(0, -wb / 2)])} fill={trail} />
            </>
          ) : null}
          {hub > 0.5 ? (
            <>
              <circle cx={r1(cx)} cy={r1(cy)} r={r1(hub)} fill={trail} />
              <circle cx={r1(cx)} cy={r1(cy)} r={r1(hub * 0.42)} fill={lead} />
            </>
          ) : null}
        </svg>
      </>
    );
  }

  // A tick on every quarter turn, and the whoosh peaking where the hand is fastest.
  const cues: Cue[] = [{ name: "whoosh", at: ((SWEEP[0] + SWEEP[1]) / 2) * T - 19, volume: 0.45 }];
  for (let k = 1; k <= 4; k++) cues.push({ name: "tick", at: firstReach(sweepAt, k * 90 - 0.01) * T, volume: k === 4 ? 0.75 : 0.55 });

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, opacity: entering && p <= 0 ? 0 : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {overlay}
      <TransitionSfx side={side} enabled={passedProps.sound} cues={cues} />
    </AbsoluteFill>
  );
}

/** The clock wipe as a @remotion/transitions presentation. */
export function clockWipe(options: Partial<ClockWipeOptions> = {}): TransitionPresentation<ClockWipeOptions> {
  return { component: ClockWipePresentation, props: { ...CLOCK_WIPE_DEFAULTS, ...options } };
}

function ClockWipeDemo(props: ClockWipeOptions) {
  return <TransitionDemo presentation={clockWipe(props)} timing={clockWipeTiming} />;
}

const T = 30;
export const clockWipeEntry = defineEntry<ClockWipeOptions>({
  id: "tr-clock-wipe",
  category: "transitions",
  title: "Barrido de reloj",
  description:
    "Una aguja gruesa sale del centro y da una vuelta entera: a su paso descubre la escena nueva, como un radar, mientras se encienden las marcas de un reloj alrededor del cuadro. Ideal para cuentas regresivas, agendas y todo lo que hable de tiempo.",
  component: ClockWipeDemo,
  defaultProps: CLOCK_WIPE_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde gira la aguja: clockwise (como las agujas del reloj) o counterclockwise (al revés).",
    startAngle: "Dónde arranca la aguja, en grados: 0 son las doce, 90 las tres, 180 las seis y 270 las nueve.",
    sound: "Si suenan el whoosh del giro y un tic en cada cuarto de vuelta.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 14,
  timeline: demoTimeline(T, 0.1, 0.9),
  palette: "naranja-tinta",
  sounds: ["whoosh", "tick"],
  tags: ["reloj", "aguja", "radar", "vuelta", "tiempo", "barrido"],
  tips: [
    "Usalo para saltos de tiempo: «una hora después», el día siguiente, el paso de una etapa a otra.",
    "Si el foco de la escena que entra está a la derecha, arrancá en 0 con clockwise: la aguja lo descubre primero.",
    "Con counterclockwise se lee como volver atrás en el tiempo: queda bien para un recuerdo o un flashback.",
  ],
});
