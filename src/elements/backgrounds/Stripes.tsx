import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { useClapy } from "../../system";
import { BgTitle, clamp, mod, useSvgId } from "./_shared";

export type StripesProps = {
  /** 0 to 1: opacity of the stripes (1 = full hazard tape). */
  intensity: number;
  /** Tilt of the stripes in degrees: 0 = horizontal, 45 = diagonal, 90 = vertical. */
  angle: number;
  /** Width of each stripe, in u (the gap is the same width). */
  width: number;
  /** Speed across the stripes, in u per second (negative = the other way). */
  speed: number;
  /** 0 to 1: how much the stripes fade in the middle, to leave room for text. */
  focus: number;
};

/**
 * Diagonal stripes moving forever (the offset wraps every stripe period, so there is no seam).
 * Hazard style in dúo palettes; in multi palettes each stripe takes the next accent.
 */
export function Stripes({ intensity = 0.45, angle = 45, width = 64, speed = 48, focus = 0.6 }: Partial<StripesProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, fps, palette } = useClapy();
  const id = useSvgId("stripes");
  const k = clamp(intensity, 0, 1);
  const duo = palette.kind === "duo";
  const colors = duo ? [palette.ink] : palette.accents;
  const sw = Math.max(4, width) * u;
  const period = sw * 2;
  const cycle = period * colors.length;
  const offset = mod((frame / fps) * speed * u, cycle);
  const diag = Math.hypot(W, H);
  const reach = Math.ceil(diag / period / 2) + colors.length + 1;
  const stripes: { y: number; color: string }[] = [];
  for (let s = -reach; s <= reach; s++) {
    stripes.push({ y: s * period, color: colors[mod(s, colors.length)] });
  }
  const f = clamp(focus, 0, 1);
  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper, overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id={`${id}-g`} cx="0.5" cy="0.5" r="0.72">
            <stop offset="0" stopColor="white" stopOpacity={1 - f * 0.82} />
            <stop offset="0.45" stopColor="white" stopOpacity={1 - f * 0.55} />
            <stop offset="1" stopColor="white" stopOpacity="1" />
          </radialGradient>
          <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <rect width={W} height={H} fill={`url(#${id}-g)`} />
          </mask>
        </defs>
        <g mask={`url(#${id}-m)`} opacity={k}>
          <g transform={`translate(${W / 2} ${H / 2}) rotate(${-angle}) translate(0 ${offset})`}>
            {stripes.map((s, i) => (
              <rect key={i} x={-diag} y={s.y} width={diag * 2} height={sw} fill={s.color} />
            ))}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
}

function StripesDemo(props: StripesProps) {
  return (
    <AbsoluteFill>
      <Stripes {...props} />
      <BgTitle name="Rayas" />
    </AbsoluteFill>
  );
}

export const stripesEntry = defineEntry<StripesProps>({
  id: "bg-stripes",
  category: "backgrounds",
  title: "Rayas en movimiento",
  description:
    "Rayas diagonales que avanzan sin fin, estilo cinta de peligro. Ángulo, ancho y velocidad configurables; en paletas de varios colores cada raya toma el acento siguiente.",
  component: StripesDemo,
  defaultProps: { intensity: 0.45, angle: 45, width: 64, speed: 48, focus: 0.6 },
  propsDoc: {
    intensity: "Opacidad de las rayas, de 0 a 1 (1 = cinta de peligro a todo contraste).",
    angle: "Inclinación en grados: 0 = horizontales, 45 = diagonales, 90 = verticales.",
    width: "Ancho de cada raya en unidades u (el hueco mide lo mismo).",
    speed: "Velocidad en u por segundo (negativo = hacia el otro lado).",
    focus: "Cuánto se aclaran en el centro, de 0 a 1, para dejar lugar al texto.",
  },
  durationInFrames: 150,
  stillFrame: 60,
  palette: "amarillo-negro",
  tags: ["fondo", "rayas", "peligro", "hazard", "diagonal", "loop"],
  tips: [
    "Con intensity 1 y focus 0 es una cinta de peligro a pantalla completa: usala sola, sin texto encima.",
    "Para «en construcción», «atención» o «spoiler», combiná con un título en Anton.",
    "Rayas anchas y lentas se ven más premium que finas y rápidas (las finas hacen moiré en pantallas chicas).",
  ],
});
