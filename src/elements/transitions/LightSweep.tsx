import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, useClapy } from "../../system";
import { brightest, clamp, demoTimeline, demoWindow, seg, TransitionDemo, TransitionSfx, type PresentationProps } from "./_shared";

/**
 * Light sweep: a bright band of light, tinted with the palette, crosses the frame on a diagonal.
 * The new scene fades in right behind it, so the light seems to leave it behind as it passes.
 */
export type LightSweepOptions = {
  /** Tilt of the band from vertical, in degrees. */
  tilt: number;
  /** Where the light travels to. */
  direction: "left" | "right";
  /** Width of the band, in u. */
  width: number;
  sound: boolean;
};

export const LIGHT_SWEEP_DEFAULTS: LightSweepOptions = { tilt: 20, direction: "right", width: 360, sound: true };

/** Recommended timing: 30 frames. */
export const lightSweepTiming = linearTiming({ durationInFrames: 30 });

function LightSweepPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<LightSweepOptions>) {
  const { width: W, height: H, u, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const angle = (passedProps.direction === "left" ? 270 : 90) + passedProps.tilt;
  const rad = (angle * Math.PI) / 180;
  // Length of the CSS gradient line for this angle (positions below are measured along it).
  const L = Math.abs(W * Math.sin(rad)) + Math.abs(H * Math.cos(rad));
  const bw = Math.max(40, passedProps.width * u);
  const c = -0.6 * bw + (L + 1.2 * bw) * EASE.inOut(p);
  const px = (v: number) => `${Math.round(v)}px`;

  // The new scene is fully there behind the band and fades out just ahead of its core.
  // (A mask only reads alpha: any opaque palette color works as the "show" end.)
  const soft = 0.3 * bw;
  const mask = `linear-gradient(${angle}deg, ${palette.ink} ${px(c - soft)}, transparent ${px(c + soft * 0.4)})`;

  const core = brightest(palette);
  const inner = palette.kind === "multi" ? accentAt(palette, 1) : core;
  const outer = palette.kind === "multi" ? accentAt(palette, 0) : core;
  const th = Math.max(2, 5 * u);
  // A longer glow trails behind the core; the leading edge is sharper.
  const band = `linear-gradient(${angle}deg, ${[
    `${alpha(outer, 0)} ${px(c - 0.62 * bw)}`,
    `${alpha(outer, 0.22)} ${px(c - 0.36 * bw)}`,
    `${alpha(inner, 0.6)} ${px(c - 0.12 * bw)}`,
    `${alpha(core, 0.95)} ${px(c - th)}`,
    `${alpha(core, 0.95)} ${px(c + th)}`,
    `${alpha(inner, 0.5)} ${px(c + 0.07 * bw)}`,
    `${alpha(outer, 0.16)} ${px(c + 0.2 * bw)}`,
    `${alpha(outer, 0)} ${px(c + 0.34 * bw)}`,
  ].join(", ")})`;
  // A thin streak that follows the band, like a second reflection.
  const sc = c - 0.85 * bw;
  const streak = `linear-gradient(${angle}deg, ${alpha(core, 0)} ${px(sc - th * 2)}, ${alpha(core, 0.55)} ${px(sc - th * 0.4)}, ${alpha(core, 0.55)} ${px(sc + th * 0.4)}, ${alpha(core, 0)} ${px(sc + th * 2)})`;

  const zoom = entering ? 1 + 0.03 * (1 - EASE.out(seg(p, 0.3, 1))) : 1 + 0.03 * EASE.inOut(p);

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          maskImage: entering && active ? mask : undefined,
          WebkitMaskImage: entering && active ? mask : undefined,
          visibility: entering && p <= 0 ? "hidden" : undefined,
        }}
      >
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {entering && active ? <AbsoluteFill style={{ backgroundImage: `${band}, ${streak}` }} /> : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "whoosh", at: 0.5 * T - 19, volume: 0.5 },
          { name: "sparkle", at: 0.3 * T, volume: 0.45 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The light sweep as a @remotion/transitions presentation. */
export function lightSweep(options: Partial<LightSweepOptions> = {}): TransitionPresentation<LightSweepOptions> {
  return { component: LightSweepPresentation, props: { ...LIGHT_SWEEP_DEFAULTS, ...options } };
}

function LightSweepDemo(props: LightSweepOptions) {
  return <TransitionDemo presentation={lightSweep(props)} timing={lightSweepTiming} />;
}

const T = 30;
export const lightSweepEntry = defineEntry<LightSweepOptions>({
  id: "tr-light-sweep",
  category: "transitions",
  title: "Barrido de luz",
  description:
    "Una banda de luz brillante, teñida con la paleta, cruza el cuadro en diagonal y la escena nueva aparece justo detrás, como si la luz la fuera revelando. Elegante, ideal para marcas y momentos premium.",
  component: LightSweepDemo,
  defaultProps: LIGHT_SWEEP_DEFAULTS,
  propsDoc: {
    tilt: "Inclinación de la banda respecto de la vertical, en grados (0 es vertical; 15 a 30 queda bien).",
    direction: "Hacia dónde viaja la luz: right o left.",
    width: "Ancho de la banda con su brillo, en u.",
    sound: "Si suenan el whoosh suave y el brillo.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 14,
  timeline: demoTimeline(T, 0.15, 0.85),
  palette: "neon",
  sounds: ["whoosh", "sparkle"],
  tags: ["luz", "brillo", "reflejo", "barrido", "elegante", "glow"],
  tips: [
    "Brilla más en paletas oscuras (neon, aura, cinética invertida): sobre fondos claros se lee como un destello que lava la imagen.",
    "Combina muy bien con logos y títulos: el reflejo pasa por encima como sobre una superficie pulida.",
  ],
});
