import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, useClapy } from "../../system";
import {
  bump,
  clamp,
  CLIP_NONE,
  demoTimeline,
  demoWindow,
  FILL,
  farthestCorner,
  r1,
  seg,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";
import { clockPoint, coverScale, layerColors, opposite, pathClip, polyPath, polysPath, type Pt } from "./_shared-a";

/**
 * Pinwheel: blades with gently curled edges spin in from the center, growing outward and opening
 * like a fan until they cover the old scene; a pin pops in the middle; then the blades keep spinning
 * and close up on themselves, opening gaps behind them that show the new scene. Both scenes turn a
 * few degrees with the spin.
 */
export type PinwheelOptions = {
  /** Number of blades (3 to 16). */
  slices: number;
  sound: boolean;
};

export const PINWHEEL_DEFAULTS: PinwheelOptions = { slices: 8, sound: true };

/** Recommended timing: 30 frames. */
export const pinwheelTiming = linearTiming({ durationInFrames: 30 });

/** How much the blade edges curl by the time they reach the farthest corner, in degrees. */
const TWIST = 34;
/** Scene tilt that follows the spin, in degrees. */
const TILT = 4;

/** A blade between two clock angles, out to radius R; its edges curl as they move out. */
function blade(cx: number, cy: number, a: number, b: number, R: number, Rf: number): Pt[] {
  const curl = (r: number) => (TWIST * r) / Rf;
  const pts: Pt[] = [[cx, cy]];
  const steps = 10;
  for (let i = 1; i <= steps; i++) {
    const r = (R * i) / steps;
    pts.push(clockPoint(cx, cy, r, a + curl(r)));
  }
  const arc = Math.max(1, Math.ceil(Math.abs(b - a) / 4));
  for (let i = 1; i < arc; i++) pts.push(clockPoint(cx, cy, R, a + ((b - a) * i) / arc + curl(R)));
  for (let i = steps; i >= 1; i--) {
    const r = (R * i) / steps;
    pts.push(clockPoint(cx, cy, r, b + curl(r)));
  }
  return pts;
}

function PinwheelPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<PinwheelOptions>) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const N = Math.max(3, Math.min(16, Math.round(passedProps.slices)));
  const cx = W / 2;
  const cy = H / 2;
  const Rf = farthestCorner(cx, cy, W, H) * 1.06;
  const step = 360 / N;
  // The whole pinwheel keeps turning; the blades open, then close up on their own trailing edge.
  const spin = -60 + 150 * EASE.inOut(p);
  const cover = EASE.inOut(seg(p, 0.02, 0.48));
  const reach = Rf * EASE.out(seg(p, 0, 0.32));
  const open = EASE.inOut(seg(p, 0.52, 0.97));
  const overlap = 0.6;

  const colors = layerColors(palette, N, 0);
  const blades: Array<{ d: string; color: string; w: number }> = [];
  let clipPath: string | undefined;
  if (entering && active) {
    for (let k = 0; k < N; k++) {
      const base = k * step + spin;
      let a: number;
      let b: number;
      let R: number;
      if (p < 0.5) {
        a = base;
        b = base + step * cover + (cover >= 1 ? overlap : 0);
        R = reach;
      } else {
        // The overlap shrinks with the blade, so the last sliver closes to nothing.
        a = base + step * open;
        b = base + step + overlap * (1 - open);
        R = Rf;
      }
      if (b - a < 0.05 || R < 1) continue;
      // Outline weight: full on a blade, thinning to nothing on a sliver under 2°.
      blades.push({ d: polyPath(blade(cx, cy, a, b, R, Rf)), color: colors[k], w: Math.min(1, (b - a) / 2) });
    }
    if (p < 0.5 || open <= 0) clipPath = CLIP_NONE;
    else if (open >= 1) clipPath = undefined;
    else {
      const gaps = Array.from({ length: N }, (_, k) => blade(cx, cy, k * step + spin, k * step + spin + step * open, Rf, Rf));
      clipPath = pathClip(polysPath(gaps));
    }
  }

  // Both scenes turn with the spin (scaled just enough to keep the corners covered).
  const tilt = entering ? -TILT * (1 - EASE.out(seg(p, 0.5, 1))) : TILT * EASE.in(seg(p, 0, 0.5));
  const sceneTransform = active ? `rotate(${r1(tilt * 100) / 100}deg) scale(${r1(coverScale(W, H, tilt) * 1000) / 1000})` : undefined;

  const sw = Math.max(1.5, 0.005 * vmin);
  const hub = 0.055 * vmin * EASE.back(seg(p, 0.03, 0.16)) * (1 + 0.3 * bump(p, 0.42, 0.6)) * (1 - EASE.in(seg(p, 0.8, 0.94)));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, opacity: entering && p <= 0 ? 0 : undefined }}>
        <AbsoluteFill style={{ transform: sceneTransform }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {blades.length || hub > 0.5 ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {blades.map((b, i) => (
            <path key={i} d={b.d} fill={b.color} stroke={opposite(palette, b.color)} strokeWidth={r1(sw * b.w * 100) / 100} strokeLinejoin="round" />
          ))}
          {hub > 0.5 ? (
            <>
              <circle cx={r1(cx)} cy={r1(cy)} r={r1(hub + sw)} fill={palette.paper} />
              <circle cx={r1(cx)} cy={r1(cy)} r={r1(hub)} fill={palette.ink} />
              {/* The pin in the middle: a centered dot, so the hub reads as the axle. */}
              <circle cx={r1(cx)} cy={r1(cy)} r={r1(hub * 0.26)} fill={palette.paper} />
            </>
          ) : null}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: 0.2 * T - 8, volume: 0.55 },
          { name: "pop", at: 0.5 * T, volume: 0.6 },
          { name: "whoosh", at: 0.75 * T - 19, volume: 0.55 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The pinwheel as a @remotion/transitions presentation. */
export function pinwheel(options: Partial<PinwheelOptions> = {}): TransitionPresentation<PinwheelOptions> {
  return { component: PinwheelPresentation, props: { ...PINWHEEL_DEFAULTS, ...options } };
}

function PinwheelDemo(props: PinwheelOptions) {
  return <TransitionDemo presentation={pinwheel(props)} timing={pinwheelTiming} />;
}

const T = 30;
export const pinwheelEntry = defineEntry<PinwheelOptions>({
  id: "tr-pinwheel",
  category: "transitions",
  title: "Molinete",
  description:
    "Aspas de colores con los bordes apenas curvados salen girando del centro y se abren como un abanico hasta tapar la escena; en el medio aparece el eje, y las aspas siguen girando y se cierran sobre sí mismas para mostrar la escena nueva. Alegre y con mucho movimiento.",
  component: PinwheelDemo,
  defaultProps: PINWHEEL_DEFAULTS,
  propsDoc: {
    slices: "Cantidad de aspas, de 3 a 16 (con un número par, en las paletas de dos colores alternan prolijo).",
    sound: "Si suenan el swoosh de la apertura, el pop del eje y el whoosh del cierre.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 12,
  timeline: demoTimeline(T, 0.1, 0.9),
  palette: "cinetica",
  sounds: ["swoosh", "pop", "whoosh"],
  tags: ["molinete", "aspas", "giro", "abanico", "colores", "infantil"],
  tips: [
    "Con una paleta multicolor (cinetica, neon) cada aspa sale de un color distinto: ideal para contenido infantil, fiestas y sorteos.",
    "Pocas aspas (4 a 6) se leen más gráficas; 12 o más se sienten como un remolino.",
  ],
});
