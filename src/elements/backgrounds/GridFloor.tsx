import { noise2D } from "@remotion/noise";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, useClapy } from "../../system";
import { BgTitle, clamp, smoothstep, useSvgId } from "./_shared";

export type GridFloorProps = {
  /** 0 to 1: strength of lines, glow and sun. */
  intensity: number;
  /** Cells per second toward the camera. */
  speed: number;
  /** Height of the horizon, 0 (top) to 1 (bottom). */
  horizon: number;
  /** Width of a cell at the bottom edge, in u. */
  cell: number;
  /** Striped sun sitting on the horizon. */
  sun: boolean;
  /** Small twinkling dots in the sky. */
  stars: boolean;
};

/**
 * Perspective grid floor that rolls toward the camera forever (the offset wraps every cell, so it
 * never jumps), with a glow on the horizon, an optional striped sun and stars.
 */
export function GridFloor({
  intensity = 0.7,
  speed = 1,
  horizon = 0.62,
  cell = 170,
  sun = true,
  stars = true,
}: Partial<GridFloorProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, fps, palette, isPortrait } = useClapy();
  const id = useSvgId("floor");
  const k = clamp(intensity, 0, 1);
  const duo = palette.kind === "duo";
  const line = duo ? palette.ink : accentAt(palette, 0);
  const glow = duo ? palette.ink : accentAt(palette, 1);
  const t = frame / fps;

  const yh = H * clamp(horizon, 0.15, 0.85);
  const cx = W / 2;
  const floorH = H - yh;
  // Pinhole camera: 1 world unit = 1 cell. At depth Z = 1 a cell is `cellPx` wide.
  const cellPx = Math.max(40, cell) * u;
  const f = cellPx;
  const camH = floorH / f;
  const travel = t * speed * 1.2;
  const s = travel - Math.floor(travel);
  // Slow lateral drift of the camera, so the vertical lines sway a little.
  const camX = 0.45 * noise2D("grid-floor", t * 0.08, 0.5);
  const project = (X: number, Z: number) => ({ x: cx + (f * (X - camX)) / Z, y: yh + (f * camH) / Z });

  const zFar = 26;
  const lineW = 3.6 * u;
  const horizontals: { y: number; w: number; o: number }[] = [];
  for (let n = 1; n <= zFar; n++) {
    const Z = n - s;
    if (Z <= 0.05) continue;
    const { y } = project(0, Z);
    if (y > H + lineW * 4) continue;
    horizontals.push({ y, w: Math.max(0.8 * u, lineW / Math.pow(Z, 0.8)), o: 1 - smoothstep(zFar * 0.55, zFar, Z) });
  }

  const nx = W / cellPx;
  const M = Math.ceil(nx * 5) + 2;
  const zBottom = 0.5;
  const verticals: string[] = [];
  for (let m = -M; m <= M; m++) {
    const b = project(m, zBottom);
    const w = lineW / zBottom;
    verticals.push(`M ${cx} ${yh} L ${b.x - w / 2} ${b.y} L ${b.x + w / 2} ${b.y} Z`);
  }

  // Sun: a disc on the horizon, with slits that slide down and widen toward the bottom.
  const sunR = isPortrait ? W * 0.36 : Math.min(W, H) * 0.34;
  const sunCy = yh - sunR * 0.12;
  const slits: { y: number; h: number }[] = [];
  const slitPhase = (t * 0.4) % 1;
  const slitStart = 0.36;
  const slitStep = 0.095;
  for (let i = -1; i < 9; i++) {
    const v = slitStart + (i + slitPhase) * slitStep;
    if (v < slitStart || v > 1.1) continue;
    const grow = (v - slitStart) / (1 - slitStart);
    slits.push({ y: sunCy - sunR + v * 2 * sunR, h: Math.max(0, grow * 0.62 * slitStep * 2 * sunR) });
  }

  const starList = stars
    ? Array.from({ length: isPortrait ? 34 : 46 }, (_, i) => {
        const r = (n: string) => random(`floor-star-${i}-${n}`);
        const x = r("x") * W;
        const y = r("y") * yh * 0.92;
        const tw = 0.5 + 0.5 * Math.sin(t * (1.2 + r("s") * 2.2) * Math.PI + r("p") * 6.28);
        const fadeNearHorizon = 1 - smoothstep(yh * 0.55, yh * 0.95, y);
        return { x, y, r: (1 + r("r") * 2.2) * u, o: (0.25 + 0.75 * tw) * fadeNearHorizon * (0.25 + r("o") * 0.5) };
      })
    : [];

  const sunTop = duo ? palette.ink : accentAt(palette, 1);
  const sunBottom = duo ? palette.ink : accentAt(palette, 0);
  const sunA = (duo ? 0.34 : 0.82) * k;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper, overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id={`${id}-sky`} cx={cx} cy={yh} r={Math.max(W, H) * 0.62} gradientUnits="userSpaceOnUse" gradientTransform={`translate(${cx} ${yh}) scale(1 0.55) translate(${-cx} ${-yh})`}>
            <stop offset="0" stopColor={alpha(glow, 0.5 * k)} />
            <stop offset="0.35" stopColor={alpha(glow, 0.2 * k)} />
            <stop offset="1" stopColor={alpha(glow, 0)} />
          </radialGradient>
          <radialGradient id={`${id}-bounce`} cx={cx} cy={yh} r={W * 0.5} gradientUnits="userSpaceOnUse" gradientTransform={`translate(${cx} ${yh}) scale(1 0.32) translate(${-cx} ${-yh})`}>
            <stop offset="0" stopColor={alpha(glow, 0.32 * k)} />
            <stop offset="1" stopColor={alpha(glow, 0)} />
          </radialGradient>
          <linearGradient id={`${id}-fade`} x1="0" y1={yh} x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="0.07" stopColor="white" stopOpacity="0.18" />
            <stop offset="0.35" stopColor="white" stopOpacity="0.7" />
            <stop offset="0.8" stopColor="white" stopOpacity="1" />
          </linearGradient>
          <mask id={`${id}-floor`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <rect x="0" y={yh} width={W} height={floorH} fill={`url(#${id}-fade)`} />
          </mask>
          <linearGradient id={`${id}-sun`} x1="0" y1={sunCy - sunR} x2="0" y2={sunCy + sunR} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={sunTop} stopOpacity={sunA} />
            <stop offset="0.75" stopColor={sunBottom} stopOpacity={sunA * 0.9} />
          </linearGradient>
          <mask id={`${id}-slits`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <rect x="0" y="0" width={W} height={yh} fill="white" />
            {slits.map((sl, i) => (
              <rect key={i} x={cx - sunR - 2} y={sl.y - sl.h / 2} width={sunR * 2 + 4} height={sl.h} fill="black" />
            ))}
          </mask>
        </defs>

        <rect x="0" y="0" width={W} height={H} fill={`url(#${id}-sky)`} />
        {starList.map((st, i) => (
          <circle key={i} cx={st.x} cy={st.y} r={st.r} fill={palette.ink} opacity={st.o * k} />
        ))}
        {sun && <circle cx={cx} cy={sunCy} r={sunR} fill={`url(#${id}-sun)`} mask={`url(#${id}-slits)`} />}

        <rect x="0" y={yh} width={W} height={floorH} fill={palette.paper} />
        <rect x="0" y={yh} width={W} height={floorH} fill={`url(#${id}-bounce)`} />
        <g mask={`url(#${id}-floor)`} fill={line} opacity={Math.min(1, (duo ? 0.75 : 1.2) * k)}>
          {verticals.map((d, i) => (
            <path key={i} d={d} />
          ))}
          {horizontals.map((h, i) => (
            <rect key={i} x="0" y={h.y - h.w / 2} width={W} height={h.w} opacity={h.o} />
          ))}
        </g>
        <rect x="0" y={yh - 1.5 * u} width={W} height={3 * u} fill={glow} opacity={0.85 * k} />
      </svg>
    </AbsoluteFill>
  );
}

function GridFloorDemo(props: GridFloorProps) {
  return (
    <AbsoluteFill>
      <GridFloor {...props} />
      <BgTitle name="Piso de grilla" anchor={0.3} />
    </AbsoluteFill>
  );
}

export const gridFloorEntry = defineEntry<GridFloorProps>({
  id: "bg-grid-floor",
  category: "backgrounds",
  title: "Piso de grilla",
  description:
    "Una grilla en perspectiva que avanza hacia la cámara sin fin, con un resplandor en el horizonte, un sol rayado y estrellas. Estética synthwave, pero con los colores de la paleta.",
  component: GridFloorDemo,
  defaultProps: { intensity: 0.7, speed: 1, horizon: 0.62, cell: 170, sun: true, stars: true },
  propsDoc: {
    intensity: "Fuerza de líneas, resplandor y sol, de 0 a 1.",
    speed: "Velocidad de avance (1 ≈ una celda y algo por segundo).",
    horizon: "Altura del horizonte: 0 arriba, 1 abajo.",
    cell: "Ancho de una celda en el borde inferior, en unidades u.",
    sun: "Muestra el sol rayado sobre el horizonte.",
    stars: "Muestra estrellas titilando en el cielo.",
  },
  durationInFrames: 180,
  stillFrame: 75,
  palette: "neon",
  tags: ["fondo", "grilla", "perspectiva", "synthwave", "retro", "loop"],
  tips: [
    "Poné el texto arriba del horizonte: el piso tiene más movimiento que el cielo.",
    "Con neon o cinetica queda bien retro; con amarillo-negro, más técnico.",
    "Para un tono más calmo bajá speed a 0,5 y apagá las estrellas.",
  ],
});
