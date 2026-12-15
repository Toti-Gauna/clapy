import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, useClapy, type Palette } from "../../system";
import {
  brightest,
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  r1,
  rnd,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";
import { r2, r3, smooth } from "./_shared-b";

/**
 * Spin: the old scene speeds up into a turn, the new one comes out of it and slows down to rest.
 * Each scene is scaled just enough to keep covering the frame at every angle. The motion trail is
 * drawn on top: tapered arcs in the palette's colors that turn with the scenes, longer and brighter
 * the faster they spin (the scenes themselves are never blurred).
 */
export type SpinOptions = {
  direction: "clockwise" | "counterclockwise";
  /** How many trails (0 = none). */
  streaks: number;
  sound: boolean;
};

export const SPIN_DEFAULTS: SpinOptions = { direction: "clockwise", streaks: 22, sound: true };

/** Recommended timing: 22 frames. */
export const spinTiming = linearTiming({ durationInFrames: 22 });

/** Turn of each scene, in degrees (old: 0 → SWEEP, new: -SWEEP → 0). */
const SWEEP = 90;
/** Ease-in power of the turn (and ease-out for the new scene). */
const POW = 2.4;
const CUT = 0.5;

/** Angle of the old scene (it keeps going a little after the cut, while it fades). */
const oldAngle = (p: number) => SWEEP * Math.pow(Math.max(0, p) / CUT, POW);
/** Angle of the new scene (it starts a little before the cut). */
const newAngle = (p: number) => -SWEEP * Math.pow(Math.max(0, 1 - (p - CUT) / (1 - CUT)), POW);
/** Total turn so far, continuous across the cut: 0 → 2·SWEEP. */
const totalAngle = (p: number) => (p < CUT ? oldAngle(p) : 2 * SWEEP + newAngle(p));
/** Turning speed as a share of the top speed (1 at the cut). */
function speed(p: number): number {
  const t = p < CUT ? p / CUT : 1 - (p - CUT) / (1 - CUT);
  return Math.pow(clamp(t), POW - 1);
}

/** Smallest scale that keeps a frame-sized layer turned by `deg` covering the frame. */
function coverScale(deg: number, W: number, H: number): number {
  const a = (Math.abs(deg) * Math.PI) / 180;
  const c = Math.abs(Math.cos(a));
  const s = Math.abs(Math.sin(a));
  return Math.max(c + (H / W) * s, (W / H) * s + c);
}
/** Same, but never shrinking again while the turn grows (one zoom in, one zoom out). */
function spinScale(deg: number, W: number, H: number): number {
  const peak = (Math.atan(Math.max(W, H) / Math.min(W, H)) * 180) / Math.PI;
  return coverScale(Math.min(Math.abs(deg), peak), W, H);
}

function trailColors(p: Palette): string[] {
  return p.kind === "multi" ? p.accents : [p.ink, p.paper];
}

/** A tapered arc around (cx, cy): thick near the head, thin at the tail. Angles in degrees. */
function arcPath(cx: number, cy: number, r: number, head: number, length: number, width: number): string {
  const n = 18;
  const outer: string[] = [];
  const inner: string[] = [];
  for (let j = 0; j <= n; j++) {
    const f = j / n;
    const a = ((head - length * f) * Math.PI) / 180;
    // Rounded off at the head, thinning out to the tail.
    const hw = 0.5 * width * Math.pow(1 - f, 1.4) * Math.sin((Math.PI / 2) * Math.min(1, f / 0.06));
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    outer.push(`${r1(cx + (r + hw) * cos)} ${r1(cy + (r + hw) * sin)}`);
    inner.push(`${r1(cx + (r - hw) * cos)} ${r1(cy + (r - hw) * sin)}`);
  }
  return `M${outer.join("L")}L${inner.reverse().join("L")}Z`;
}

function SpinPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<SpinOptions>) {
  const { width: W, height: H, u, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const d = passedProps.direction === "counterclockwise" ? -1 : 1;
  const v = active ? speed(p) : 0;
  const dark = darkest(palette);

  const angle = entering ? newAngle(p) : oldAngle(p);
  // A little extra zoom with the speed, for punch.
  const scale = spinScale(angle, W, H) * (1 + 0.06 * v);
  // A straight cut at top speed, under the trails: both scenes are turning the same way there, so
  // the eye reads one continuous turn (a crossfade would mix them into a muddy frame).
  const shown = entering ? p >= CUT : true;

  const scene = (
    <AbsoluteFill
      style={{
        transform: active ? `rotate(${r2(d * angle)}deg) scale(${r3(scale)})` : undefined,
        opacity: shown ? undefined : 0,
      }}
    >
      {children}
      {/* Darker while it spins fast, so the trails stand out. */}
      {active && v > 0.01 ? <AbsoluteFill style={{ backgroundColor: alpha(dark, r3(0.22 * v)) }} /> : null}
    </AbsoluteFill>
  );

  if (!entering) return scene;

  // Trails: drawn once, on top of both scenes.
  const n = Math.max(0, Math.min(40, Math.round(passedProps.streaks)));
  const glow = smooth(v, 0.08, 0.7);
  const cx = W / 2;
  const cy = H / 2;
  const R = Math.hypot(W, H) / 2;
  const colors = trailColors(palette);
  const core = brightest(palette);
  const turn = totalAngle(p);
  // Degrees turned per frame right now.
  const perFrame = (SWEEP * POW * v) / (CUT * Math.max(1, T));
  const trails: Array<{ d: string; color: string; opacity: number }> = [];
  if (active && glow > 0.01) {
    for (let i = 0; i < n; i++) {
      const r = R * (0.14 + 0.86 * Math.sqrt(rnd("spin", i, "r")));
      const head = 360 * rnd("spin", i, "a") + d * turn;
      const len = Math.min(170, perFrame * (2.4 + 2.6 * rnd("spin", i, "l")));
      const width = vmin * (0.008 + 0.026 * Math.pow(rnd("spin", i, "w"), 1.5)) * (0.6 + 0.6 * (r / R));
      const color = colors[i % colors.length];
      const flicker = 0.75 + 0.25 * rnd("spin", i, "o");
      // A soft wide glow, the trail itself, and a long hairline beside it.
      trails.push({ d: arcPath(cx, cy, r, head, d * len * 0.8, width * 3.2), color, opacity: 0.22 * glow });
      trails.push({ d: arcPath(cx, cy, r, head, d * len, width), color, opacity: glow * flicker });
      // Hot core of the wider trails.
      if (width > 0.014 * vmin) trails.push({ d: arcPath(cx, cy, r, head, d * len * 0.7, width * 0.34), color: core, opacity: 0.85 * glow });
      trails.push({ d: arcPath(cx, cy, r + width * 1.8, head - d * 3, d * len * 1.6, Math.max(1, 1.6 * u)), color, opacity: 0.6 * glow });
    }
  }

  return (
    <AbsoluteFill>
      {scene}
      {trails.length > 0 ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          {trails.map((t, i) => (
            <path key={i} d={t.d} fill={t.color} fillOpacity={r3(t.opacity)} />
          ))}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "whoosh", at: CUT * T - 19, volume: 0.8 },
          { name: "swoosh", at: 0.78 * T - 8, volume: 0.3 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The spin as a @remotion/transitions presentation. */
export function spin(options: Partial<SpinOptions> = {}): TransitionPresentation<SpinOptions> {
  return { component: SpinPresentation, props: { ...SPIN_DEFAULTS, ...options } };
}

function SpinDemo(props: SpinOptions) {
  return <TransitionDemo presentation={spin(props)} timing={spinTiming} />;
}

const T = 22;
export const spinEntry = defineEntry<SpinOptions>({
  id: "tr-spin",
  category: "transitions",
  title: "Giro con estela",
  description:
    "La escena acelera en un giro y la nueva sale de ese mismo giro hasta frenar en su lugar. Arriba, estelas curvas en los colores de la paleta acompañan la vuelta: más largas y brillantes cuanto más rápido gira.",
  component: SpinDemo,
  defaultProps: SPIN_DEFAULTS,
  propsDoc: {
    direction: "Sentido del giro: clockwise (horario) o counterclockwise (antihorario).",
    streaks: "Cuántas estelas acompañan el giro, de 0 a 40. Con 0, gira sin estelas.",
    sound: "Si suena el whoosh del giro.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 10,
  timeline: demoTimeline(T, 0.2, 0.8),
  palette: "rosa-negro",
  sounds: ["whoosh", "swoosh"],
  tags: ["giro", "rotación", "estela", "velocidad", "energía", "spin"],
  tips: [
    "Pega fuerte entre escenas con mucho movimiento o en un drop musical: el centro del giro es el pico del whoosh.",
    "Alterná direction en cortes seguidos para que el ritmo no se vuelva repetitivo.",
    "Para contenidos sobrios bajá streaks a 6 u 8: el giro sigue leyéndose y la pantalla queda más limpia.",
  ],
});
