import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, useClapy, type Palette } from "../../system";
import {
  brightest,
  clamp,
  darkest,
  demoTimeline,
  demoWindow,
  r1,
  TransitionDemo,
  TransitionSfx,
  type Direction,
  type PresentationProps,
} from "./_shared";
import { r3, slope, springStep } from "./_shared-b";

/**
 * Elastic slide: the new scene slides in on a spring, overshoots and settles. Its front edge bends
 * with the speed (rounded forward while it rushes in, the other way when it springs back) and the
 * scene stretches a little along the motion; when it overshoots, its back stays pinned to the frame
 * edge, so it stretches instead of leaving a gap. The old scene drifts the same way more slowly
 * (parallax) and darkens under the shadow of the incoming edge.
 */
export type ElasticSlideOptions = {
  /** Where the new scene moves to (it comes in from the opposite side). */
  direction: Direction;
  /** How elastic it is: 0 (stiff) to 1 (very bouncy). */
  bounce: number;
  sound: boolean;
};

export const ELASTIC_SLIDE_DEFAULTS: ElasticSlideOptions = { direction: "left", bounce: 0.5, sound: true };

/** Recommended timing: 28 frames. */
export const elasticSlideTiming = linearTiming({ durationInFrames: 28 });

/** How much the old scene follows (parallax). */
const PARALLAX = 0.3;

/** First moment the spring reaches its end (by bisection: it rises steadily until then). */
function landing(move: (t: number) => number): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (move(mid) >= 1) hi = mid;
    else lo = mid;
  }
  return hi;
}

function rimColor(p: Palette): string {
  return p.kind === "multi" ? accentAt(p, 1) : brightest(p);
}

function ElasticSlidePresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<ElasticSlideOptions>) {
  const { width: W, height: H, u, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const dir = passedProps.direction;
  const vertical = dir === "up" || dir === "down";
  // Along the motion (A) and across it (C).
  const A = vertical ? H : W;
  const C = vertical ? W : H;
  const bounce = clamp(passedProps.bounce);
  // Bouncier: less damping, first overshoot a little later.
  const zeta = 0.78 - 0.3 * bounce;
  const peak = 0.4 + 0.08 * bounce;
  const move = (t: number) => springStep(t, zeta, peak);
  const x = active ? move(p) : p >= 1 ? 1 : 0;
  // Speed as a share of the top speed (about 4.5 times the average for the default bounce).
  const v = active ? slope(move, p) / 4.5 : 0;
  const dark = darkest(palette);

  // Map canonical coordinates (motion toward -U, U from 0 to A; V across) to the frame.
  const map = (U: number, V: number): [number, number] =>
    dir === "left" ? [U, V] : dir === "right" ? [W - U, V] : dir === "up" ? [V, U] : [V, H - U];
  const pt = (U: number, V: number) => map(U, V).map(r1).join(" ");

  if (!entering) {
    const shift = PARALLAX * x * A;
    const t = dir === "left" ? `translateX(${r1(-shift)}px)` : dir === "right" ? `translateX(${r1(shift)}px)` : dir === "up" ? `translateY(${r1(-shift)}px)` : `translateY(${r1(shift)}px)`;
    return (
      <AbsoluteFill style={{ backgroundColor: active ? dark : undefined }}>
        <AbsoluteFill style={{ transform: active ? t : undefined }}>
          {children}
          {active ? <AbsoluteFill style={{ backgroundColor: alpha(dark, r3(0.5 * clamp(x))) }} /> : null}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // Front edge of the new scene, its bend (positive = rounded forward) and its back edge.
  const L = A * (1 - x);
  let front = L;
  let bend = 0.07 * A * clamp(v, -1, 1);
  // Once the front edge has reached the far side, it stays pinned there: the rest of the spring
  // (overshoot, small undershoot) only stretches the scene, it never opens a gap.
  if (p >= landing(move)) {
    front = Math.min(L, 0);
    bend = Math.min(bend, -front);
  }
  const stretch = 0.1 * Math.abs(clamp(v, -1, 1));
  const start = front - Math.abs(bend);
  const end = Math.max(A, L + A * (1 + stretch));
  const scale = (end - start) / A;
  const pad = 4 + 4 * u;
  // Clip only while some of the old scene can still show.
  const showClip = active && front + Math.max(0, bend) > 0.5;
  // Front edge curve: corners at L + bend, middle at L.
  const edge = `M${pt(front + bend, -pad)}Q${pt(front - bend, C / 2)} ${pt(front + bend, C + pad)}`;
  const clip = `path("${edge}L${pt(A + pad, C + pad)}L${pt(A + pad, -pad)}Z")`;
  const origin = dir === "left" ? "left center" : dir === "right" ? "right center" : dir === "up" ? "center top" : "center bottom";
  const offset = dir === "left" || dir === "up" ? start : -start;
  const transform = vertical ? `translateY(${r1(offset)}px) scaleY(${r3(scale)})` : `translateX(${r1(offset)}px) scaleX(${r3(scale)})`;

  // Shadow ahead of the front edge and a bright rim on it, both stronger with speed.
  const speed = clamp(Math.abs(v) * 1.4);
  const shadowSteps = [44, 26, 12];
  const rim = rimColor(palette);

  return (
    <AbsoluteFill>
      {showClip && speed > 0.01 ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          {shadowSteps.map((w, i) => (
            <path key={i} d={edge} fill="none" stroke={alpha(dark, r3(0.14 * speed))} strokeWidth={r1(w * u)} />
          ))}
        </svg>
      ) : null}
      <AbsoluteFill
        style={{
          clipPath: showClip ? clip : undefined,
          opacity: p <= 0 ? 0 : undefined,
        }}
      >
        <AbsoluteFill style={{ transformOrigin: origin, transform: active ? transform : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {showClip && speed > 0.01 ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <path d={edge} fill="none" stroke={alpha(rim, r3(0.9 * speed))} strokeWidth={r1(Math.max(2, 5 * u))} />
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: 0.16 * T - 8, volume: 0.75 },
          { name: "pop", at: peak * T, volume: 0.25 + 0.2 * bounce },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The elastic slide as a @remotion/transitions presentation. */
export function elasticSlide(options: Partial<ElasticSlideOptions> = {}): TransitionPresentation<ElasticSlideOptions> {
  return { component: ElasticSlidePresentation, props: { ...ELASTIC_SLIDE_DEFAULTS, ...options } };
}

function ElasticSlideDemo(props: ElasticSlideOptions) {
  return <TransitionDemo presentation={elasticSlide(props)} timing={elasticSlideTiming} />;
}

const T = 28;
export const elasticSlideEntry = defineEntry<ElasticSlideOptions>({
  id: "tr-elastic-slide",
  category: "transitions",
  title: "Deslizamiento elástico",
  description:
    "La escena nueva entra deslizándose con un resorte: se pasa un poco y vuelve a su lugar. El borde delantero se curva con la velocidad y la imagen se estira apenas, como si fuera elástica; la escena vieja se corre más despacio y se oscurece bajo la sombra del borde.",
  component: ElasticSlideDemo,
  defaultProps: ELASTIC_SLIDE_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde se mueve la escena nueva (entra por el lado opuesto): left, right, up o down.",
    bounce: "Cuánto rebota, de 0 (firme, casi sin pasarse) a 1 (muy elástico).",
    sound: "Si suenan el swoosh de la entrada y el pop del rebote.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 5,
  timeline: demoTimeline(T, 0.08, 0.6),
  palette: "lima-negro",
  sounds: ["swoosh", "pop"],
  tags: ["deslizar", "elástico", "resorte", "rebote", "slide", "jugoso"],
  tips: [
    "Queda muy bien en contenidos livianos o de producto: el rebote le da un toque lúdico sin ser exagerado.",
    "En vertical (9:16) usá direction up para que se sienta como pasar al siguiente video.",
    "Con bounce en 0 el movimiento queda firme y elegante; arriba de 0.7 ya es claramente caricaturesco.",
  ],
});
