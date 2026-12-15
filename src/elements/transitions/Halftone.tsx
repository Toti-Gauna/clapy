import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, useClapy, type Palette } from "../../system";
import { clamp, demoTimeline, demoWindow, FILL, seg, TransitionDemo, TransitionSfx, useCanvas, type PresentationProps } from "./_shared";

/**
 * Halftone: two screens of print dots (a 45° grid and the same grid shifted half a cell) grow in a
 * wave from a side, a corner or the center, the first color leading and the second swallowing it,
 * until the frame is solid. Then they shrink in the same wave, second color first, uncovering the
 * new scene. At any moment the wave front is a halftone gradient, so it reads with only two colors.
 */
export type HalftoneOrigin = "left" | "right" | "top" | "bottom" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center";

export type HalftoneOptions = {
  /** Where the dots start growing: a side, a corner or the center. */
  origin: HalftoneOrigin;
  /** Distance between dots, in u (the biggest dot is a bit larger). */
  dotSize: number;
  sound: boolean;
};

export const HALFTONE_DEFAULTS: HalftoneOptions = { origin: "left", dotSize: 44, sound: true };

/** Recommended timing: 32 frames. */
export const halftoneTiming = linearTiming({ durationInFrames: 32 });

/** How long the wave takes to cross, the delay of the second screen, and how long a dot grows. */
const SPREAD = 0.24;
const LAG = 0.06;
const GROW = 0.16;
/** The way out starts while the far end is still filling in, so the solid frame never lingers. */
const OUT = 0.44;
/** When the scenes swap, under the solid frame (the first screen still covers everything). */
const SWAP = 0.46;

/** 0 at the origin, 1 at the far end of the frame. */
function waveMetric(origin: HalftoneOrigin, W: number, H: number): (x: number, y: number) => number {
  const diag = W * W + H * H;
  switch (origin) {
    case "left":
      return (x) => x / W;
    case "right":
      return (x) => 1 - x / W;
    case "top":
      return (_, y) => y / H;
    case "bottom":
      return (_, y) => 1 - y / H;
    case "top-left":
      return (x, y) => (x * W + y * H) / diag;
    case "top-right":
      return (x, y) => ((W - x) * W + y * H) / diag;
    case "bottom-left":
      return (x, y) => (x * W + (H - y) * H) / diag;
    case "bottom-right":
      return (x, y) => ((W - x) * W + (H - y) * H) / diag;
    case "center":
    default:
      return (x, y) => Math.hypot(x - W / 2, y - H / 2) / Math.hypot(W / 2, H / 2);
  }
}

/** First screen (leads) and second screen (ends on top, so the frame is solid in it at the middle). */
function screenColors(p: Palette): [string, string] {
  return p.kind === "duo" ? [p.ink, p.paper] : [accentAt(p, 3), accentAt(p, 1)];
}

function HalftonePresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<HalftoneOptions>) {
  const { width: W, height: H, u, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const g = Math.max(8, passedProps.dotSize * u);
  // A dot this big covers its whole cell on its own.
  const rFull = g * Math.SQRT1_2 * 1.05;
  const metric = waveMetric(passedProps.origin, W, H);
  const [c1, c2] = screenColors(palette);

  const ref = useCanvas(
    (ctx) => {
      if (!(entering && active)) return;
      // Rotated lattice (45°): U = (x + y)/√2, V = (y − x)/√2 on a square grid of spacing g.
      const k = Math.SQRT1_2;
      const uMax = (W + H) * k + g;
      const vMin = -W * k - g;
      const vMax = H * k + g;
      const layer = (shift: number, grow0: number, shrink0: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let U = -g + shift; U <= uMax; U += g) {
          for (let V = Math.floor(vMin / g) * g + shift; V <= vMax; V += g) {
            const x = (U - V) * k;
            const y = (U + V) * k;
            if (x < -rFull || x > W + rFull || y < -rFull || y > H + rFull) continue;
            const d = clamp(metric(x, y));
            const grown = EASE.inOut(seg(p, grow0 + SPREAD * d, grow0 + SPREAD * d + GROW));
            const gone = EASE.inOut(seg(p, shrink0 + SPREAD * d, shrink0 + SPREAD * d + GROW));
            const r = rFull * grown * (1 - gone);
            if (r < 0.4) continue;
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, Math.PI * 2);
          }
        }
        ctx.fill();
      };
      // Screen 1 leads on the way in and leaves last; screen 2 sits on top, half a cell off.
      layer(0, 0, OUT + 0.08, c1);
      layer(g / 2, LAG, OUT, c2);
    },
    [p, W, H, g, rFull, c1, c2, passedProps.origin, entering, active],
  );

  const zoom = entering ? 1 + 0.04 * (1 - EASE.out(seg(p, SWAP, 1))) : 1 + 0.03 * EASE.in(seg(p, 0, SWAP));

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: active ? `scale(${zoom})` : undefined,
          opacity: entering && p < SWAP ? 0 : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {entering && active ? <canvas ref={ref} width={W} height={H} style={FILL} /> : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swish-up", at: 0.42 * T - 18, volume: 0.5 },
          { name: "pop", at: SWAP * T, volume: 0.45 },
          { name: "whoosh", at: 0.68 * T - 19, volume: 0.5 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The halftone wipe as a @remotion/transitions presentation. */
export function halftone(options: Partial<HalftoneOptions> = {}): TransitionPresentation<HalftoneOptions> {
  return { component: HalftonePresentation, props: { ...HALFTONE_DEFAULTS, ...options } };
}

function HalftoneDemo(props: HalftoneOptions) {
  return <TransitionDemo presentation={halftone(props)} timing={halftoneTiming} />;
}

const T = 32;
export const halftoneEntry = defineEntry<HalftoneOptions>({
  id: "tr-halftone",
  category: "transitions",
  title: "Trama de puntos",
  description:
    "Puntos de imprenta crecen en ola desde un costado, una esquina o el centro hasta tapar todo, y después se achican en la misma dirección para dejar ver la escena nueva. Dos tramas de colores distintos se cruzan en el frente de la ola: funciona perfecto con paletas de dos colores.",
  component: HalftoneDemo,
  defaultProps: HALFTONE_DEFAULTS,
  propsDoc: {
    origin: "Desde dónde crecen los puntos: left, right, top, bottom, una esquina (top-left, top-right, bottom-left, bottom-right) o center.",
    dotSize: "Distancia entre puntos, en u (entre 30 y 70 queda bien; más grande, más pop art).",
    sound: "Si suenan el barrido de subida, el pop del medio y el whoosh de la salida.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 25,
  timeline: demoTimeline(T, 0.12, 0.88),
  palette: "lima-negro",
  sounds: ["swish-up", "pop", "whoosh"],
  tags: ["trama", "puntos", "halftone", "imprenta", "cómic", "pop art"],
  tips: [
    "Con dotSize grande (70 o más) se vuelve pop art de historieta; con 30 o menos parece una textura de imprenta fina.",
    "Desde center queda muy bien para revelar un producto o un título que está en el medio.",
  ],
});
