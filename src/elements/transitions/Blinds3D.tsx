import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, luminance, useClapy } from "../../system";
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
  useSafeId,
  type PresentationProps,
} from "./_shared";
import { lightLevel, opposite, svgPoints, type Pt, type V3 } from "./_shared-a";

/**
 * 3D blinds: solid slats with real thickness turn in perspective, one after another. Each one starts
 * edge-on (a thin line of its edge color), turns face-on to cover the old scene, and keeps turning
 * until it is edge-on again, with the new scene behind it. All slats share one color (the ink in duo
 * palettes, an accent in multi ones) and are lit from the upper left, so the light on each face tells
 * its angle: they darken while they face down and catch the light while they face up.
 */
export type Blinds3DOptions = {
  /** Slat direction. auto: horizontal in landscape and square, vertical in portrait. */
  axis: "auto" | "horizontal" | "vertical";
  /** Number of slats (3 to 16). */
  count: number;
  sound: boolean;
};

export const BLINDS_3D_DEFAULTS: Blinds3DOptions = { axis: "auto", count: 7, sound: true };

/** Recommended timing: 32 frames. */
export const blinds3DTiming = linearTiming({ durationInFrames: 32 });

/** Angle of a slat (radians) at its own progress t: 90° edge-on → 0 face-on → −90° edge-on. */
function slatAngle(t: number): number {
  // It eases into face-on and out of it again, so the blind seems to hold closed for an instant.
  return t < 0.5 ? (Math.PI / 2) * (1 - EASE.inOut(t * 2)) : -(Math.PI / 2) * EASE.inOut(t * 2 - 1);
}

function Blinds3DPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<Blinds3DOptions>) {
  const { width: W, height: H, palette, isPortrait } = useClapy();
  const gid = useSafeId("blinds");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const horizontal = passedProps.axis === "auto" ? !isPortrait : passedProps.axis === "horizontal";
  const n = Math.max(3, Math.min(16, Math.round(passedProps.count)));
  // Slat space: `a` runs along the slats, `b` across them (the axis they stack on), z into the screen.
  const along = horizontal ? W : H;
  const across = horizontal ? H : W;
  const pitch = across / n;
  const thick = Math.max(2, 0.12 * pitch);
  const D = 1.25 * Math.max(W, H);
  const camA = along / 2;
  const camB = across / 2;
  const ext = 0.2 * along;
  // A travelling wave: a few slats turn at any moment, the new scene above it, the old one below.
  const delay = Math.min(0.07, 0.42 / (n - 1));
  const dur = 1 - delay * (n - 1) - 0.06;
  const tOf = (i: number) => seg(p, i * delay, i * delay + dur);

  const toScreen = (a: number, b: number, z: number): Pt => {
    const s = D / (D + z);
    const pa = camA + (a - camA) * s;
    const pb = camB + (b - camB) * s;
    return horizontal ? [pa, pb] : [pb, pa];
  };
  const light = (nb: number, nz: number) => lightLevel((horizontal ? [0, nb, nz] : [nb, 0, nz]) as V3);

  const dark = darkest(palette);
  const bright = brightest(palette);
  // One color for the whole blind: the shading, not the color, tells the slats apart.
  const base = palette.kind === "duo" ? palette.ink : accentAt(palette, 3);
  const rim = opposite(palette, base);
  // A slat that already is the brightest color cannot get lighter: then the faces sit a bit in the
  // shade when they face the camera, so turning toward the light still shows.
  const dim = luminance(base) >= luminance(bright) - 0.01 ? 0.16 : 0;
  const shapes: Array<{ key: string; order: number; node: ReactNode }> = [];
  const shadows: ReactNode[] = [];
  const grads: ReactNode[] = [];
  const open: Array<[number, number, number, number]> = [];
  let allOpen = true;
  let run: [number, number] | null = null;
  const flush = () => {
    if (!run) return;
    open.push(horizontal ? [0, run[0], W, run[1] - run[0]] : [run[0], 0, run[1] - run[0], H]);
    run = null;
  };

  for (let i = 0; i < n; i++) {
    const t = tOf(i);
    const b0 = Math.floor(i * pitch);
    const b1 = Math.ceil((i + 1) * pitch);
    // Bands whose slat has passed face-on already show the new scene behind it.
    if (t >= 0.5) run = run ? [run[0], b1] : [b0, b1];
    else {
      allOpen = false;
      flush();
    }
    if (!(entering && active) || t <= 0 || t >= 1) continue;

    const th = slatAngle(t);
    const bc = (i + 0.5) * pitch;
    const half = pitch / 2 + 0.5;
    // Edge-on, the slat is a line its edge color; the line swells in and out at both ends.
    const tk = thick * Math.min(1, t / 0.05, (1 - t) / 0.05);
    const u = [Math.cos(th), Math.sin(th)];
    const nn = [Math.sin(th), -Math.cos(th)];
    const corner = (k: number, c: number): [number, number] => [bc + k * half * u[0] + c * (tk / 2) * nn[0], k * half * u[1] + c * (tk / 2) * nn[1]];
    const faces = [
      { q1: corner(-1, 1), q2: corner(1, 1), nb: nn[0], nz: nn[1], face: true },
      { q1: corner(-1, -1), q2: corner(-1, 1), nb: -u[0], nz: -u[1], face: false },
      { q1: corner(1, -1), q2: corner(1, 1), nb: u[0], nz: u[1], face: false },
    ];
    const tilt = Math.abs(Math.sin(th));
    faces.forEach((f, fi) => {
      // Visible when its outward normal points back at the camera.
      const mb = (f.q1[0] + f.q2[0]) / 2 - camB;
      const mz = (f.q1[1] + f.q2[1]) / 2 + D;
      if (f.nb * mb + f.nz * mz >= 0) return;
      const pts = [toScreen(-ext, f.q1[0], f.q1[1]), toScreen(along + ext, f.q1[0], f.q1[1]), toScreen(along + ext, f.q2[0], f.q2[1]), toScreen(-ext, f.q2[0], f.q2[1])];
      const level = light(f.nb, f.nz);
      const shade =
        level < 1
          ? alpha(dark, dim + (1 - level) * 0.82 * (1 - dim))
          : dim > 0
            ? alpha(dark, Math.max(0, dim - (level - 1) * 0.9))
            : alpha(bright, Math.min(0.5, (level - 1) * 1.6));
      let sheen: ReactNode = null;
      if (f.face) {
        // Across the face (from its first long edge to the second): the edge that leans away sinks
        // into shadow, and a soft gloss slides from one edge to the other as the slat turns.
        const [x1, y1] = toScreen(camA, f.q1[0], f.q1[1]);
        const [x2, y2] = toScreen(camA, f.q2[0], f.q2[1]);
        const g = clamp(0.5 - 0.62 * Math.sin(th), 0.08, 0.92);
        const id = `${gid}-${i}`;
        grads.push(
          <linearGradient key={id} id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
            <stop offset={0} stopColor={dark} stopOpacity={th < 0 ? 0.55 * tilt : 0} />
            <stop offset={clamp(g - 0.22)} stopColor={bright} stopOpacity={0} />
            <stop offset={g} stopColor={bright} stopOpacity={0.3 * tilt} />
            <stop offset={clamp(g + 0.22)} stopColor={bright} stopOpacity={0} />
            <stop offset={1} stopColor={dark} stopOpacity={th > 0 ? 0.55 * tilt : 0} />
          </linearGradient>,
        );
        sheen = <polygon points={svgPoints(pts)} fill={`url(#${id})`} />;
        // Soft shadow on whatever is behind, down and to the right of the slat (light from the upper left).
        const off = 0.09 * pitch * (0.3 + tilt);
        const sh = pts.map(([x, y]): Pt => (horizontal ? [x, y + off] : [x + off, y]));
        shadows.push(<polygon key={`s${i}`} points={svgPoints(sh)} fill={dark} opacity={0.32} />);
      }
      shapes.push({
        key: `${i}-${fi}`,
        order: Math.abs(bc - camB),
        node: (
          <g key={`${i}-${fi}`}>
            <polygon points={svgPoints(pts)} fill={f.face ? base : rim} />
            <polygon points={svgPoints(pts)} fill={shade} />
            {sheen}
          </g>
        ),
      });
    });
  }
  flush();
  // Slats far from the middle are drawn first, so the nearer ones overlap them.
  shapes.sort((x, y) => y.order - x.order);

  const clipPath = entering && active ? (allOpen ? undefined : open.length ? `path("${rectsPath(open)}")` : CLIP_NONE) : undefined;
  const zoom = entering ? 1 + 0.04 * (1 - EASE.out(seg(p, 0.35, 1))) : 1 + 0.03 * EASE.in(seg(p, 0, 0.7));
  const mid = (n - 1) / 2;
  const closedAt = mid * delay + dur / 2;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, opacity: entering && p <= 0 ? 0 : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {shapes.length ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          <defs>{grads}</defs>
          {shadows}
          {shapes.map((s) => s.node)}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: (mid * delay + dur * 0.12) * T - 8, volume: 0.55 },
          { name: "click", at: closedAt * T, volume: 0.6 },
          { name: "whoosh", at: (mid * delay + dur * 0.85) * T - 19, volume: 0.55 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The 3D blinds as a @remotion/transitions presentation. */
export function blinds3D(options: Partial<Blinds3DOptions> = {}): TransitionPresentation<Blinds3DOptions> {
  return { component: Blinds3DPresentation, props: { ...BLINDS_3D_DEFAULTS, ...options } };
}

function Blinds3DDemo(props: Blinds3DOptions) {
  return <TransitionDemo presentation={blinds3D(props)} timing={blinds3DTiming} />;
}

const T = 32;
export const blinds3DEntry = defineEntry<Blinds3DOptions>({
  id: "tr-blinds-3d",
  category: "transitions",
  title: "Persiana 3D",
  description:
    "Láminas sólidas con grosor real giran en perspectiva, en ola: aparecen de canto, se ponen de frente para tapar la escena y siguen girando hasta mostrar la nueva detrás. Con luces y sombras, se sienten objetos de verdad.",
  component: Blinds3DDemo,
  defaultProps: BLINDS_3D_DEFAULTS,
  propsDoc: {
    axis: "Dirección de las láminas: auto (horizontales en apaisado y cuadrado, verticales en vertical), horizontal o vertical.",
    count: "Cantidad de láminas, de 3 a 16 (entre 5 y 9 se ve mejor el giro).",
    sound: "Si suenan el swoosh del cierre, el clic de las láminas cerradas y el whoosh de la apertura.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 19,
  timeline: demoTimeline(T, 0.12, 0.88),
  palette: "rosa-negro",
  sounds: ["swoosh", "click", "whoosh"],
  tags: ["persiana", "láminas", "3d", "giro", "perspectiva", "ola"],
  tips: [
    "Con pocas láminas (4 o 5) el giro en 3D se luce más; con muchas se lee como una textura que ondula.",
    "Queda muy bien entre dos tomas de un mismo lugar: se siente como abrir y cerrar una ventana.",
    "Las láminas son del color tinta de la paleta (en las de varios colores, un acento). Si tus escenas tienen mucho de ese color, invertí la paleta o probá otra.",
  ],
});
