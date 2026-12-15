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
  farthestCorner,
  polygonCss,
  r1,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Point,
  type PresentationProps,
} from "./_shared";

/**
 * Shape wipe: three nested shapes pop in at a point (two solid colors and, inside them, the new
 * scene) and then the camera dives into them until the innermost one covers the frame.
 */
export type ShapeWipeShape = "circle" | "triangle" | "star" | "chevron" | "square";

export type ShapeWipeOptions = {
  shape: ShapeWipeShape;
  /** Where the shapes appear (0–1 of the frame). */
  seed: Point;
  /** Turn of the shapes during the transition, in degrees (0 = no turn). */
  spin: number;
  sound: boolean;
};

export const SHAPE_WIPE_DEFAULTS: ShapeWipeOptions = { shape: "triangle", seed: { x: 0.5, y: 0.5 }, spin: 120, sound: true };

/** Recommended timing: 30 frames. */
export const shapeWipeTiming = linearTiming({ durationInFrames: 30 });

/** Size of each nested shape relative to the one around it. */
const RHO = 0.62;
/** Delay between the pops of the three shapes. */
const POP_LAG = 0.07;

/** Outline of each shape around its anchor, about 1 unit in radius (null = circle). */
function unitShape(shape: ShapeWipeShape): Array<[number, number]> | null {
  switch (shape) {
    case "circle":
      return null;
    case "square":
      return [
        [-0.72, -0.72],
        [0.72, -0.72],
        [0.72, 0.72],
        [-0.72, 0.72],
      ];
    case "triangle":
      return [-90, 30, 150].map((d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]);
    case "star":
      return Array.from({ length: 10 }, (_, i) => {
        const a = ((-90 + i * 36) * Math.PI) / 180;
        const r = i % 2 === 0 ? 1 : 0.46;
        return [r * Math.cos(a), r * Math.sin(a)] as [number, number];
      });
    case "chevron":
    default:
      // Pointing right; the anchor sits in the middle of the band, so the shape grows from inside it.
      return [
        [-0.45, -0.85],
        [0.1, -0.85],
        [0.75, 0],
        [0.1, 0.85],
        [-0.45, 0.85],
        [0.2, 0],
      ].map(([x, y]) => [x - 0.475, y] as [number, number]);
  }
}

/** Distance from the anchor to the nearest point of the outline. */
function inradius(pts: Array<[number, number]> | null): number {
  if (!pts) return 1;
  let best = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    const dx = bx - ax;
    const dy = by - ay;
    const t = clamp(-(ax * dx + ay * dy) / Math.max(1e-9, dx * dx + dy * dy));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}

function shapeColors(p: Palette): [string, string] {
  return p.kind === "duo" ? [p.paper, p.ink] : [accentAt(p, 2), accentAt(p, 3)];
}

function ShapeWipePresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<ShapeWipeOptions>) {
  const { width: W, height: H, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const sx = passedProps.seed.x * W;
  const sy = passedProps.seed.y * H;
  const unit = unitShape(passedProps.shape);
  // Radius of the innermost shape when it fully covers the frame.
  const sEnd = (farthestCorner(sx, sy, W, H) / inradius(unit)) * 1.03;
  const sPop = 0.3 * Math.min(W, H);
  const base = [sPop, sPop * RHO, sPop * RHO * RHO];
  // The camera dive: a steady exponential zoom that eases in from the pop and still accelerates
  // when the innermost shape takes the frame.
  const zoom = Math.pow(sEnd / base[2], Math.pow(seg(p, 0.14, 1), 1.7));
  const angle = ((passedProps.spin * (1 - EASE.out(p))) * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  const layer = (k: number) => {
    const s = base[k] * EASE.back(seg(p, k * POP_LAG, k * POP_LAG + 0.16)) * zoom;
    if (s < 0.5) return null;
    if (!unit) return { circle: true as const, r: s };
    const pts = unit.map(([x, y]) => [sx + s * (x * cos - y * sin), sy + s * (x * sin + y * cos)] as [number, number]);
    return { circle: false as const, pts };
  };

  const [c1, c2] = shapeColors(palette);
  const svgShape = (k: number, fill: string) => {
    const l = layer(k);
    if (!l) return null;
    return l.circle ? (
      <circle cx={r1(sx)} cy={r1(sy)} r={r1(l.r)} fill={fill} />
    ) : (
      <polygon points={l.pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ")} fill={fill} />
    );
  };

  let clipPath: string | undefined;
  if (entering && active) {
    const l = layer(2);
    clipPath = !l ? CLIP_NONE : l.circle ? `circle(${r1(l.r)}px at ${r1(sx)}px ${r1(sy)}px)` : polygonCss(l.pts);
  }
  const push = 1 + 0.12 * EASE.in(seg(p, 0.1, 1));

  return (
    <AbsoluteFill>
      {entering && active ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {svgShape(0, c1)}
          {svgShape(1, c2)}
        </svg>
      ) : null}
      <AbsoluteFill style={{ clipPath, visibility: entering && p <= 0 ? "hidden" : undefined }}>
        <AbsoluteFill
          style={{
            transform: !entering && active ? `scale(${push})` : undefined,
            transformOrigin: `${r1(sx)}px ${r1(sy)}px`,
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "pop", at: 1, volume: 0.65 },
          { name: "whoosh", at: 0.92 * T - 19, volume: 0.6 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The shape wipe as a @remotion/transitions presentation. */
export function shapeWipe(options: Partial<ShapeWipeOptions> = {}): TransitionPresentation<ShapeWipeOptions> {
  return { component: ShapeWipePresentation, props: { ...SHAPE_WIPE_DEFAULTS, ...options } };
}

function ShapeWipeDemo(props: ShapeWipeOptions) {
  return <TransitionDemo presentation={shapeWipe(props)} timing={shapeWipeTiming} />;
}

const T = 30;
export const shapeWipeEntry = defineEntry<ShapeWipeOptions>({
  id: "tr-shape-wipe",
  category: "transitions",
  title: "Barrido con forma",
  description:
    "Tres formas anidadas aparecen de un golpe en un punto (dos de color y, adentro, la escena nueva) y la cámara se zambulle en ellas hasta que la de adentro cubre todo el cuadro. Círculo, triángulo, estrella, chevrón o cuadrado.",
  component: ShapeWipeDemo,
  defaultProps: SHAPE_WIPE_DEFAULTS,
  propsDoc: {
    shape: "Forma: circle, triangle, star, chevron o square.",
    seed: "Punto donde aparecen las formas, de 0 a 1 en x e y ({ x: 0.5, y: 0.5 } es el centro).",
    spin: "Cuántos grados giran las formas durante la transición (0 las deja quietas; negativo gira al revés).",
    sound: "Si suenan el pop de las formas y el whoosh de la zambullida.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 12,
  timeline: demoTimeline(T, 0.1, 0.9),
  palette: "naranja-tinta",
  sounds: ["pop", "whoosh"],
  tags: ["forma", "triángulo", "estrella", "chevrón", "círculo", "cuadrado", "zoom"],
  tips: [
    "Elegí la forma por el tono del video: chevron para avanzar o pasar de tema, triangle o square para algo más gráfico, circle para algo más amable.",
    "Ubicá el punto sobre algo importante de la escena que sale: la cámara parece meterse ahí.",
    "La estrella es divertida pero muy retro: usala con intención (humor, guiño noventoso).",
  ],
});
