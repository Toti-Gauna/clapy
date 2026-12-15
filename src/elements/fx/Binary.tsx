import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, progress, useClapy } from "../../system";
import {
  clamp,
  FilterDefs,
  FxRoot,
  GRAY_MATRIX,
  num,
  RevealLine,
  RevealPrimitives,
  rgb01,
  smoothstep,
  tableValues,
  tonePair,
  useSafeId,
} from "./_shared";

export type BinaryProps = {
  /** Brightness where dark turns into light, 0 to 1. */
  threshold: number;
  /** How far the threshold travels back and forth, 0 to 0.4 (0 = still). */
  sweep: number;
  /** Seconds of one back-and-forth of the sweep. */
  sweepSeconds: number;
  /** Simplifies the shapes before the cut, 0 to 1 (more = cleaner, poster-like blobs). */
  smooth: number;
  /** 0 = paper and ink; 1, 2, 3 = pairs of accents (multi palettes only). */
  pair: number;
};

/**
 * Binary threshold: every pixel of the footage becomes exactly one of two palette colors, like a
 * stencil or a screen-printed poster. The threshold can sweep slowly so the shapes breathe.
 * `children` (the footage) goes inside. Pass `reveal` (0 to 1) for a before/after wipe.
 */
export function Binary({ threshold, sweep, sweepSeconds, smooth, pair, reveal = 1, children }: BinaryProps & { reveal?: number; children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, u, palette } = useClapy();
  const id = useSafeId("fxbin");
  const { dark, light } = tonePair(palette, pair);
  const d = rgb01(dark);
  const l = rgb01(light);
  const period = Math.max(0.5, num(sweepSeconds, 4)) * fps;
  const thr = clamp(num(threshold, 0.5) + clamp(num(sweep, 0), 0, 0.45) * Math.sin((frame / period) * Math.PI * 2), 0.02, 0.98);
  // A narrow ramp keeps the edges anti-aliased while every flat area stays one of the two colors.
  const edge = 0.014;
  const table = (k: 0 | 1 | 2) => tableValues(256, (x) => d[k] + (l[k] - d[k]) * smoothstep(thr - edge, thr + edge, x));
  const blur = clamp(num(smooth, 0.35)) * 4 * u;
  const on = reveal > 0;
  return (
    <FxRoot>
      <AbsoluteFill style={{ filter: on ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
      <FilterDefs>
        {on ? (
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            {blur >= 0.3 && <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />}
            {/* The blur fades the frame edges: the sharp picture underneath keeps them solid. */}
            {blur >= 0.3 && (
              <feMerge result="base">
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="soft" />
              </feMerge>
            )}
            <feColorMatrix in={blur >= 0.3 ? "base" : "SourceGraphic"} type="matrix" values={GRAY_MATRIX} result="gray" />
            <feComponentTransfer in="gray" result="fx">
              <feFuncR type="table" tableValues={table(0)} />
              <feFuncG type="table" tableValues={table(1)} />
              <feFuncB type="table" tableValues={table(2)} />
            </feComponentTransfer>
            <RevealPrimitives reveal={reveal} width={W} height={H} />
          </filter>
        ) : null}
      </FilterDefs>
      <RevealLine reveal={reveal} />
    </FxRoot>
  );
}

function BinaryDemo(props: BinaryProps) {
  const frame = useCurrentFrame();
  const reveal = useDemoHidden() ? 1 : progress(frame, 10, 34, EASE.inOut);
  return (
    <Binary {...props} reveal={reveal}>
      <FakeCamera />
    </Binary>
  );
}

export const binaryEntry = defineEntry<BinaryProps>({
  id: "fx-binary",
  category: "fx",
  title: "Umbral binario",
  description:
    "Corta la toma en exactamente dos colores de la paleta, como un esténcil o un afiche serigrafiado. El umbral puede ir y venir despacio para que las formas respiren. La toma va adentro.",
  component: BinaryDemo,
  defaultProps: { threshold: 0.62, sweep: 0.12, sweepSeconds: 4, smooth: 0.35, pair: 0 },
  propsDoc: {
    threshold: "Brillo donde el oscuro pasa a claro, de 0 a 1. Más alto = más superficie oscura.",
    sweep: "Cuánto va y viene el umbral, de 0 a 0,4. Con 0 queda quieto.",
    sweepSeconds: "Segundos que tarda el umbral en ir y volver.",
    smooth: "Simplifica la imagen antes del corte, de 0 a 1: más alto da manchas limpias tipo afiche; 0 conserva el detalle fino.",
    pair: "Par de colores: 0 = fondo y figura de la paleta; 1, 2 o 3 = pares de acentos (solo en paletas multi).",
  },
  durationInFrames: 150,
  stillFrame: 96,
  palette: "azul-blanco",
  tags: ["umbral", "threshold", "esténcil", "afiche", "dos colores", "binario", "look"],
  tips: [
    "Envolvé tu toma: <Binary threshold={0.55}><OffthreadVideo src={…} /></Binary>. Ajustá threshold hasta que la cara o el objeto principal se lea bien.",
    "Con sweep en 0,2 y una música lenta las formas respiran; para un corte en seco al ritmo, combinalo con fx-strobe.",
    "En tomas con mucho ruido o textura subí smooth: las manchas quedan limpias y gráficas.",
  ],
});
