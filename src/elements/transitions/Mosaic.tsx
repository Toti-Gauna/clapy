import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, useClapy, type Palette } from "../../system";
import {
  clamp,
  CLIP_NONE,
  demoTimeline,
  demoWindow,
  FILL,
  rectsPath,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Point,
  type PresentationProps,
} from "./_shared";

/**
 * Mosaic: the frame becomes a grid of square tiles. In a wave from the seed (with some noise), each
 * tile spins in as a solid square of a two-color checkerboard, the cell switches to the new scene
 * behind it, and the tile flips away like a card.
 */
export type MosaicOptions = {
  /** Tile size, in u. */
  cell: number;
  /** Where the wave starts (0–1 of the frame). */
  seed: Point;
  /** How random the order is: 0 = clean wave from the seed, 1 = pure noise. */
  scatter: number;
  sound: boolean;
};

export const MOSAIC_DEFAULTS: MosaicOptions = { cell: 120, seed: { x: 0.12, y: 0.2 }, scatter: 0.35, sound: true };

/** Recommended timing: 30 frames. */
export const mosaicTiming = linearTiming({ durationInFrames: 30 });

/** Share of the transition that each tile takes (in, hold, out). */
const DUR = 0.4;

function tileColors(p: Palette): [string, string] {
  return p.kind === "duo" ? [p.ink, p.paper] : [accentAt(p, 2), accentAt(p, 3)];
}

function MosaicPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<MosaicOptions>) {
  const { width: W, height: H, u, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const size = Math.max(16, passedProps.cell * u);
  const cols = Math.max(2, Math.round(W / size));
  const rows = Math.max(2, Math.round(H / size));
  const sx = passedProps.seed.x * W;
  const sy = passedProps.seed.y * H;
  const scatter = clamp(passedProps.scatter);
  const colors = tileColors(palette);
  const spread = 1 - DUR - 0.04;

  // Order of every tile: distance from the seed, mixed with seeded noise, normalized to 0–1.
  const raw: number[] = [];
  let maxD = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const cx = ((i + 0.5) * W) / cols;
      const cy = ((j + 0.5) * H) / rows;
      maxD = Math.max(maxD, Math.hypot(cx - sx, cy - sy));
      raw.push(Math.hypot(cx - sx, cy - sy));
    }
  }
  let lo = Infinity;
  let hi = -Infinity;
  const order = raw.map((d, k) => {
    const v = (1 - scatter) * (d / Math.max(1, maxD)) + scatter * rnd("mosaic", k);
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
    return v;
  });

  const tiles: Array<{ x: number; y: number; w: number; h: number; transform: string; color: string }> = [];
  const open: Array<[number, number, number, number]> = [];
  let allOpen = true;
  for (let j = 0; j < rows; j++) {
    const y0 = Math.round((j * H) / rows);
    const y1 = Math.round(((j + 1) * H) / rows);
    let run: [number, number] | null = null;
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const x0 = Math.round((i * W) / cols);
      const x1 = Math.round(((i + 1) * W) / cols);
      const d = (order[k] - lo) / Math.max(1e-6, hi - lo);
      const t = seg(p, d * spread, d * spread + DUR);
      // Cells whose tile is past the middle already show the new scene (runs merged per row).
      if (t >= 0.5) run = run ? [run[0], x1] : [x0, x1];
      else {
        allOpen = false;
        if (run) open.push([run[0], y0, run[1] - run[0], y1 - y0]);
        run = null;
      }
      if (t <= 0 || t >= 1) continue;
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const turn = (i + j) % 2 === 0 ? 1 : -1;
      let transform: string;
      if (t < 0.5) {
        // Spin in: a quarter turn while it grows to the full cell.
        const g = EASE.out(seg(t, 0, 0.5));
        transform = `translate(${cx} ${cy}) rotate(${(1 - g) * 90 * turn}) scale(${Math.max(0.001, g)})`;
      } else {
        // Flip away like a card: one axis closes, alternating rows and columns.
        const s = 1 - EASE.in(seg(t, 0.5, 1));
        const flipX = (i + 2 * j) % 2 === 0;
        transform = `translate(${cx} ${cy}) scale(${flipX ? Math.max(0.001, s) : 1} ${flipX ? 1 : Math.max(0.001, s)})`;
      }
      // +1 px so neighbouring tiles never leave a hairline between them.
      const w = x1 - x0 + 1;
      const h = y1 - y0 + 1;
      tiles.push({ x: -w / 2, y: -h / 2, w, h, transform, color: colors[(i + j) % 2] });
    }
    if (run) open.push([run[0], y0, run[1] - run[0], y1 - y0]);
  }

  const zoom = entering ? 1 + 0.05 * (1 - EASE.out(seg(p, 0.3, 1))) : 1 + 0.05 * EASE.in(seg(p, 0, 0.7));
  const clipPath = entering && active ? (allOpen ? undefined : open.length ? `path("${rectsPath(open)}")` : CLIP_NONE) : undefined;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, visibility: entering && p <= 0 ? "hidden" : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {entering && active ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {tiles.map((t, k) => (
            <rect key={k} x={t.x} y={t.y} width={t.w} height={t.h} transform={t.transform} fill={t.color} />
          ))}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "type", at: 1, volume: 0.55 },
          { name: "pop", at: 0.45 * T, volume: 0.55 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The mosaic as a @remotion/transitions presentation. */
export function mosaic(options: Partial<MosaicOptions> = {}): TransitionPresentation<MosaicOptions> {
  return { component: MosaicPresentation, props: { ...MOSAIC_DEFAULTS, ...options } };
}

function MosaicDemo(props: MosaicOptions) {
  return <TransitionDemo presentation={mosaic(props)} timing={mosaicTiming} />;
}

const T = 30;
export const mosaicEntry = defineEntry<MosaicOptions>({
  id: "tr-mosaic",
  category: "transitions",
  title: "Mosaico",
  description:
    "La pantalla se vuelve una grilla de baldosas: en una ola que sale de un punto, cada una entra girando como un cuadrado sólido en damero de dos colores y se da vuelta como una carta para mostrar la escena nueva.",
  component: MosaicDemo,
  defaultProps: MOSAIC_DEFAULTS,
  propsDoc: {
    cell: "Tamaño de cada baldosa, en u (entre 60 y 200 queda bien; más chico, más textura).",
    seed: "Punto donde arranca la ola, de 0 a 1 en x e y ({ x: 0.5, y: 0.5 } es el centro).",
    scatter: "Cuánto desorden hay en el orden de las baldosas: 0 es una ola limpia desde el punto, 1 es puro ruido.",
    sound: "Si suenan los clics de las baldosas y el pop del medio.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 14,
  timeline: demoTimeline(T, 0.15, 0.8),
  palette: "blanco-negro",
  sounds: ["type", "pop"],
  tags: ["mosaico", "baldosas", "grilla", "damero", "píxeles", "binario"],
  tips: [
    "Poné el punto de inicio donde está la acción de la escena que sale: la ola parece nacer de ahí.",
    "Con scatter en 0 se lee como una onda prolija; entre 0.6 y 1 se siente más digital y nervioso.",
    "Las baldosas grandes (160 u o más) quedan mejor en pantallas chicas y en vertical.",
  ],
});
