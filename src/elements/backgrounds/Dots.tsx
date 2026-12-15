import { noise2D } from "@remotion/noise";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, useClapy } from "../../system";
import { BgTitle, clamp, FrameCanvas, mod, smoothstep } from "./_shared";

export type DotsProps = {
  /** 0 to 1: strength of the dots. */
  intensity: number;
  /** Distance between dots, in u. */
  spacing: number;
  /** Wave speed (1 = a calm pass every few seconds). */
  speed: number;
  /** Direction the wave travels, in degrees (0 = to the right, 90 = down). */
  angle: number;
  /** "dot" (round LEDs) or "square" (pixels). */
  shape: "dot" | "square";
  seed: number;
};

/**
 * A dot matrix with a traveling wave, like an LED sign: a sharp front switches the dots on and a
 * stepped tail switches them off again (4 sizes, so it reads digital). A softer ripple from a
 * drifting center crosses the main wave, and now and then a dot blinks like data.
 */
export function Dots({ intensity = 0.6, spacing = 38, speed = 1, angle = 24, shape = "dot", seed = 0 }: Partial<DotsProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, fps, vmax, palette } = useClapy();
  const k = clamp(intensity, 0, 1);
  const duo = palette.kind === "duo";
  const t = (frame / fps) * speed;
  const sp = Math.max(12, spacing) * u;
  const key = `dots-${seed}`;
  const dir = (angle * Math.PI) / 180;
  const dx = Math.cos(dir);
  const dy = Math.sin(dir);
  const lambda = sp * 18;
  // Ripple center drifts slowly around the frame.
  const rx = W * (0.5 + 0.4 * noise2D(key, 3.1, t * 0.05));
  const ry = H * (0.5 + 0.4 * noise2D(key, 7.7, t * 0.05));
  const blinkStep = Math.floor(frame / 6);

  const draw = (ctx: CanvasRenderingContext2D) => {
    const cols = Math.ceil(W / sp) + 1;
    const rows = Math.ceil(H / sp) + 1;
    const ox = (W - (cols - 1) * sp) / 2;
    const oy = (H - (rows - 1) * sp) / 2;
    const rOff = Math.max(0.9 * u, sp * 0.07);
    const rOn = sp * 0.36;
    const off = new Path2D();
    const on = new Map<string, Path2D>();
    const add = (path: Path2D, x: number, y: number, r: number) => {
      if (shape === "square") {
        path.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76);
      } else {
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, Math.PI * 2);
      }
    };
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = ox + i * sp;
        const y = oy + j * sp;
        // Main wave, with fronts gently bent by noise so they are not ruler-straight.
        const bend = 0.12 * noise2D(key, x / vmax, y / vmax + t * 0.03);
        const ph = (x * dx + y * dy) / lambda - t * 0.3 + bend;
        const band = Math.floor(ph);
        const a = waveLevel(1 - (ph - band), 0.34);
        // Ripple from the drifting center: thin and weaker, a secondary layer under the main wave.
        const d = Math.hypot(x - rx, y - ry) / (sp * 8) - t * 0.6;
        const b = waveLevel(1 - mod(d, 1), 0.14) * 0.3 * smoothstep(sp * 30, sp * 4, Math.hypot(x - rx, y - ry));
        // Data blink: a few dots switch on for a moment.
        const blink = random(`${key}-${i}-${j}-${blinkStep}`) > 0.994 ? 0.75 : 0;
        // Quantize to 4 sizes: steps read as digital, not as a smooth gradient.
        const level = Math.round(Math.max(a, b, blink) * 4) / 4;
        if (level <= 0) {
          add(off, x, y, rOff);
          continue;
        }
        const r = rOff + (rOn - rOff) * level;
        const colorIndex = a >= b ? band : Math.floor(d) + 2;
        const color = duo ? palette.ink : accentAt(palette, colorIndex);
        let path = on.get(color);
        if (!path) {
          path = new Path2D();
          on.set(color, path);
        }
        add(path, x, y, r);
      }
    }
    ctx.fillStyle = alpha(palette.ink, 0.2 * k + 0.06);
    ctx.fill(off);
    for (const [color, path] of on) {
      ctx.fillStyle = alpha(color, 0.92 * k);
      ctx.fill(path);
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper }}>
      <FrameCanvas width={W} height={H} draw={draw} />
    </AbsoluteFill>
  );
}

/**
 * Level of a dot as the wave passes (`q` goes 0 → 1 over one cycle): a sharp front that pops on
 * (with a little overshoot), then a tail that switches it off within `tail` of the cycle.
 */
function waveLevel(q: number, tail: number): number {
  const front = 0.05;
  if (q < front) return EASE.back(q / front);
  const fall = (q - front) / tail;
  return fall >= 1 ? 0 : Math.pow(1 - fall, 1.6);
}

function DotsDemo(props: DotsProps) {
  return (
    <AbsoluteFill>
      <Dots {...props} />
      <BgTitle name="Puntos" />
    </AbsoluteFill>
  );
}

export const dotsEntry = defineEntry<DotsProps>({
  id: "bg-dots",
  category: "backgrounds",
  title: "Matriz de puntos",
  description:
    "Una matriz de puntos donde pasan ondas de puntos «encendidos», como un cartel de LEDs. Look binario y digital que se mueve sin fin.",
  component: DotsDemo,
  defaultProps: { intensity: 0.6, spacing: 38, speed: 1, angle: 24, shape: "dot", seed: 0 },
  propsDoc: {
    intensity: "Fuerza de los puntos, de 0 a 1.",
    spacing: "Distancia entre puntos, en unidades u (más chico = más denso).",
    speed: "Velocidad de las ondas.",
    angle: "Dirección en la que viaja la onda, en grados (0 = hacia la derecha, 90 = hacia abajo).",
    shape: "«dot»: puntos redondos; «square»: píxeles cuadrados.",
    seed: "Semilla del ruido y de los parpadeos.",
  },
  durationInFrames: 180,
  stillFrame: 100,
  palette: "lima-negro",
  tags: ["fondo", "puntos", "led", "binario", "digital", "onda", "loop"],
  tips: [
    "Con shape «square» y spacing chico parece una pantalla de píxeles.",
    "Ideal para temas de tecnología, datos o IA; combina con textos en fuente mono.",
    "Si el texto es chico, bajá intensity a 0,4 para que las ondas no distraigan.",
  ],
});
