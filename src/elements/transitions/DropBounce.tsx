import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, useClapy } from "../../system";
import {
  brightest,
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  r1,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";
import { impactShake, r3 } from "./_shared-b";

/**
 * Drop with bounce: the new scene falls from above under gravity, crushing the old scene into the
 * shrinking gap under it (squashed, darker), lands with a camera shake and a flash, and bounces a
 * couple of times on the floor before it settles. The motion is real ballistics: each bounce is a
 * parabola, lower and shorter by the restitution.
 */
export type DropBounceOptions = {
  /** How much it bounces after landing: 0 (thud, barely any) to 1 (lively). */
  bounce: number;
  sound: boolean;
};

export const DROP_BOUNCE_DEFAULTS: DropBounceOptions = { bounce: 0.5, sound: true };

/** Recommended timing: 30 frames. */
export const dropBounceTiming = linearTiming({ durationInFrames: 30 });

/** Moment of the first impact. */
const LAND = 0.42;

/** Restitution (share of speed kept on each bounce). */
const restitution = (bounce: number) => 0.2 + 0.2 * clamp(bounce);

/**
 * Height of the new scene's bottom edge above the floor, as a share of the frame height: 1 = just
 * above the frame, 0 = on the floor. Falls from 1 in LAND, then bounces.
 */
function height(p: number, e: number): number {
  if (p < LAND) return 1 - (p / LAND) * (p / LAND);
  let t = p - LAND;
  let k = e;
  for (let i = 0; i < 8; i++) {
    const d = 2 * k * LAND;
    if (t < d) {
      const s = t / d;
      return k * k * 4 * s * (1 - s);
    }
    t -= d;
    k *= e;
  }
  return 0;
}

/** Moments (progress) when the scene touches the floor: the impact and the end of each bounce. */
function landings(e: number): number[] {
  const out = [LAND];
  let at = LAND;
  let k = e;
  for (let i = 0; i < 3; i++) {
    at += 2 * k * LAND;
    out.push(at);
    k *= e;
  }
  return out;
}

function DropBouncePresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<DropBounceOptions>) {
  const { width: W, height: H, u, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const e = restitution(passedProps.bounce);
  const h = active ? height(p, e) : entering ? (p >= 1 ? 0 : 1) : 1;
  const dark = darkest(palette);
  const light = brightest(palette);

  if (!entering) {
    // The old scene is crushed into the gap under the falling one (squashed, a little wider and
    // darker); after the impact only the floor is left.
    const k = p < LAND ? h : 0;
    return (
      <AbsoluteFill style={{ backgroundColor: active ? dark : undefined }}>
        <AbsoluteFill
          style={{
            transformOrigin: "50% 100%",
            transform: active ? `scale(${r3(1 + 0.18 * (1 - k))}, ${r3(Math.max(0.0001, k))})` : undefined,
            opacity: active && k <= 0 ? 0 : undefined,
          }}
        >
          {children}
          {active ? <AbsoluteFill style={{ backgroundColor: alpha(dark, r3(0.6 * (1 - k))) }} /> : null}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  const frame = p * T;
  const impact = LAND * T;
  // A sideways shake after the impact; the scene grows just enough to hide its edges.
  const sh = impactShake(frame, Math.round(impact), 0.018 * vmin, 9, "drop");
  const shakeX = sh.y;
  const shakeY = 0.35 * Math.abs(sh.x);
  const zoom = 1 + (2 * Math.abs(shakeX) + 2) / W;
  const bottom = H * (1 - h);
  const since = frame - impact;
  const flash = since >= 0 && since < 3 ? 1 - since / 3 : 0;
  // How much the edge shows: while in the air.
  const air = clamp(h * 12);
  const marks = landings(e);

  return (
    <AbsoluteFill>
      {active && h > 0.002 ? (
        <>
          {/* Shadow of the falling edge on whatever is under it. */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: r1(bottom),
              height: r1(0.12 * H),
              backgroundImage: `linear-gradient(to bottom, ${alpha(dark, r3(0.55 * air))}, ${alpha(dark, 0)})`,
            }}
          />
        </>
      ) : null}
      <AbsoluteFill
        style={{
          transform: active ? `translate(${r1(shakeX)}px, ${r1(-h * H + shakeY)}px) scale(${r3(zoom)})` : undefined,
          transformOrigin: "50% 100%",
          opacity: p <= 0 ? 0 : undefined,
        }}
      >
        {children}
        {active && flash > 0 ? <AbsoluteFill style={{ backgroundColor: alpha(light, r3(0.16 * flash)) }} /> : null}
        {active && (air > 0.01 || flash > 0) ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: r1(Math.max(2, 4 * u)),
              backgroundColor: alpha(light, r3(0.6 * Math.max(air, flash))),
            }}
          />
        ) : null}
      </AbsoluteFill>
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "whoosh", at: impact - 19, volume: 0.6 },
          { name: "impact", at: impact, volume: 0.85 },
          { name: "hit", at: marks[1] * T, volume: 0.25 + 0.15 * clamp(passedProps.bounce) },
          { name: "tick", at: marks[2] * T, volume: 0.25 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The drop with bounce as a @remotion/transitions presentation. */
export function dropBounce(options: Partial<DropBounceOptions> = {}): TransitionPresentation<DropBounceOptions> {
  return { component: DropBouncePresentation, props: { ...DROP_BOUNCE_DEFAULTS, ...options } };
}

function DropBounceDemo(props: DropBounceOptions) {
  return <TransitionDemo presentation={dropBounce(props)} timing={dropBounceTiming} />;
}

const T = 30;
export const dropBounceEntry = defineEntry<DropBounceOptions>({
  id: "tr-drop-bounce",
  category: "transitions",
  title: "Caída con rebote",
  description:
    "La escena nueva cae desde arriba con gravedad y aplasta a la vieja, que se achata y se oscurece en el hueco que le queda. Golpea el piso con un sacudón y un destello, rebota un par de veces y se asienta.",
  component: DropBounceDemo,
  defaultProps: DROP_BOUNCE_DEFAULTS,
  propsDoc: {
    bounce: "Cuánto rebota al caer, de 0 (golpe seco) a 1 (rebote vivo).",
    sound: "Si suenan el whoosh de la caída, el impacto y los golpecitos de los rebotes.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 10,
  timeline: demoTimeline(T, 0.15, 0.75),
  palette: "naranja-tinta",
  sounds: ["whoosh", "impact", "hit", "tick"],
  tags: ["caída", "rebote", "gravedad", "impacto", "golpe", "física"],
  tips: [
    "Ideal para remates: un precio, un dato o un título que cae con peso propio.",
    "Con bounce en 0 queda un golpe seco y contundente; con 1 se vuelve juguetón.",
    "El impacto suena justo cuando toca el piso: si hay música, hacelo coincidir con un golpe del ritmo.",
  ],
});
