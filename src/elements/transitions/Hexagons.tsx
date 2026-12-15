import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, useClapy, type Palette } from "../../system";
import {
  clamp,
  CLIP_NONE,
  demoTimeline,
  demoWindow,
  farthestCorner,
  FILL,
  r1,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Point,
  type PresentationProps,
} from "./_shared";
import { pathClip, polyPath, type Pt } from "./_shared-a";

/**
 * Hexagons: a honeycomb spreads from a point. In every cell a colored hexagon pops in first, a
 * smaller one of a second color pops inside it, and then the new scene pops in on top as a hexagon
 * that grows past its neighbors (the clip is the union of all of them, so there are no seams).
 * Each pop overshoots a little and untwists, and the cells start with a small random delay.
 */
export type HexagonsOptions = {
  /** Where the honeycomb starts (0 to 1 on each axis). */
  origin: Point;
  /** Size of each hexagon (center to corner), in u. */
  size: number;
  sound: boolean;
};

export const HEXAGONS_DEFAULTS: HexagonsOptions = { origin: { x: 0.2, y: 0.75 }, size: 70, sound: true };

/** Recommended timing: 32 frames. */
export const hexagonsTiming = linearTiming({ durationInFrames: 32 });

/** Time the wave takes to reach the farthest cell, random delay per cell, length of one pop. */
const SPREAD = 0.55;
const JITTER = 0.07;
const POP = 0.2;
/** The two colored hexagons (delay, size) and the scene hexagon on top. */
const COLOR_LAYERS = [
  { lag: 0, scale: 0.95 },
  { lag: 0.06, scale: 0.7 },
];
const SCENE = { lag: 0.15, scale: 1.04 };
/** Starting twist of a popping hexagon (degrees). */
const TWIST = -24;

function hexColors(p: Palette): [string, string] {
  return p.kind === "duo" ? [p.paper, p.ink] : [accentAt(p, 1), accentAt(p, 3)];
}

/** Pointy-top hexagon around (x, y) with circumradius r, turned by `deg`. */
function hexPts(x: number, y: number, r: number, deg: number): Pt[] {
  const pts: Pt[] = [];
  for (let k = 0; k < 6; k++) {
    const a = ((-90 + 60 * k + deg) * Math.PI) / 180;
    pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
  }
  return pts;
}

function HexagonsPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<HexagonsOptions>) {
  const { width: W, height: H, u, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const r = Math.max(10, passedProps.size * u);
  const ox = clamp(passedProps.origin.x, -0.5, 1.5) * W;
  const oy = clamp(passedProps.origin.y, -0.5, 1.5) * H;
  const colors = hexColors(palette);

  // Honeycomb aligned so one cell sits on the origin.
  const dx = Math.sqrt(3) * r;
  const dy = 1.5 * r;
  const reach = farthestCorner(ox, oy, W, H) + r;
  const colored: Pt[][][] = COLOR_LAYERS.map(() => []);
  const scene: Pt[][] = [];
  let done = true;
  if (entering && active) {
    const j0 = Math.floor(-oy / dy) - 1;
    const j1 = Math.ceil((H - oy) / dy) + 1;
    for (let j = j0; j <= j1; j++) {
      const odd = ((j % 2) + 2) % 2 === 1;
      const y = oy + j * dy;
      const i0 = Math.floor(-ox / dx) - 2;
      const i1 = Math.ceil((W - ox) / dx) + 2;
      for (let i = i0; i <= i1; i++) {
        const x = ox + i * dx + (odd ? dx / 2 : 0);
        if (x < -r || x > W + r || y < -r || y > H + r) continue;
        const t0 = SPREAD * (Math.hypot(x - ox, y - oy) / reach) + JITTER * rnd("hexagons", i, j);
        const tScene = seg(p, t0 + SCENE.lag, t0 + SCENE.lag + POP);
        if (tScene < 1) done = false;
        if (tScene > 0) scene.push(hexPts(x, y, r * SCENE.scale * EASE.back(tScene), TWIST * (1 - EASE.out(tScene))));
        if (tScene >= 1) continue;
        COLOR_LAYERS.forEach((layer, k) => {
          const t = seg(p, t0 + layer.lag, t0 + layer.lag + POP);
          if (t <= 0) return;
          colored[k].push(hexPts(x, y, r * layer.scale * EASE.back(t), TWIST * (1 - EASE.out(t))));
        });
      }
    }
  }

  let clip: string | undefined;
  if (entering && active && !done) clip = scene.length ? pathClip(scene.map(polyPath).join("")) : CLIP_NONE;

  const zoom = entering ? 1 + 0.04 * (1 - EASE.out(seg(p, 0.1, 1))) : 1 + 0.03 * EASE.in(seg(p, 0, 0.9));

  return (
    <AbsoluteFill>
      {entering && active ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {colored.map((hexes, k) => (hexes.length ? <path key={k} d={hexes.map(polyPath).join("")} fill={colors[k]} /> : null))}
        </svg>
      ) : null}
      <AbsoluteFill style={{ clipPath: clip, opacity: entering && p <= 0 ? 0 : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined, transformOrigin: `${r1(ox)}px ${r1(oy)}px` }}>
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "pop", at: 0.06 * T, volume: 0.5 },
          { name: "pop", at: 0.24 * T, volume: 0.4 },
          { name: "pop", at: 0.42 * T, volume: 0.32 },
          { name: "swoosh", at: 0.45 * T - 8, volume: 0.45 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The hexagon reveal as a @remotion/transitions presentation. */
export function hexagons(options: Partial<HexagonsOptions> = {}): TransitionPresentation<HexagonsOptions> {
  return { component: HexagonsPresentation, props: { ...HEXAGONS_DEFAULTS, ...options } };
}

function HexagonsDemo(props: HexagonsOptions) {
  return <TransitionDemo presentation={hexagons(props)} timing={hexagonsTiming} />;
}

const T = 32;
export const hexagonsEntry = defineEntry<HexagonsOptions>({
  id: "tr-hexagons",
  category: "transitions",
  title: "Hexágonos",
  description:
    "Un panal de hexágonos se expande desde un punto: en cada celda salta primero un hexágono de color, después uno más chico de otro color adentro, y al final la escena nueva aparece como un hexágono que crece hasta unirse con los vecinos. Cada salto rebota y se endereza.",
  component: HexagonsDemo,
  defaultProps: HEXAGONS_DEFAULTS,
  propsDoc: {
    origin: "Dónde arranca el panal, de 0 a 1 en cada eje ({ x: 0.5, y: 0.5 } es el centro).",
    size: "Tamaño de cada hexágono (del centro a una punta), en u. Entre 50 y 110 queda bien.",
    sound: "Si suenan los pops de los hexágonos y el swoosh del medio.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 13,
  timeline: demoTimeline(T, 0.1, 0.85),
  palette: "neon",
  sounds: ["pop", "swoosh"],
  tags: ["hexágonos", "panal", "geométrico", "tech", "celdas", "revelar"],
  tips: [
    "Con size grande (100 o más) se ve bold y gráfico; con 40 parece una textura tech.",
    "Poné el origin en el mismo lugar donde termina la acción de la escena que sale, así el panal nace de ahí.",
  ],
});
