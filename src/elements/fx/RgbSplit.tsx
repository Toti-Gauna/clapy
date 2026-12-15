import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeScreen, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, progress, useClapy } from "../../system";
import { beatPulse, clamp, farthestCorner, FilterDefs, FxRoot, num, r1, useImageReady, useSafeId, zoomRampUrl } from "./_shared";

export type RgbSplitProps = {
  /** How far red and blue split at the corners, in u (the center never splits). */
  amount: number;
  /** "fijo": always the same; "ritmo": pulses on every beat. */
  mode: "fijo" | "ritmo";
  /** Beats per minute for "ritmo". */
  bpm: number;
  /** Second of the first beat. */
  offset: number;
};

/**
 * Chromatic aberration: the red, green and blue channels of the footage are scaled a little apart
 * around the center, like a cheap lens, so the colored fringes are zero in the middle and grow
 * toward the edges. Static, or pulsing on the beat. The scaling comes from one displacement map
 * (no copies of the footage): `children` goes inside and is rendered once.
 */
export function RgbSplit({ amount, mode, bpm, offset, children }: RgbSplitProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, u } = useClapy();
  const id = useSafeId("fxrgb");
  const cx = W / 2;
  const cy = H / 2;
  const R = farthestCorner(cx, cy, W, H);
  const url = zoomRampUrl(W, H, cx, cy, R);
  useImageReady(url);
  const pulse = mode === "ritmo" ? 0.22 + 0.78 * beatPulse(frame, fps, bpm, offset, 4.5) : 1;
  // Split at the farthest corner, in px. Blue stays put, green grows by half, red by all of it:
  // nothing is ever sampled outside the frame, so the edges stay clean.
  const off = Math.max(0, num(amount, 16)) * u * clamp(pulse);
  const on = off >= 0.25;
  return (
    <FxRoot>
      <AbsoluteFill style={{ filter: on ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
      <FilterDefs>
        {on ? (
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feImage href={url} x={0} y={0} width={Math.round(W)} height={Math.round(H)} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={r1(-2 * off)} xChannelSelector="R" yChannelSelector="G" result="dr" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={r1(-off)} xChannelSelector="R" yChannelSelector="G" result="dg" />
            <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cr" />
            <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cg" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cb" />
            <feComposite in="cr" in2="cg" operator="arithmetic" k2={1} k3={1} result="crg" />
            <feComposite in="crg" in2="cb" operator="arithmetic" k2={1} k3={1} />
          </filter>
        ) : null}
      </FilterDefs>
    </FxRoot>
  );
}

function RgbSplitDemo(props: RgbSplitProps) {
  const frame = useCurrentFrame();
  const k = useDemoHidden() ? 1 : progress(frame, 12, 18, EASE.out);
  return (
    <RgbSplit {...props} amount={props.amount * k}>
      <FakeScreen />
    </RgbSplit>
  );
}

export const rgbSplitEntry = defineEntry<RgbSplitProps>({
  id: "fx-rgb-split",
  category: "fx",
  title: "Aberración cromática",
  description:
    "Separa los canales rojo, verde y azul de la toma como un lente barato: nada en el centro y bordes de color que crecen hacia las esquinas. Fija o latiendo al ritmo. La toma va adentro.",
  component: RgbSplitDemo,
  defaultProps: { amount: 18, mode: "ritmo", bpm: 120, offset: 0.5 },
  propsDoc: {
    amount: "Cuánto se separan los colores en las esquinas, en u (el centro nunca se separa). Entre 8 y 24 queda bien.",
    mode: "«fijo»: siempre igual; «ritmo»: late en cada golpe.",
    bpm: "Golpes por minuto para el modo «ritmo».",
    offset: "Segundo del primer golpe, para alinearlo con la música.",
  },
  durationInFrames: 120,
  stillFrame: 60,
  palette: "neon",
  tags: ["aberración", "rgb", "glitch", "lente", "ritmo", "música", "look"],
  tips: [
    "Envolvé tu toma: <RgbSplit mode=\"ritmo\" bpm={128}><OffthreadVideo src={…} /></RgbSplit>. Con offset alineás el primer golpe con la música.",
    "Se nota más en bordes con contraste: texto, interfaces, luces. En una cara, con amount 8 alcanza.",
    "Combinalo con fx-zoom-punch o fx-strobe en los mismos golpes para un video musical.",
  ],
});
