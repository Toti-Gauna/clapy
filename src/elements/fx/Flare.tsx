import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, useClapy } from "../../system";
import { brightest, clamp, darkest, FxRoot, lerp, num, r1, smoothstep } from "./_shared";

export type FlareProps = {
  /** Brightness, 0 to 1.5. */
  intensity: number;
  /** Height of the light source, 0 (top) to 1 (bottom). */
  y: number;
  /** Where the light travels. */
  direction: "derecha" | "izquierda";
  /** Second when the light enters the frame. */
  delay: number;
  /** Seconds it takes to cross the frame. */
  seconds: number;
  /** Soft reflections along the line through the center. */
  ghosts: boolean;
  /** Accent used for the streak in multi palettes. */
  accent: number;
};

/** A soft radial spot (an ellipse that fades out from its center). */
function Spot({ x, y, w, h, color, a, stops = [1, 0.55, 0.2, 0] }: { x: number; y: number; w: number; h: number; color: string; a: number; stops?: number[] }) {
  if (a <= 0.002 || w < 1 || h < 0.5) return null;
  const n = stops.length - 1;
  const grad = stops.map((s, i) => `${alpha(color, a * s)} ${r1((i / n) * 100)}%`).join(", ");
  return (
    <div
      style={{
        position: "absolute",
        left: r1(x - w / 2),
        top: r1(y - h / 2),
        width: r1(w),
        height: r1(h),
        background: `radial-gradient(closest-side, ${grad})`,
        mixBlendMode: "screen",
      }}
    />
  );
}

/**
 * Anamorphic flare: a light crosses the frame with a long horizontal streak, a hot core, a soft veil
 * and oval reflections ("ghosts") on the line through the center, all tinted with the palette.
 * Drawn on top with a screen blend: `children` (the footage) goes underneath; without it, it is a
 * transparent layer for any editor.
 */
export function Flare({ intensity, y, direction, delay, seconds, ghosts, accent, children }: FlareProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, u, vmin, vmax, palette } = useClapy();
  const I = Math.max(0, Math.min(1.5, num(intensity, 1)));
  const T = Math.max(0.3, num(seconds, 3.2)) * fps;
  const t = (frame - num(delay, 0.3) * fps) / T;
  // Mostly steady speed, a little slower at both ends.
  const p = lerp(t, EASE.inOut(clamp(t)), 0.35);
  const xn = lerp(-0.18, 1.18, direction === "izquierda" ? 1 - p : p);
  const sx = xn * W;
  const sy = clamp(num(y, 0.32)) * H + Math.sin(t * 2.4) * 0.025 * H;
  // Brightest while the source is in frame, fading at the edges.
  const vis = smoothstep(-0.16, 0.1, xn) * (1 - smoothstep(0.9, 1.16, xn));
  const k = I * vis * (0.82 + 0.18 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37));
  const streak = palette.kind === "multi" ? accentAt(palette, Math.round(num(accent, 1))) : brightest(palette);
  const core = brightest(palette);
  const ghostColors = palette.kind === "multi" ? [0, 2, 3, 1, 4].map((i) => accentAt(palette, i + Math.round(num(accent, 1)))) : [streak, core, streak, core, streak];

  // Ghosts sit on the line from the source through the center, mirrored past it.
  const cx = W / 2;
  const cy = H / 2;
  const ghostList = [
    { t: 0.45, s: 0.05, a: 0.22, ring: false },
    { t: 0.85, s: 0.12, a: 0.1, ring: true },
    { t: 1.25, s: 0.07, a: 0.16, ring: false },
    { t: 1.7, s: 0.2, a: 0.07, ring: true },
    { t: -0.35, s: 0.035, a: 0.18, ring: false },
  ];

  const on = k > 0.003;
  return (
    <FxRoot>
      {children}
      {on && (
        <AbsoluteFill style={{ mixBlendMode: "screen" }}>
          {/* Veil: the whole picture lifts a little toward the light. */}
          <Spot x={sx} y={sy} w={vmax * 2.6} h={vmax * 2.2} color={streak} a={0.11 * k} stops={[1, 0.45, 0.15, 0]} />
          {/* Glow around the source. */}
          <Spot x={sx} y={sy} w={vmin * 0.75} h={vmin * 0.62} color={streak} a={0.55 * k} />
          {/* Streak: wide and soft, then thinner and brighter, then a hairline core. */}
          <Spot x={sx} y={sy} w={W * 2.3} h={64 * u} color={streak} a={0.26 * k} stops={[1, 0.5, 0.18, 0]} />
          <Spot x={sx} y={sy} w={W * 2} h={20 * u} color={streak} a={0.62 * k} stops={[1, 0.6, 0.22, 0]} />
          <Spot x={sx} y={sy} w={W * 1.5} h={Math.max(2, 5 * u)} color={core} a={0.95 * k} stops={[1, 0.7, 0.3, 0]} />
          {/* Hot core. */}
          <Spot x={sx} y={sy} w={vmin * 0.13} h={vmin * 0.11} color={core} a={1 * k} stops={[1, 0.85, 0.35, 0]} />
          {ghosts &&
            ghostList.map((g, i) => {
              const gx = cx + (cx - sx) * g.t;
              const gy = cy + (cy - sy) * g.t;
              const size = vmin * g.s;
              return (
                <Spot
                  key={i}
                  x={gx}
                  y={gy}
                  w={size}
                  h={size * 1.3}
                  color={ghostColors[i % ghostColors.length]}
                  a={g.a * k}
                  stops={g.ring ? [0.15, 0.2, 0.35, 0.9, 0] : [0.9, 0.8, 0.6, 0.3, 0]}
                />
              );
            })}
        </AbsoluteFill>
      )}
    </FxRoot>
  );
}

function FlareDemo(props: FlareProps) {
  const { palette } = useClapy();
  const hidden = useDemoHidden();
  return (
    <Flare {...props}>
      <FakeCamera />
      {/* Dusk: the demo shot is dimmed so the light reads (not in transparent exports). */}
      {!hidden && <AbsoluteFill style={{ backgroundColor: alpha(darkest(palette), 0.42) }} />}
    </Flare>
  );
}

export const flareEntry = defineEntry<FlareProps>({
  id: "fx-flare",
  category: "fx",
  title: "Destello anamórfico",
  description:
    "Una luz cruza el cuadro con la estela horizontal larga de los lentes anamórficos, un núcleo caliente, un velo suave y reflejos ovalados, en los colores de la paleta. Va encima de la toma, o solo con fondo transparente para usarlo en cualquier editor.",
  component: FlareDemo,
  defaultProps: { intensity: 1, y: 0.32, direction: "derecha", delay: 0.3, seconds: 3.2, ghosts: true, accent: 1 },
  propsDoc: {
    intensity: "Brillo, de 0 a 1,5.",
    y: "Altura de la luz: 0 = arriba, 1 = abajo.",
    direction: "Hacia dónde viaja la luz: «derecha» o «izquierda».",
    delay: "Segundo en que la luz entra al cuadro.",
    seconds: "Segundos que tarda en cruzar el cuadro.",
    ghosts: "Reflejos ovalados en la línea que pasa por el centro.",
    accent: "En paletas multi, qué acento tiñe la estela (0, 1, 2…). En las dúo usa el color claro.",
  },
  durationInFrames: 120,
  stillFrame: 48,
  palette: "cian-negro",
  tags: ["destello", "flare", "anamórfico", "luz", "estela", "cine", "overlay"],
  tips: [
    "Envolvé tu toma: <Flare y={0.3}><OffthreadVideo src={…} /></Flare>. Luce más sobre tomas oscuras o de noche.",
    "Exportalo solo con fondo transparente (\"transparent\": true y ProRes 4444) y en CapCut o Premiere ponelo en modo Trama (Screen).",
    "Con seconds 0,6 funciona como transición de luz entre dos clips; con 6 u 8, como un paso lento sobre un título.",
  ],
});
