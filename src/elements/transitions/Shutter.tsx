import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, pairAt, useClapy } from "../../system";
import {
  clamp,
  CLIP_NONE,
  demoTimeline,
  demoWindow,
  FILL,
  rectsPath,
  seg,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";

/**
 * Venetian blinds: slats of alternating colors turn closed over the old scene, one after another,
 * and turn open again onto the new one. Horizontal slats in landscape, vertical ones in portrait.
 */
export type ShutterOptions = {
  /** Number of slats. */
  slats: number;
  /** Slat direction. auto: horizontal in landscape and square, vertical in portrait. */
  axis: "auto" | "horizontal" | "vertical";
  sound: boolean;
};

export const SHUTTER_DEFAULTS: ShutterOptions = { slats: 8, axis: "auto", sound: true };

/** Recommended timing: 24 frames. */
export const shutterTiming = linearTiming({ durationInFrames: 24 });

const CLOSED_AT = 0.5;

function ShutterPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<ShutterOptions>) {
  const { width: W, height: H, palette, isPortrait } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const n = Math.max(2, Math.round(passedProps.slats));
  const horizontal = passedProps.axis === "auto" ? !isPortrait : passedProps.axis === "horizontal";
  const along = horizontal ? W : H;
  const across = horizontal ? H : W;
  const size = across / n;
  const stagger = Math.min(0.04, 0.35 / (n - 1));
  const span = 1 - stagger * (n - 1);

  const open: Array<[number, number, number, number]> = [];
  const slats: Array<{ rect: [number, number, number, number]; color: string }> = [];
  let allOpen = true;
  for (let i = 0; i < n; i++) {
    const t = seg(p, i * stagger, i * stagger + span);
    const cover = t < CLOSED_AT ? EASE.inOut(seg(t, 0, 0.46)) : 1 - EASE.inOut(seg(t, 0.54, 1));
    const a0 = Math.floor(i * size);
    const a1 = Math.ceil((i + 1) * size);
    if (t >= CLOSED_AT) open.push(horizontal ? [0, a0, W, a1 - a0] : [a0, 0, a1 - a0, H]);
    else allOpen = false;
    if (cover > 0.001) {
      const mid = (a0 + a1) / 2;
      const half = ((a1 - a0) / 2) * cover + (cover >= 0.999 ? 0.5 : 0);
      const r: [number, number, number, number] = horizontal ? [0, mid - half, along, 2 * half] : [mid - half, 0, 2 * half, along];
      slats.push({ rect: r, color: pairAt(palette, i).bg });
    }
  }

  // Both scenes only ever scale up, so the frame edges never show.
  const zoom = entering ? 1 + 0.04 * (1 - EASE.out(seg(p, 0.4, 1))) : 1 + 0.04 * EASE.inOut(seg(p, 0, 0.6));
  const clipPath = entering && active ? (allOpen ? undefined : open.length ? `path("${rectsPath(open)}")` : CLIP_NONE) : undefined;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath, visibility: entering && p <= 0 ? "hidden" : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {entering && active ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {slats.map((s, i) => (
            <rect key={i} x={s.rect[0]} y={s.rect[1]} width={s.rect[2]} height={s.rect[3]} fill={s.color} />
          ))}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "shutter", at: 0.12 * T, volume: 0.8 },
          { name: "shutter", at: 0.6 * T, volume: 0.7 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** Venetian blinds as a @remotion/transitions presentation. */
export function shutter(options: Partial<ShutterOptions> = {}): TransitionPresentation<ShutterOptions> {
  return { component: ShutterPresentation, props: { ...SHUTTER_DEFAULTS, ...options } };
}

function ShutterDemo(props: ShutterOptions) {
  return <TransitionDemo presentation={shutter(props)} timing={shutterTiming} />;
}

const T = 24;
export const shutterEntry = defineEntry<ShutterOptions>({
  id: "tr-shutter",
  category: "transitions",
  title: "Persiana",
  description:
    "Como una persiana americana: las láminas giran y se cierran sobre la escena una tras otra, y al abrirse ya está la escena nueva. Seco y con ritmo, con sonido de obturador.",
  component: ShutterDemo,
  defaultProps: SHUTTER_DEFAULTS,
  propsDoc: {
    slats: "Cantidad de láminas (6 a 12).",
    axis: "Dirección de las láminas: auto (horizontales en apaisado y cuadrado, verticales en vertical), horizontal o vertical.",
    sound: "Si suena el obturador al cerrar y al abrir.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 11,
  timeline: demoTimeline(T, 0.15, 0.85),
  palette: "azul-blanco",
  sounds: ["shutter"],
  tags: ["persiana", "láminas", "obturador", "cortina"],
  tips: [
    "Va muy bien con cortes al ritmo de la música: el cierre cae en un golpe y la apertura en el siguiente.",
    "Con pocas láminas (5 o 6) se siente más pesado y teatral; con 12 o más, más nervioso.",
  ],
});
