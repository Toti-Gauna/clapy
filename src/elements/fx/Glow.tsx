import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeScreen, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, progress, useClapy } from "../../system";
import { brightest, clamp, FilterDefs, FxRoot, LUMA, num, r1, RevealLine, RevealPrimitives, rgb01, useSafeId } from "./_shared";

export type GlowProps = {
  /** Brightness (per color channel) from which things glow, 0 to 1. */
  threshold: number;
  /** Size of the glow, in u. */
  radius: number;
  /** Glow strength, 0 to 2. */
  strength: number;
  /** How much the glow takes the palette color, 0 to 1 (0 = the colors of the footage). */
  tint: number;
  /** Accent used as the glow color in multi palettes. */
  accent: number;
};

/**
 * Bloom: the bright parts of the footage (above `threshold`) are blurred into a soft halo and added
 * back with a screen blend, like light spilling in a lens. A tight halo and a wide one, tinted toward
 * a palette color. `children` (the footage) goes inside. Pass `reveal` (0 to 1) for a before/after wipe.
 */
export function Glow({
  threshold,
  radius,
  strength,
  tint,
  accent,
  reveal = 1,
  children,
}: GlowProps & { reveal?: number; children?: ReactNode }) {
  const { width: W, height: H, u, palette } = useClapy();
  const id = useSafeId("fxglow");
  const t = clamp(num(threshold, 0.5), 0, 0.95);
  const S = Math.max(0, Math.min(2, num(strength, 1)));
  // Two blurs only (a tight one and a wide one) and a capped radius keep it fast in 4K.
  const R = Math.max(2, Math.min(60, num(radius, 24))) * u;
  const k = clamp(num(tint, 0.3));
  const color = palette.kind === "multi" ? accentAt(palette, Math.round(num(accent, 0))) : brightest(palette);
  const [cr, cg, cb] = rgb01(color);
  const on = reveal > 0 && S > 0;
  // Bright pass per channel (like light on film: a saturated blue light blooms blue), then the
  // result leans toward the palette color in proportion to its brightness.
  const slope = 1 / (1 - t);
  const f4 = (v: number) => v.toFixed(4);
  const row = (c: number, i: number) =>
    LUMA.map((w, j) => f4((i === j ? 1 - k : 0) + k * c * w)).join(" ") + " 0 0";
  const matrix = `${row(cr, 0)}  ${row(cg, 1)}  ${row(cb, 2)}  0 0 0 1 0`;
  return (
    <FxRoot>
      <AbsoluteFill style={{ filter: on ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
      <FilterDefs>
        {on ? (
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feComponentTransfer in="SourceGraphic" result="bright">
              <feFuncR type="linear" slope={slope} intercept={-t * slope} />
              <feFuncG type="linear" slope={slope} intercept={-t * slope} />
              <feFuncB type="linear" slope={slope} intercept={-t * slope} />
            </feComponentTransfer>
            <feColorMatrix in="bright" type="matrix" values={matrix} result="tinted" />
            <feGaussianBlur in="tinted" stdDeviation={r1(R * 0.25)} result="near" />
            <feGaussianBlur in="tinted" stdDeviation={r1(R)} result="far" />
            <feComposite in="near" in2="far" operator="arithmetic" k2={0.3 * S} k3={0.6 * S} result="halo" />
            <feBlend in="halo" in2="SourceGraphic" mode="screen" result="fx" />
            <RevealPrimitives reveal={reveal} width={W} height={H} />
          </filter>
        ) : null}
      </FilterDefs>
      <RevealLine reveal={reveal} />
    </FxRoot>
  );
}

function GlowDemo(props: GlowProps) {
  const frame = useCurrentFrame();
  const reveal = useDemoHidden() ? 1 : progress(frame, 10, 34, EASE.inOut);
  return (
    <Glow {...props} reveal={reveal}>
      <FakeScreen />
    </Glow>
  );
}

export const glowEntry = defineEntry<GlowProps>({
  id: "fx-glow",
  category: "fx",
  title: "Brillo",
  description:
    "Hace brillar las partes claras de la toma: se desenfocan en un halo suave y se suman encima, como la luz que se derrama en un lente. El halo puede tomar un color de la paleta. La toma va adentro.",
  component: GlowDemo,
  defaultProps: { threshold: 0.5, radius: 26, strength: 1.3, tint: 0.3, accent: 0 },
  propsDoc: {
    threshold: "Desde qué brillo empieza a brillar, de 0 a 1. Más bajo, brilla más de la imagen; más alto, solo las luces.",
    radius: "Tamaño del halo, en u. Entre 12 y 36 queda bien.",
    strength: "Fuerza del brillo, de 0 a 2.",
    tint: "Cuánto toma el halo el color de la paleta, de 0 a 1 (0 = los colores de la toma).",
    accent: "En paletas multi, qué acento usa el halo (0, 1, 2…). En las dúo usa el color claro.",
  },
  durationInFrames: 120,
  stillFrame: 80,
  palette: "aura",
  tags: ["brillo", "glow", "bloom", "halo", "luz", "soñado", "look"],
  tips: [
    "Envolvé tu toma: <Glow><OffthreadVideo src={…} /></Glow>. Para un antes y después, pasale reveal de 0 a 1.",
    "Luce sobre fondos oscuros con luces, neones, pantallas o texto claro. En una toma muy clara subí threshold a 0,7 o más para que no se lave toda.",
    "Con tint en 0 el halo respeta los colores de la toma; con 0,6 o más, todo brilla del color de la paleta.",
  ],
});
