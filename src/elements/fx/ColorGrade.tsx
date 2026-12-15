import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, progress, useClapy } from "../../system";
import {
  brightest,
  clamp,
  darkest,
  FilterDefs,
  FxRoot,
  LUMA,
  num,
  RevealLine,
  RevealPrimitives,
  rgb01,
  tableValues,
  useSafeId,
} from "./_shared";

export type ColorLook = "calido" | "frio" | "cine" | "lavado" | "noir";

export type ColorGradeProps = {
  look: ColorLook;
  /** How much of the look, 0 to 1. */
  amount: number;
  /** Shadows toward the palette's dark color and lights toward its light color, 0 to 1. */
  tint: number;
};

type Rgb = [number, number, number];

type Look = {
  /** Saturation (0 = black and white). */
  sat: number;
  /** Channel weights for the gray part (black and white mix). */
  mono?: Rgb;
  /** White balance: gain per channel. */
  gain: Rgb;
  /** S-curve: 0 = none, 1 = strong; negative flattens. */
  contrast: number;
  /** Color added to the shadows and to the lights (split toning). */
  shadows: Rgb;
  lights: Rgb;
  /** Output black and white points. */
  black: number;
  white: number;
};

/** The five looks, as a color matrix and a tone curve per channel (all on the sRGB values). */
const LOOKS: Record<ColorLook, Look> = {
  calido: { sat: 1.08, gain: [1.06, 1.0, 0.86], contrast: 0.22, shadows: [0.03, 0.01, -0.02], lights: [0.03, 0.012, -0.04], black: 0.015, white: 1 },
  frio: { sat: 0.9, gain: [0.9, 0.99, 1.08], contrast: 0.2, shadows: [-0.01, 0.015, 0.05], lights: [-0.02, 0.0, 0.03], black: 0.02, white: 0.99 },
  cine: { sat: 0.9, gain: [1.02, 1.0, 0.97], contrast: 0.45, shadows: [-0.06, 0.035, 0.075], lights: [0.07, 0.02, -0.07], black: 0.025, white: 0.985 },
  lavado: { sat: 0.68, gain: [1.02, 1.015, 0.96], contrast: -0.3, shadows: [0.02, 0.035, 0.015], lights: [0.0, 0.0, -0.01], black: 0.13, white: 0.93 },
  noir: { sat: 0, mono: [0.36, 0.55, 0.09], gain: [1, 1, 1], contrast: 0.8, shadows: [-0.006, 0, 0.012], lights: [0, 0, 0], black: 0, white: 1 },
};

export const COLOR_LOOKS = Object.keys(LOOKS) as ColorLook[];

function matrix(L: Look): string {
  const w = L.mono ?? LUMA;
  const rows = [0, 1, 2].map((c) =>
    [0, 1, 2].map((k) => ((1 - L.sat) * w[k] + (c === k ? L.sat : 0)) * L.gain[c]).map((v) => Math.round(v * 1e4) / 1e4),
  );
  return `${rows.map((r) => `${r.join(" ")} 0 0`).join("  ")}  0 0 0 1 0`;
}

/** Tone curve of channel `c`: contrast, split toning, output range and the palette tint. */
function curve(L: Look, c: 0 | 1 | 2, tint: number, dark: Rgb, light: Rgb) {
  return (x: number) => {
    let y = x;
    if (L.contrast >= 0) {
      const s = y * y * (3 - 2 * y);
      const s2 = s * s * (3 - 2 * s);
      y = L.contrast <= 0.5 ? y + (s - y) * L.contrast * 2 : s + (s2 - s) * (L.contrast - 0.5) * 2;
    } else {
      y = 0.5 + (y - 0.5) * (1 + L.contrast);
    }
    y += L.shadows[c] * (1 - y) * (1 - y) + L.lights[c] * y * y;
    y = L.black + (L.white - L.black) * clamp(y);
    return y + (dark[c] + (light[c] - dark[c]) * y - y) * tint;
  };
}

/**
 * Color looks: warm, cold, cinematic (teal shadows, amber lights), faded and black-and-white noir,
 * each a color matrix plus a tone curve per channel (two cheap filter steps, fine in 4K). `tint`
 * pulls the shadows toward the palette's dark color and the lights toward its light color, so the
 * same look takes the color of the brand. `children` (the footage) goes inside. Pass `reveal`
 * (0 to 1) for a before/after wipe.
 */
export function ColorGrade({ look, amount, tint, reveal = 1, children }: ColorGradeProps & { reveal?: number; children?: ReactNode }) {
  const { width: W, height: H, palette } = useClapy();
  const id = useSafeId("fxgrade");
  const L = LOOKS[look] ?? LOOKS.cine;
  const A = clamp(num(amount, 1));
  const T = clamp(num(tint, 0.2));
  const dark = rgb01(darkest(palette));
  const light = rgb01(brightest(palette));
  const table = (c: 0 | 1 | 2) => tableValues(64, curve(L, c, T, dark, light));
  const on = reveal > 0 && A > 0;
  return (
    <FxRoot>
      <AbsoluteFill style={{ filter: on ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
      <FilterDefs>
        {on ? (
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values={matrix(L)} result="balanced" />
            <feComponentTransfer in="balanced" result={A < 1 ? "graded" : "fx"}>
              <feFuncR type="table" tableValues={table(0)} />
              <feFuncG type="table" tableValues={table(1)} />
              <feFuncB type="table" tableValues={table(2)} />
            </feComponentTransfer>
            {A < 1 && <feComposite in="graded" in2="SourceGraphic" operator="arithmetic" k2={A} k3={1 - A} result="fx" />}
            <RevealPrimitives reveal={reveal} width={W} height={H} />
          </filter>
        ) : null}
      </FilterDefs>
      <RevealLine reveal={reveal} />
    </FxRoot>
  );
}

function ColorGradeDemo(props: ColorGradeProps) {
  const frame = useCurrentFrame();
  const reveal = useDemoHidden() ? 1 : progress(frame, 10, 34, EASE.inOut);
  return (
    <ColorGrade {...props} reveal={reveal}>
      <FakeCamera />
    </ColorGrade>
  );
}

export const colorGradeEntry = defineEntry<ColorGradeProps>({
  id: "fx-color-grade",
  category: "fx",
  title: "Looks de color",
  description:
    "Cinco looks de color para la toma: cálido, frío, cine (sombras verde azuladas y luces ámbar), lavado y noir en blanco y negro, con un toque opcional de los colores de la paleta. La toma va adentro.",
  component: ColorGradeDemo,
  defaultProps: { look: "cine", amount: 1, tint: 0.2 },
  propsDoc: {
    look: "El look: «calido», «frio», «cine», «lavado» (negros levantados, poco color) o «noir» (blanco y negro con mucho contraste).",
    amount: "Cuánto look, de 0 a 1: con 0,5 queda a mitad de camino del original.",
    tint: "Cuánto se tiñen las sombras con el color oscuro de la paleta y las luces con el claro, de 0 a 1. Con 0 el look es neutro.",
  },
  durationInFrames: 120,
  stillFrame: 80,
  palette: "cinetica",
  tags: ["color", "look", "grading", "cálido", "frío", "cine", "noir", "lavado", "LUT"],
  tips: [
    "Envolvé tu toma: <ColorGrade look=\"cine\"><OffthreadVideo src={…} /></ColorGrade>. Usá el mismo look en todas las tomas para que el video se sienta parejo.",
    "«lavado» y «noir» combinan con fx-film-grain y fx-dust para un look de archivo; «cine» queda bien con fx-cine-bars.",
    "Para comparar, pasale reveal de 0 a 1: la línea separa la toma original del look.",
  ],
});
