import { noise2D } from "@remotion/noise";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, useClapy } from "../../system";
import { BgTitle, clamp, FrameCanvas, smoothstep } from "./_shared";

export type HalftoneProps = {
  /** 0 to 1: opacity of the dots. */
  intensity: number;
  /** Size of the halftone cell, in u. */
  cell: number;
  /** Screen angle in degrees (45 is the classic print angle). */
  angle: number;
  /** Drift speed of the gradient. */
  speed: number;
  /** "circle" dots or "square" (diamond) dots. */
  shape: "circle" | "square";
  seed: number;
};

/**
 * A print-style halftone screen: dot size follows a soft gradient made of drifting light pools,
 * so big areas swell into solid ink and fade to nothing. Area of each dot ∝ the tone, like print.
 */
export function Halftone({
  intensity = 0.6,
  cell = 26,
  angle = 45,
  speed = 1,
  shape = "circle",
  seed = 5,
}: Partial<HalftoneProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, fps, vmax, palette } = useClapy();
  const k = clamp(intensity, 0, 1);
  const duo = palette.kind === "duo";
  const t = (frame / fps) * speed;
  const c = Math.max(8, cell) * u;
  const key = `halftone-${seed}`;
  const rot = (angle * Math.PI) / 180;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  // Tone = a big diagonal wave that travels across + a clear "focus" that drifts near the middle
  // (dots grow away from it), so the center usually stays light for text.
  const wave = 1.15 * vmax;
  const waveDir = rot + Math.PI / 2 + 0.35 * noise2D(key, 9.1, t * 0.03);
  const wx = Math.cos(waveDir);
  const wy = Math.sin(waveDir);
  const fx = W * (0.5 + 0.16 * noise2D(key, 1.7, t * 0.06));
  const fy = H * (0.5 + 0.16 * noise2D(key, 4.4, t * 0.06));
  const focusR = vmax * 0.62;
  const shift = random(`${key}-shift`) * Math.PI * 2;

  const draw = (ctx: CanvasRenderingContext2D) => {
    const half = Math.hypot(W, H) / 2 + c;
    const n = Math.ceil(half / c);
    const paths = new Map<string, Path2D>();
    const maxR = shape === "square" ? c * 0.52 : c * 0.64;
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        // Cell center in the rotated screen, then back to frame coordinates.
        const gx = i * c;
        const gy = j * c;
        const x = W / 2 + gx * cos - gy * sin;
        const y = H / 2 + gx * sin + gy * cos;
        if (x < -c || x > W + c || y < -c || y > H + c) continue;
        const phase = (((x - W / 2) * wx + (y - H / 2) * wy) / wave) * Math.PI * 2 - t * 0.28 + shift;
        const lin = 0.5 + 0.5 * Math.sin(phase);
        const rad = smoothstep(0.12, 1, Math.hypot(x - fx, y - fy) / focusR);
        const tone = clamp((0.58 * lin + 0.52 * rad) * 1.08 - 0.12, 0, 0.97);
        if (tone <= 0.01) continue;
        const r = maxR * Math.sqrt(tone);
        if (r < 0.5) continue;
        // In multi palettes each wave band takes the next accent; the change happens where the
        // dots are smallest, so it never shows as a hard edge.
        const band = Math.floor((phase + Math.PI / 2) / (Math.PI * 2));
        const color = duo ? palette.ink : accentAt(palette, band);
        let path = paths.get(color);
        if (!path) {
          path = new Path2D();
          paths.set(color, path);
        }
        if (shape === "square") {
          // A square aligned with the screen: a diamond at 45°.
          const ax = r * cos;
          const ay = r * sin;
          path.moveTo(x - ax + ay, y - ay - ax);
          path.lineTo(x + ax + ay, y + ay - ax);
          path.lineTo(x + ax - ay, y + ay + ax);
          path.lineTo(x - ax - ay, y - ay + ax);
          path.closePath();
        } else {
          path.moveTo(x + r, y);
          path.arc(x, y, r, 0, Math.PI * 2);
        }
      }
    }
    for (const [color, path] of paths) {
      ctx.fillStyle = color;
      ctx.fill(path);
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper }}>
      <FrameCanvas width={W} height={H} draw={draw} style={{ opacity: Math.min(1, (duo ? 0.8 : 0.9) * k + 0.08) }} />
    </AbsoluteFill>
  );
}

function HalftoneDemo(props: HalftoneProps) {
  return (
    <AbsoluteFill>
      <Halftone {...props} />
      <BgTitle name="Semitono" />
    </AbsoluteFill>
  );
}

export const halftoneEntry = defineEntry<HalftoneProps>({
  id: "bg-halftone",
  category: "backgrounds",
  title: "Semitono",
  description:
    "Una trama de semitono como la de imprenta: el tamaño de cada punto sigue un degradado animado, que se hincha hasta ser tinta sólida y se desvanece. Look de afiche y cómic.",
  component: HalftoneDemo,
  defaultProps: { intensity: 0.6, cell: 26, angle: 45, speed: 1, shape: "circle", seed: 5 },
  propsDoc: {
    intensity: "Opacidad de la trama, de 0 a 1.",
    cell: "Tamaño de la celda en unidades u (más grande = puntos más gordos).",
    angle: "Ángulo de la trama en grados (45 es el clásico de imprenta).",
    speed: "Velocidad con la que se mueve el degradado.",
    shape: "«circle»: puntos redondos; «square»: rombos.",
    seed: "Semilla: cambiala para otro recorrido de las manchas.",
  },
  durationInFrames: 180,
  stillFrame: 90,
  palette: "rojo-negro",
  tags: ["fondo", "semitono", "halftone", "imprenta", "comic", "pop art", "loop"],
  tips: [
    "En crema-tinta parece papel impreso; en rojo-negro, afiche pop.",
    "Celdas grandes (40 o más) se leen mejor en vertical y en pantallas chicas.",
    "Poné el texto con fondo sólido o subí el contraste si cae sobre una zona de tinta llena.",
  ],
});
