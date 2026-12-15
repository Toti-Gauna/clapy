import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill, Easing } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, useClapy } from "../../system";
import {
  clamp,
  CLIP_NONE,
  demoTimeline,
  demoWindow,
  FILL,
  lerp,
  seg,
  TransitionDemo,
  TransitionSfx,
  type Direction,
  type PresentationProps,
} from "./_shared";
import { laneFrame, layerColors, makeSpeed, opposite, pathClip, polyPath, type Pt } from "./_shared-a";

/**
 * Chevrons: three to five arrow-shaped bands (like >>>) shoot across the frame one after another,
 * stretching with their speed, each one led by a thin stripe of the opposite color. The new scene
 * comes in behind the last, broadest band, so the reveal edge is an arrow too.
 */
export type ChevronsOptions = {
  /** Where the arrows travel to. */
  direction: Direction;
  /** Number of arrows, 3 to 5. */
  count: number;
  sound: boolean;
};

export const CHEVRONS_DEFAULTS: ChevronsOptions = { direction: "right", count: 4, sound: true };

/** Recommended timing: 26 frames. */
export const chevronsTiming = linearTiming({ durationInFrames: 26 });

// A hard in-out: the bands hang back for an instant and then shoot.
const shoot = Easing.bezier(0.7, 0, 0.22, 1);
const shootSpeed = makeSpeed(shoot);
/** Total delay between the first and the last band. */
const STAGGER = 0.24;

function ChevronsPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<ChevronsOptions>) {
  const { width: W, height: H, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const { S, C, at } = laneFrame(passedProps.direction, W, H);
  const n = Math.max(3, Math.min(5, Math.round(passedProps.count)));

  // How far the tip of every arrow runs ahead of its arms (along the travel).
  const depth = Math.min(0.42 * C, 0.55 * S);
  const pad = 0.08 * C;
  const armBack = depth * (1 + (2 * pad) / C);
  const delay = STAGGER / (n - 1);
  const dur = 1 - STAGGER - 0.04;
  // Thickness along the travel: light leaders and a broad last band that brings in the new scene.
  const thick = (k: number) => S * (k === n - 1 ? 0.24 : 0.07 + 0.025 * k);

  const bandAt = (k: number) => {
    const t = seg(p, k * delay, k * delay + dur);
    const b = thick(k) * (1 + 0.55 * shootSpeed(t));
    const tip = lerp(0, S + armBack + b + 2, shoot(t));
    return { tip, b };
  };
  // Arrow outline at distance `back` behind the tip, from one side of the frame to the other.
  const arrow = (tip: number, back: number): Pt[] => [
    [tip - back - armBack, -pad],
    [tip - back, C / 2],
    [tip - back - armBack, C + pad],
  ];

  // The last band is ink (it meets the new scene); the others alternate back from it.
  const colors = layerColors(palette, n).reverse();
  const bands: Array<{ d: string; color: string }> = [];
  if (entering && active) {
    for (let k = 0; k < n; k++) {
      const { tip, b } = bandAt(k);
      if (tip <= 0 || tip - b - armBack >= S) continue;
      const stripe = 0.2 * b;
      const body = colors[k];
      const front = arrow(tip, 0);
      const mid = arrow(tip, stripe);
      const midIn = arrow(tip, stripe - 1);
      const rear = arrow(tip, b);
      bands.push({ d: polyPath([...midIn, ...rear.reverse()].map(([s, c]) => at(s, c))), color: body });
      bands.push({ d: polyPath([...front, ...mid.reverse()].map(([s, c]) => at(s, c))), color: opposite(palette, body) });
    }
  }

  // The new scene: everything behind the rear edge of the last band.
  let clipPath: string | undefined;
  if (entering && active) {
    const { tip, b } = bandAt(n - 1);
    const back = tip - b;
    if (back - armBack >= S) clipPath = undefined;
    else if (back <= 0) clipPath = CLIP_NONE;
    else {
      const edge = arrow(tip, b);
      const region: Pt[] = [[-S, -pad], ...edge, [-S, C + pad]];
      clipPath = pathClip(polyPath(region.map(([s, c]) => at(s, c))));
    }
  }
  const zoom = entering ? 1 + 0.06 * (1 - EASE.out(seg(p, 0.3, 1))) : 1 + 0.04 * EASE.in(seg(p, 0, 0.9));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, opacity: entering && p <= 0 ? 0 : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {bands.length ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {bands.map((band, i) => (
            <path key={i} d={band.d} fill={band.color} />
          ))}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "swoosh", at: (dur / 2) * T - 8, volume: 0.5 },
          { name: "whoosh", at: (STAGGER + dur / 2) * T - 19, volume: 0.7 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The chevrons as a @remotion/transitions presentation. */
export function chevrons(options: Partial<ChevronsOptions> = {}): TransitionPresentation<ChevronsOptions> {
  return { component: ChevronsPresentation, props: { ...CHEVRONS_DEFAULTS, ...options } };
}

function ChevronsDemo(props: ChevronsOptions) {
  return <TransitionDemo presentation={chevrons(props)} timing={chevronsTiming} />;
}

const T = 26;
export const chevronsEntry = defineEntry<ChevronsOptions>({
  id: "tr-chevrons",
  category: "transitions",
  title: "Chevrones",
  description:
    "Tres a cinco flechas en forma de chevrón (>>>) cruzan disparadas una detrás de otra y se estiran con la velocidad. La última, la más ancha, trae la escena nueva pegada atrás. Directa y con mucha energía.",
  component: ChevronsDemo,
  defaultProps: CHEVRONS_DEFAULTS,
  propsDoc: {
    direction: "Hacia dónde apuntan y viajan las flechas: left, right, up o down.",
    count: "Cantidad de flechas, de 3 a 5.",
    sound: "Si suenan el swoosh de las primeras flechas y el whoosh de la última.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 12,
  timeline: demoTimeline(T, 0.15, 0.85),
  palette: "amarillo-negro",
  sounds: ["swoosh", "whoosh"],
  tags: ["chevrón", "flechas", "avance", "barrido", "velocidad", "deportes"],
  tips: [
    "Usá right para avanzar y left para volver: las flechas le dicen al espectador hacia dónde va el relato.",
    "Queda muy bien en videos de deportes, ofertas y listas: pasá de un ítem al siguiente con las flechas.",
    "Con 3 flechas se siente más limpio; con 5, más urgente.",
  ],
});
