import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { useClapy, type Palette } from "../../system";
import {
  clamp,
  demoTimeline,
  demoWindow,
  FilterDefs,
  r1,
  rgb01,
  TransitionDemo,
  TransitionSfx,
  useSafeId,
  type PresentationProps,
} from "./_shared";
import { r3 } from "./_shared-b";

/**
 * Color split: each scene sprouts offset "ghost" copies of its edges in the palette's colors, as if
 * its color channels came apart; they spread out to a peak, the scenes cut there, and the new
 * one pulls its channels back together. The ghosts come from an SVG filter on each scene: the
 * difference between the scene's luminance and a shifted copy of it marks the edges that moved, and
 * that band is painted in a flat palette color. Multi palettes use three accents; dúo palettes use ink
 * and paper on opposite sides, which reads like a misregistered print.
 */
export type RgbSplitOptions = {
  /** How far the channels move apart: 0 to 1. */
  amount: number;
  /** Direction of the split, in degrees (0 = horizontal). */
  angle: number;
  sound: boolean;
};

export const RGB_SPLIT_DEFAULTS: RgbSplitOptions = { amount: 0.8, angle: 0, sound: true };

/** Recommended timing: 20 frames. */
export const rgbSplitTiming = linearTiming({ durationInFrames: 20 });

/** Hue of a color, 0–360 (NaN for grays). */
function hue(hex: string): number {
  const [r, g, b] = rgb01(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d < 0.08) return NaN;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/** Ghost colors: three accents as far apart in hue as possible (multi), or ink and paper (dúo). */
function ghostColors(p: Palette): string[] {
  if (p.kind !== "multi" || p.accents.length < 3) return [p.ink, p.paper];
  const n = p.accents.length;
  let best: string[] = p.accents.slice(0, 3);
  let score = -1;
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      for (let c = b + 1; c < n; c++) {
        const hs = [a, b, c].map((i) => hue(p.accents[i]));
        if (hs.some((h) => Number.isNaN(h))) continue;
        const gap = (x: number, y: number) => Math.min(Math.abs(x - y), 360 - Math.abs(x - y));
        const s = Math.min(gap(hs[0], hs[1]), gap(hs[1], hs[2]), gap(hs[0], hs[2]));
        if (s > score) {
          score = s;
          best = [p.accents[a], p.accents[b], p.accents[c]];
        }
      }
  return best;
}

/** Strength of the split over the transition: 0 at both ends, 1 at the cut. */
const strength = (p: number) => Math.pow(Math.sin(Math.PI * clamp(p)), 1.6);

function RgbSplitPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<RgbSplitOptions>) {
  const { width: W, height: H, palette } = useClapy();
  const id = useSafeId("clapy-rgb");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const s = active ? strength(p) : 0;
  const reach = clamp(passedProps.amount) * 0.045 * Math.max(W, H) * s;
  // Straight cut at the peak, where the split hides it (a cross-fade there only muddies both); the
  // old scene leaves at the cut, so its filter isn't computed under the new one.
  const shown = entering ? p >= 0.5 : p < 0.5;
  const on = shown && reach > 0.75;
  const a = (passedProps.angle * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const colors = ghostColors(palette);
  // Offsets: two ghosts on opposite sides along the split, a third (multi) smaller and across it.
  const offsets: Array<[number, number]> = [
    [reach * ux, reach * uy],
    [-reach * ux, -reach * uy],
    [0.55 * reach * -uy, 0.55 * reach * ux],
  ].slice(0, colors.length) as Array<[number, number]>;
  // A luminance step this big gives a fully colored ghost.
  const gain = 4;
  const pad = 0.01 * Math.max(W, H);

  // Both scenes also drift a little along the split.
  const drift = 0.035 * Math.max(W, H) * s * (entering ? -1 : 1) * clamp(passedProps.amount);
  const zoom = 1 + 0.06 * s + Math.abs(drift) / Math.min(W, H);

  return (
    <AbsoluteFill style={{ opacity: shown ? undefined : 0 }}>
      {on ? (
        <FilterDefs>
          <filter id={id} x={0} y={0} width={W} height={H} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"
              result="lum"
            />
            {offsets.map(([dx, dy], k) => {
              const [r, g, b] = rgb01(colors[k]);
              // The ghost is only kept where the shifted copy is inside the frame, with a margin so its
              // soft edge stays out of it too when the render is scaled down (a preview, a thumbnail).
              const ix = Math.ceil(Math.abs(dx) + pad);
              const iy = Math.ceil(Math.abs(dy) + pad);
              return [
                <feOffset key={`o${k}`} in="lum" dx={r1(dx)} dy={r1(dy)} result={`s${k}`} />,
                <feBlend key={`b${k}`} in={`s${k}`} in2="lum" mode="difference" result={`d${k}`} />,
                <feColorMatrix
                  key={`c${k}`}
                  in={`d${k}`}
                  type="matrix"
                  x={ix}
                  y={iy}
                  width={Math.max(1, W - 2 * ix)}
                  height={Math.max(1, H - 2 * iy)}
                  values={`0 0 0 0 ${r3(r)} 0 0 0 0 ${r3(g)} 0 0 0 0 ${r3(b)} ${gain} 0 0 0 0`}
                  result={`g${k}`}
                />,
                <feComposite key={`m${k}`} in={`g${k}`} in2={k === 0 ? "SourceGraphic" : `a${k - 1}`} operator="over" result={`a${k}`} />,
              ];
            })}
          </filter>
        </FilterDefs>
      ) : null}
      <AbsoluteFill
        style={{
          filter: on ? `url(#${id})` : undefined,
          transform: active ? `translate(${r1(drift * ux)}px, ${r1(drift * uy)}px) scale(${r3(zoom)})` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "whoosh", at: 0.5 * T - 19, volume: 0.6 },
          { name: "glitch", at: 0.4 * T, volume: 0.3 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The color split as a @remotion/transitions presentation. */
export function rgbSplit(options: Partial<RgbSplitOptions> = {}): TransitionPresentation<RgbSplitOptions> {
  return { component: RgbSplitPresentation, props: { ...RGB_SPLIT_DEFAULTS, ...options } };
}

function RgbSplitDemo(props: RgbSplitOptions) {
  return <TransitionDemo presentation={rgbSplit(props)} timing={rgbSplitTiming} />;
}

const T = 20;
export const rgbSplitEntry = defineEntry<RgbSplitOptions>({
  id: "tr-rgb-split",
  category: "transitions",
  title: "Separación RGB",
  description:
    "Los canales de color de la escena se separan: aparecen copias corridas de sus bordes en los colores de la paleta, se abren hasta un pico donde entra la escena nueva y vuelven a juntarse. En paletas dúo se lee como una impresión desregistrada en tinta y papel.",
  component: RgbSplitDemo,
  defaultProps: RGB_SPLIT_DEFAULTS,
  propsDoc: {
    amount: "Cuánto se separan los canales, de 0 a 1.",
    angle: "Dirección de la separación en grados: 0 es horizontal, 90 vertical.",
    sound: "Si suenan el whoosh del cambio y un toque de glitch.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 8,
  timeline: demoTimeline(T, 0.2, 0.8),
  palette: "neon",
  sounds: ["whoosh", "glitch"],
  tags: ["rgb", "color", "aberración", "canales", "digital", "separación"],
  tips: [
    "Funciona mejor con contenido de bordes nítidos (texto grande, formas, logos genéricos): ahí es donde aparecen las copias de color.",
    "Con angle en 90 la separación es vertical: combina bien con cortes rítmicos en música electrónica.",
    "Para un toque sutil, bajá amount a 0.3; con 1 el cambio es bien digital y agresivo.",
  ],
});
