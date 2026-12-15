import { noise2D } from "@remotion/noise";
import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, useClapy, type Palette } from "../../system";
import {
  brightest,
  clamp,
  demoTimeline,
  demoWindow,
  lerp,
  r1,
  rgb01,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  type PresentationProps,
} from "./_shared";
import { r3, smooth } from "./_shared-b";

/**
 * Light leak: soft blooms of light creep in from one edge of the frame, growing and drifting like
 * a film leak, and brighten the old scene (screen blend) until the whole frame burns out into
 * light. The scenes switch under that full burn, and the light recedes towards its edge, fading
 * and shrinking, to reveal the new scene. Dúo palettes tint the light with their light color (the
 * ink or the paper); multi palettes use their warmest accents with a hot core of the light color.
 * Only light is drawn: no copies of the scenes.
 */
export type LightLeakOptions = {
  /** Edge the light comes in from. */
  edge: "left" | "right" | "top" | "bottom";
  /** Changes the layout and drift of the blooms (use different seeds for leaks close together). */
  seed: number;
  sound: boolean;
};

export const LIGHT_LEAK_DEFAULTS: LightLeakOptions = { edge: "left", seed: 1, sound: true };

/** Recommended timing: 36 frames. */
export const lightLeakTiming = linearTiming({ durationInFrames: 36 });

/** The light builds up to a full burn here... */
const BURN = 0.46;
/** ...holds it while the scenes switch (at 0.5)... */
const SWITCH = 0.5;
/** ...and starts to recede here. */
const CLEAR = 0.54;
const BLOOMS = 7;

/** Light colors: the light palette color in dúo palettes; the two warmest accents and the light color in multi ones. */
function leakColors(p: Palette): string[] {
  const light = brightest(p);
  if (p.kind !== "multi" || p.accents.length === 0) return [light];
  const warmth = (c: string) => {
    const [r, g, b] = rgb01(c);
    return r - b + 0.3 * (r - g);
  };
  const warm = [...p.accents].sort((a, b) => warmth(b) - warmth(a)).slice(0, 2);
  return [...warm, light];
}

/** A soft round bloom: dense in the middle, fading out smoothly. */
function bloom(cx: number, cy: number, rx: number, ry: number, color: string, a: number): string {
  const stops: Array<[number, number]> = [
    [0, 1],
    [0.2, 0.8],
    [0.4, 0.48],
    [0.6, 0.22],
    [0.8, 0.07],
    [1, 0],
  ];
  return `radial-gradient(${r1(Math.max(1, rx))}px ${r1(Math.max(1, ry))}px at ${r1(cx)}px ${r1(cy)}px, ${stops
    .map(([at, k]) => `${alpha(color, r3(clamp(k * a)))} ${Math.round(at * 100)}%`)
    .join(", ")})`;
}

function LightLeakPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<LightLeakOptions>) {
  const { width: W, height: H, fps, palette } = useClapy();
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const edge = passedProps.edge;
  const seed = Math.round(Number(passedProps.seed) || 0);
  // Amount of light: builds up (slow, then flooding), holds the burn, recedes (fast, then lingering).
  const k = !active ? 0 : entering ? Math.pow(1 - seg(p, CLEAR, 1), 1.6) : seg(p, 0, BURN, (t) => Math.pow(t, 1.2));
  // Each scene only shows on its side of the switch (hidden with opacity: in Chrome, a filter's
  // flood inside a visibility-hidden subtree still paints).
  const shown = entering ? p >= 1 || (active && p >= SWITCH) : p < SWITCH;
  const colors = leakColors(palette);
  const burn = brightest(palette);

  // Frame axes: `A` runs along the edge, `D` goes into the frame from it.
  const sideways = edge === "left" || edge === "right";
  const A = sideways ? H : W;
  const D = sideways ? W : H;
  const toCss = (s: number, d: number) => {
    if (edge === "left") return { x: d, y: s };
    if (edge === "right") return { x: W - d, y: s };
    if (edge === "top") return { x: s, y: d };
    return { x: s, y: H - d };
  };
  const toward = edge === "left" ? "to right" : edge === "right" ? "to left" : edge === "top" ? "to bottom" : "to top";

  const layers: string[] = [];
  let cover: string | undefined;
  if (shown && active && k > 0.001) {
    const time = (p * T) / fps;
    // Blooms, each with its own place, delay, size and wobble; they keep sliding along the edge
    // through the whole transition, so the light never just rewinds.
    for (let i = 0; i < BLOOMS; i++) {
      const r = (key: string) => rnd("light-leak", seed, i, key);
      const delay = 0.25 * r("delay");
      const kin = smooth(k, delay, Math.min(1, delay + 0.5));
      if (kin <= 0) continue;
      const wobS = noise2D(`leak-s-${seed}-${i}`, time * 0.6, 0);
      const wobD = noise2D(`leak-d-${seed}-${i}`, time * 0.6, 5);
      const flicker = 1 + 0.12 * noise2D(`leak-f-${seed}-${i}`, time * 5, 9);
      const s = A * (0.05 + 0.9 * r("s")) + A * 0.16 * (r("drift") - 0.5) * (2 * p - 1) + 0.05 * A * wobS;
      const d = lerp(-0.18 * D, D * (0.04 + 0.5 * r("d")), Math.pow(kin, 0.8)) + 0.05 * D * wobD;
      const size = 0.35 + 1.3 * kin;
      const rs = A * (0.2 + 0.3 * r("rs")) * size;
      const rd = D * (0.14 + 0.22 * r("rd")) * size;
      const { x, y } = toCss(s, d);
      const color = colors[(i + seed) % colors.length];
      layers.push(bloom(x, y, sideways ? rd : rs, sideways ? rs : rd, color, (0.55 + 0.45 * r("a")) * kin * flicker));
    }
    // A hot core near the edge, and a general lift of the light.
    const core = toCss(A * (0.5 + 0.2 * noise2D(`leak-core-${seed}`, time * 0.5, 1)), lerp(-0.2 * D, 0.12 * D, k));
    layers.push(bloom(core.x, core.y, (sideways ? 0.35 * D : 0.5 * A) * (0.4 + k), (sideways ? 0.5 * A : 0.35 * D) * (0.4 + k), burn, 0.8 * k));
    layers.push(`linear-gradient(${toward}, ${alpha(colors[0], r3(0.4 * k))} 0%, ${alpha(colors[0], r3(0.12 * k))} 55%, ${alpha(colors[0], 0)} 100%)`);
    // The burn: an opaque wash of light that floods in from the edge and covers the frame at the peak.
    const front = lerp(-0.15 * D, 1.7 * D, Math.pow(k, 1.25));
    const soft = 0.7 * D;
    const peak = Math.pow(k, 1.6);
    cover = `linear-gradient(${toward}, ${[
      [front - soft, 1],
      [front - 0.6 * soft, 0.78],
      [front - 0.3 * soft, 0.42],
      [front, 0],
    ]
      .map(([at, a]) => `${alpha(burn, r3(a * peak))} ${r1(at)}px`)
      .join(", ")})`;
    // A band of warm light rides on the front of the burn, like the orange rim of a film burn
    // (added as light, so it never muddies the scene).
    const rim = r3(0.6 * Math.pow(k, 0.7) * (1 - Math.pow(k, 6)));
    if (rim > 0.005) {
      layers.unshift(
        `linear-gradient(${toward}, ${alpha(colors[0], 0)} ${r1(front - 0.95 * soft)}px, ${alpha(colors[0], rim)} ${r1(front - 0.45 * soft)}px, ${alpha(colors[0], 0)} ${r1(front + 0.15 * soft)}px)`,
      );
    }
  }

  return (
    <AbsoluteFill style={{ opacity: shown ? undefined : 0, isolation: active ? "isolate" : undefined }}>
      {children}
      {cover ? <AbsoluteFill style={{ backgroundImage: k >= 1 ? undefined : cover, backgroundColor: k >= 1 ? burn : undefined }} /> : null}
      {layers.length > 0 ? (
        <AbsoluteFill style={{ backgroundImage: layers.join(", "), backgroundBlendMode: "screen", mixBlendMode: "screen" }} />
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "whoosh-reverse", at: BURN * T - 11, volume: 0.6 },
          { name: "sparkle", at: 0.38 * T, volume: 0.35 },
          { name: "swoosh", at: (CLEAR + 0.06) * T - 8, volume: 0.35 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The light leak as a @remotion/transitions presentation. */
export function lightLeak(options: Partial<LightLeakOptions> = {}): TransitionPresentation<LightLeakOptions> {
  return { component: LightLeakPresentation, props: { ...LIGHT_LEAK_DEFAULTS, ...options } };
}

function LightLeakDemo(props: LightLeakOptions) {
  return <TransitionDemo presentation={lightLeak(props)} timing={lightLeakTiming} />;
}

const T = 36;
export const lightLeakEntry = defineEntry<LightLeakOptions>({
  id: "tr-light-leak",
  category: "transitions",
  title: "Filtración de luz",
  description:
    "Manchas de luz suaves entran por un borde, crecen y se mueven como una filtración en la película, y encandilan la escena hasta quemar todo el cuadro. El cambio de escena pasa debajo de ese fogonazo, y la luz se retira hacia su borde para dejar ver la escena nueva.",
  component: LightLeakDemo,
  defaultProps: LIGHT_LEAK_DEFAULTS,
  propsDoc: {
    edge: "Borde por donde entra la luz: left, right, top o bottom.",
    seed: "Cambia la forma y el recorrido de las manchas. Usá semillas distintas si hay varias filtraciones cerca.",
    sound: "Si suenan la subida de la luz, un brillo en el pico y el barrido al retirarse.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 10,
  timeline: demoTimeline(T, 0.2, 0.8),
  palette: "aura",
  sounds: ["whoosh-reverse", "sparkle", "swoosh"],
  tags: ["luz", "filtración", "película", "fogonazo", "cálido", "analógico"],
  tips: [
    "Queda muy bien entre escenas tranquilas o emotivas: es un corte suave, cálido y de cine.",
    "Con paletas multi la luz toma los acentos más cálidos; con dúo se tiñe del color claro de la paleta.",
    "Cambiá edge entre una transición y la siguiente para que la luz no entre siempre por el mismo lado.",
  ],
});
