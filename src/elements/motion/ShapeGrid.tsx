import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, progress, useClapy } from "../../system";
import { clamp, seg } from "./_shared";

export type ShapeGridProps = {
  /** Columns (0 = automatic: 8 in landscape, 6 in square, 4 in portrait). */
  cols: number;
  /** How the wave crosses the grid. */
  wave: "diagonal" | "radial" | "rows";
  /** 1 = one square → circle → square cycle every 2 s. */
  speed: number;
  /** Empty space around each shape, 0 to 0.6 of the cell. */
  gap: number;
  /** Alternate solid and outlined shapes, like a checkerboard. */
  checker: boolean;
  /** Small crosses at the grid intersections. */
  marks: boolean;
};

/**
 * A Swiss-style grid where every shape morphs square → circle → square while it turns 45° per
 * step, in a wave that crosses the grid. The loop is seamless (a square that turned 90° looks the
 * same).
 */
export function ShapeGrid({
  cols = 0,
  wave = "diagonal",
  speed = 1,
  gap = 0.24,
  checker = true,
  marks = true,
}: Partial<ShapeGridProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, palette, box, isLandscape, isPortrait } = useClapy();
  const duo = palette.kind === "duo";
  const nx = cols > 0 ? Math.round(cols) : isLandscape ? 8 : isPortrait ? 4 : 6;
  const cell = box.width / nx;
  const ny = Math.max(1, Math.floor(box.height / cell));
  const x0 = box.x;
  const y0 = box.y + (box.height - ny * cell) / 2;
  const P = Math.max(10, 60 / Math.max(0.05, speed));
  const side = cell * (1 - clamp(gap, 0, 0.6));
  const line = Math.max(2 * u, side * 0.085);
  const shapes = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const fx = nx > 1 ? i / (nx - 1) : 0;
      const fy = ny > 1 ? j / (ny - 1) : 0;
      let d: number;
      if (wave === "radial") d = Math.hypot(fx - 0.5, (fy - 0.5) * (ny / nx)) * 1.6;
      else if (wave === "rows") d = fy;
      else d = (fx * nx + fy * ny) / (nx + ny);
      // Two steps per cycle: square → circle (+45°), then circle → square (+45°).
      const tau = (frame / P - d * 0.9) * 2;
      const step = Math.floor(tau);
      const e = seg(tau - step, 0, 0.55, EASE.inOut);
      const even = ((step % 2) + 2) % 2 === 0;
      const round = even ? e : 1 - e;
      const angle = (step + e) * 45;
      const dip = 1 - 0.24 * Math.sin(Math.PI * e);
      const intro = progress(frame, d * 26, 16, EASE.back);
      const k = Math.max(0, dip * intro);
      const hollow = checker && (i + j) % 2 === 1;
      const color = duo ? palette.ink : accentAt(palette, i + j);
      const sz = hollow ? side - line : side;
      shapes.push(
        <rect
          key={`${i}-${j}`}
          x={-sz / 2}
          y={-sz / 2}
          width={sz}
          height={sz}
          rx={(sz / 2) * round}
          fill={hollow ? "none" : color}
          stroke={hollow ? color : undefined}
          strokeWidth={hollow ? line : undefined}
          transform={`translate(${x0 + (i + 0.5) * cell} ${y0 + (j + 0.5) * cell}) rotate(${angle}) scale(${k})`}
        />,
      );
    }
  }
  let crosses = "";
  if (marks) {
    const c = Math.max(4 * u, cell * 0.05);
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) {
        const x = x0 + i * cell;
        const y = y0 + j * cell;
        crosses += `M ${x - c} ${y} H ${x + c} M ${x} ${y - c} V ${y + c} `;
      }
    }
  }
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        {marks ? (
          <path d={crosses} stroke={palette.ink} strokeWidth={Math.max(1, 2 * u)} opacity={0.35 * progress(frame, 0, 20, EASE.out)} fill="none" />
        ) : null}
        {shapes}
      </svg>
    </AbsoluteFill>
  );
}

export const shapeGridEntry = defineEntry<ShapeGridProps>({
  id: "mg-shape-grid",
  category: "motion",
  title: "Grilla de formas",
  description:
    "Una grilla suiza de formas que pasan de cuadrado a círculo y vuelven, girando 45° en cada paso, en una ola que cruza la grilla. Loop perfecto.",
  component: ShapeGrid,
  defaultProps: { cols: 0, wave: "diagonal", speed: 1, gap: 0.24, checker: true, marks: true },
  propsDoc: {
    cols: "Columnas (0 = automático: 8 en horizontal, 6 en cuadrado, 4 en vertical).",
    wave: "Cómo cruza la ola: «diagonal», «radial» (desde el centro) o «rows» (por filas).",
    speed: "Velocidad: 1 = un ciclo cuadrado → círculo → cuadrado cada 2 s.",
    gap: "Espacio libre alrededor de cada forma, de 0 a 0,6 de la celda.",
    checker: "Alterna formas llenas y huecas, como un tablero.",
    marks: "Crucecitas en las intersecciones de la grilla.",
  },
  durationInFrames: 180,
  stillFrame: 75,
  palette: "crema-tinta",
  tags: ["grilla", "suizo", "formas", "geométrico", "loop", "patrón"],
  tips: [
    "Sirve de fondo para un dato o de transición entre partes: con speed 2 se vuelve más nervioso.",
    "Con wave «radial» y cols impar la ola nace justo en el centro.",
    "El ciclo dura 60 cuadros a speed 1: cortá el clip en múltiplos de 60 para que cierre perfecto.",
  ],
});
