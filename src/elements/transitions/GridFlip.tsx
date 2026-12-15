import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, pairAt, useClapy } from "../../system";
import {
  brightest,
  clamp,
  CLIP_NONE,
  darkest,
  demoTimeline,
  demoWindow,
  FILL,
  rectsPath,
  seg,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";
import { lightLevel, norm3, rotAxis, svgPoints, type Pt, type V3 } from "./_shared-a";

/**
 * Grid of cards: the frame becomes a grid of solid two-sided cards. A first diagonal wave from a
 * corner flips them up from edge-on until they cover the old scene; a second wave flips them over
 * (showing their other side, the other color of their palette pair) while they shrink away and
 * leave the new scene behind. Every card turns in its own perspective, tipping away from the corner.
 */
export type GridFlipCorner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export type GridFlipOptions = {
  /** Corner the waves start from. */
  corner: GridFlipCorner;
  /** Cards along the short side of the frame (2 to 12). */
  cells: number;
  sound: boolean;
};

export const GRID_FLIP_DEFAULTS: GridFlipOptions = { corner: "top-left", cells: 5, sound: true };

/** Recommended timing: 36 frames. */
export const gridFlipTiming = linearTiming({ durationInFrames: 36 });

/** How long each wave takes to cross the grid, and how long each card takes to flip. */
const SPREAD = 0.24;
const FLIP = 0.2;
/** Second wave: start (the first one looks settled a bit earlier: a short hold fully covered), spread and flip. */
const WAVE2 = 0.36;
const SPREAD2 = 0.32;
const FLIP2 = 0.26;

function GridFlipPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<GridFlipOptions>) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const n = Math.max(2, Math.min(12, Math.round(passedProps.cells)));
  const size = vmin / n;
  const cols = Math.max(2, Math.round(W / size));
  const rows = Math.max(2, Math.round(H / size));
  const right = passedProps.corner.endsWith("right");
  const bottom = passedProps.corner.startsWith("bottom");
  // The cards turn around the diagonal across the wave, so they tip away from the corner.
  const axis = norm3([bottom ? 1 : -1, right ? -1 : 1, 0]);
  const persp = 2.6 * size;
  const dark = darkest(palette);
  const bright = brightest(palette);

  const cards: Array<{ order: number; pts: Pt[]; color: string; shade: string; fade: number }> = [];
  const open: Array<[number, number, number, number]> = [];
  let allOpen = true;
  for (let j = 0; j < rows; j++) {
    const y0 = Math.round((j * H) / rows);
    const y1 = Math.round(((j + 1) * H) / rows);
    let runStart = -1;
    let runEnd = -1;
    for (let i = 0; i < cols; i++) {
      const x0 = Math.round((i * W) / cols);
      const x1 = Math.round(((i + 1) * W) / cols);
      const ii = right ? cols - 1 - i : i;
      const jj = bottom ? rows - 1 - j : j;
      const d = (ii + jj) / (cols + rows - 2);
      const t1 = seg(p, d * SPREAD, d * SPREAD + FLIP);
      const t2 = seg(p, WAVE2 + d * SPREAD2, WAVE2 + d * SPREAD2 + FLIP2);
      // Cells whose card has started the second flip show the new scene (runs merged per row).
      if (t2 > 0) {
        if (runStart < 0) runStart = x0;
        runEnd = x1;
      } else {
        allOpen = false;
        if (runStart >= 0) open.push([runStart, y0, runEnd - runStart, y1 - y0]);
        runStart = -1;
      }
      if (!(entering && active) || t1 <= 0 || t2 >= 1) continue;

      // First wave: from edge-on up to face-on. Second wave: half a turn more while it shrinks away.
      const angle = t2 > 0 ? Math.PI * EASE.inOut(t2) : -(Math.PI / 2) * (1 - EASE.out(t1));
      const scale = t2 > 0 ? 1 - EASE.inOut(t2) : 1;
      if (scale < 0.01) continue;
      // Tiny cards fade instead of lingering as specks.
      const fade = Math.min(1, scale / 0.25);
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      // +1 px so neighbouring cards never leave a hairline between them.
      const hw = ((x1 - x0 + 1) / 2) * scale;
      const hh = ((y1 - y0 + 1) / 2) * scale;
      const pts = (
        [
          [-hw, -hh, 0],
          [hw, -hh, 0],
          [hw, hh, 0],
          [-hw, hh, 0],
        ] as V3[]
      ).map((c) => {
        const r = rotAxis(c, axis, angle);
        const s = persp / Math.max(1, persp + r[2]);
        return [cx + r[0] * s, cy + r[1] * s] as Pt;
      });
      const normal = rotAxis([0, 0, -1], axis, angle);
      const front = normal[2] < 0;
      const pair = pairAt(palette, ii + jj);
      const level = lightLevel(front ? normal : [-normal[0], -normal[1], -normal[2]]);
      const shade = level < 1 ? alpha(dark, (1 - level) * 0.6) : alpha(bright, Math.min(0.4, (level - 1) * 1.1));
      cards.push({ order: t2 > 0 ? 2 + t2 : t1, pts, color: front ? pair.bg : pair.fg, shade, fade });
    }
    if (runStart >= 0) open.push([runStart, y0, runEnd - runStart, y1 - y0]);
  }
  // Cards in the middle of a flip stick out toward the camera: draw them last.
  cards.sort((a, b) => a.order - b.order);

  const clipPath = entering && active ? (allOpen ? undefined : open.length ? `path("${rectsPath(open)}")` : CLIP_NONE) : undefined;
  const zoom = entering ? 1 + 0.05 * (1 - EASE.out(seg(p, WAVE2, 1))) : 1 + 0.03 * EASE.in(seg(p, 0, 0.5));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, opacity: entering && p <= 0 ? 0 : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {cards.length ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {cards.map((c, k) => (
            <g key={k} opacity={c.fade < 1 ? c.fade : undefined}>
              <polygon points={svgPoints(c.pts)} fill={c.color} />
              <polygon points={svgPoints(c.pts)} fill={c.shade} />
            </g>
          ))}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "type", at: 1, volume: 0.45 },
          { name: "swoosh", at: (SPREAD / 2 + FLIP / 3) * T - 8, volume: 0.45 },
          { name: "whoosh", at: (WAVE2 + SPREAD2 / 2 + FLIP2 / 2) * T - 19, volume: 0.6 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The grid of flipping cards as a @remotion/transitions presentation. */
export function gridFlip(options: Partial<GridFlipOptions> = {}): TransitionPresentation<GridFlipOptions> {
  return { component: GridFlipPresentation, props: { ...GRID_FLIP_DEFAULTS, ...options } };
}

function GridFlipDemo(props: GridFlipOptions) {
  return <TransitionDemo presentation={gridFlip(props)} timing={gridFlipTiming} />;
}

const T = 36;
export const gridFlipEntry = defineEntry<GridFlipOptions>({
  id: "tr-grid-flip",
  category: "transitions",
  title: "Grilla de cartas",
  description:
    "La pantalla se llena de cartas sólidas que se dan vuelta en 3D, en una ola diagonal que sale de una esquina: la primera ola tapa la escena y la segunda las da vuelta, mostrando su otro color, mientras se achican y dejan la escena nueva.",
  component: GridFlipDemo,
  defaultProps: GRID_FLIP_DEFAULTS,
  propsDoc: {
    corner: "Esquina de donde salen las olas: top-left, top-right, bottom-left o bottom-right.",
    cells: "Cantidad de cartas a lo largo del lado corto de la pantalla, de 2 a 12 (el otro lado se calcula solo).",
    sound: "Si suenan los clics de las cartas, el swoosh de la primera ola y el whoosh de la segunda.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 22,
  timeline: demoTimeline(T, 0.1, 0.9),
  palette: "menta-tinta",
  sounds: ["type", "swoosh", "whoosh"],
  tags: ["cartas", "grilla", "3d", "ola", "diagonal", "damero"],
  tips: [
    "Hacé salir la ola de la esquina donde termina la acción de la escena vieja: el movimiento sigue la mirada.",
    "Con pocas cartas (3 o 4) el giro en 3D se luce más; con 8 o más se vuelve una textura fina.",
  ],
});
