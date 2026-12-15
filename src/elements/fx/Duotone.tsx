import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, progress, useClapy } from "../../system";
import { clamp, FilterDefs, FxRoot, GRAY_MATRIX, num, RevealLine, RevealPrimitives, rgb01, tableValues, tonePair, useSafeId } from "./_shared";

export type DuotoneProps = {
  /** 0 = paper and ink; 1, 2, 3 = pairs of accents (multi palettes only). */
  pair: number;
  /** Extra contrast, 0 to 1. */
  contrast: number;
  /** How much of the effect, 0 to 1 (0 = the original footage). */
  amount: number;
};

/** Tone curve shared by the duotone: a gentle auto-level and an S-curve of strength `c`. */
function tone(x: number, c: number): number {
  const t = clamp((x - 0.04) / 0.92);
  const s = t * t * (3 - 2 * t);
  const s2 = s * s * (3 - 2 * s);
  return c <= 0.5 ? t + (s - t) * (c * 2) : s + (s2 - s) * (c - 0.5) * 2;
}

/**
 * Duotone: maps the brightness of the footage onto two palette colors, dark to light (shadows take
 * the darker one, so inverted palettes still give a positive picture). `children` (the footage)
 * goes inside. Pass `reveal` (0 to 1) for a before/after wipe: the effect covers the frame from the
 * left up to that fraction.
 */
export function Duotone({ pair, contrast, amount, reveal = 1, children }: DuotoneProps & { reveal?: number; children?: ReactNode }) {
  const { width: W, height: H, palette } = useClapy();
  const id = useSafeId("fxduo");
  const { dark, light } = tonePair(palette, pair);
  const d = rgb01(dark);
  const l = rgb01(light);
  const c = clamp(num(contrast, 0.4));
  const A = clamp(num(amount, 1));
  const on = reveal > 0 && A > 0;
  const table = (k: 0 | 1 | 2) => tableValues(48, (x) => d[k] + (l[k] - d[k]) * tone(x, c));
  return (
    <FxRoot>
      <AbsoluteFill style={{ filter: on ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
      <FilterDefs>
        {on ? (
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values={GRAY_MATRIX} result="gray" />
            <feComponentTransfer in="gray" result={A < 1 ? "duo" : "fx"}>
              <feFuncR type="table" tableValues={table(0)} />
              <feFuncG type="table" tableValues={table(1)} />
              <feFuncB type="table" tableValues={table(2)} />
            </feComponentTransfer>
            {A < 1 && <feComposite in="duo" in2="SourceGraphic" operator="arithmetic" k2={A} k3={1 - A} result="fx" />}
            <RevealPrimitives reveal={reveal} width={W} height={H} />
          </filter>
        ) : null}
      </FilterDefs>
      <RevealLine reveal={reveal} />
    </FxRoot>
  );
}

function DuotoneDemo(props: DuotoneProps) {
  const frame = useCurrentFrame();
  const reveal = useDemoHidden() ? 1 : progress(frame, 10, 34, EASE.inOut);
  return (
    <Duotone {...props} reveal={reveal}>
      <FakeCamera />
    </Duotone>
  );
}

export const duotoneEntry = defineEntry<DuotoneProps>({
  id: "fx-duotone",
  category: "fx",
  title: "Duotono",
  description:
    "Pasa la toma a dos colores de la paleta: las sombras toman el oscuro y las luces el claro, el look binario de afiche. En las paletas multi podés elegir un par de acentos. La toma va adentro.",
  component: DuotoneDemo,
  defaultProps: { pair: 0, contrast: 0.4, amount: 1 },
  propsDoc: {
    pair: "Par de colores: 0 = fondo y figura de la paleta; 1, 2 o 3 = pares de acentos, del más contrastado al menos (solo en paletas multi).",
    contrast: "Contraste extra, de 0 a 1: con 0 la toma queda suave; con 1, casi gráfica.",
    amount: "Cuánto efecto, de 0 a 1: con 0,6 se ve la toma original teñida.",
  },
  durationInFrames: 120,
  stillFrame: 80,
  palette: "violeta-crema",
  tags: ["duotono", "duotone", "dos colores", "afiche", "look", "color"],
  tips: [
    "Envolvé tu toma: <Duotone><OffthreadVideo src={…} /></Duotone>. Para un antes y después, pasale reveal de 0 a 1 y aparece una línea que divide.",
    "Funciona mejor con tomas de buen contraste: siluetas, retratos con luz de costado, ciudad. Si queda plano, subí contrast.",
    "En aura, cinetica o neon probá pair 1, 2 y 3: cada par de acentos da un look distinto. Con texto encima, usá la figura de la paleta para que combine.",
  ],
});
