import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, progress, useClapy } from "../../system";
import { brightest, darkest, EM, fitText, FxRoot, num, r1 } from "./_shared";

export type CineBarsProps = {
  /** Width ÷ height of the picture left between the bars (2.39 = cinemascope). */
  ratio: number;
  /** Optional subtitle line at the bottom of the picture ("" = none). */
  subtitle: string;
  /** Bars slide out again at the end of the clip. */
  exit: boolean;
};

/**
 * Cinema bars: two bars in the palette's paper color slide in until the picture has the chosen ratio
 * (top and bottom when the frame is narrower than that ratio, at the sides when it is wider), with
 * an optional subtitle line at the bottom of the picture. `children` (the footage) goes underneath;
 * without it, it is a transparent layer for any editor.
 */
export function CineBars({ ratio, subtitle, exit, children }: CineBarsProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, durationInFrames, u, ut, box, palette, font } = useClapy();
  const R = Math.max(0.3, Math.min(5, num(ratio, 2.39)));
  // In landscape the ratio is literal. In vertical and square frames a literal 2.39 would leave a thin
  // strip, so the bars take the share of the height they would take in 16:9 instead.
  const literal = W / H >= 1.3;
  const pillar = literal && W / H > R;
  // Full thickness of each bar.
  const full = !literal ? (H * Math.max(0, 1 - 16 / 9 / R)) / 2 : pillar ? (W - H * R) / 2 : (H - W / R) / 2;
  const inFrames = Math.round(0.9 * fps);
  const outFrames = Math.round(0.8 * fps);
  const k =
    progress(frame, 0, inFrames, EASE.inOut) * (exit ? 1 - progress(frame, durationInFrames - outFrames, outFrames, EASE.inOut) : 1);
  const t = Math.max(0, full * k);

  // Picture between the (final) bars.
  const pic = pillar ? { x: full, y: 0, w: W - 2 * full, h: H } : { x: 0, y: full, w: W, h: H - 2 * full };
  const text = subtitle.trim();
  const maxW = Math.min(pic.w, box.width) * 0.86;
  const { lines, size } = fitText(text, maxW, 40 * ut, EM.ui + 0.02, 2);
  const textIn = progress(frame, Math.round(0.75 * fps), Math.round(0.45 * fps), EASE.out);
  const textOut = exit ? 1 - progress(frame, durationInFrames - outFrames - Math.round(0.35 * fps), Math.round(0.3 * fps), EASE.in) : 1;
  const textK = Math.min(textIn, textOut);
  const bottom = Math.min(pic.y + pic.h - Math.max(18 * u, pic.h * 0.07), box.y + box.height);
  const light = brightest(palette);
  const dark = darkest(palette);

  const bar = (style: CSSProperties) => <div style={{ position: "absolute", backgroundColor: palette.paper, ...style }} />;

  return (
    <FxRoot>
      {children}
      {t > 0.05 &&
        (pillar ? (
          <>
            {bar({ left: 0, top: 0, bottom: 0, width: r1(t) })}
            {bar({ right: 0, top: 0, bottom: 0, width: r1(t) })}
          </>
        ) : (
          <>
            {bar({ left: 0, right: 0, top: 0, height: r1(t) })}
            {bar({ left: 0, right: 0, bottom: 0, height: r1(t) })}
          </>
        ))}
      {lines.length > 0 && textK > 0 && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: pic.x + (pic.w - maxW) / 2,
              width: maxW,
              bottom: H - bottom,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              opacity: textK,
              transform: `translateY(${r1((1 - textK) * 10 * u)}px)`,
            }}
          >
            {lines.map((line, i) => (
              <div
                key={i}
                style={{
                  fontFamily: font.ui,
                  fontWeight: 600,
                  fontSize: size,
                  lineHeight: 1.25,
                  letterSpacing: "0.005em",
                  color: light,
                  textAlign: "center",
                  whiteSpace: "pre",
                  textShadow: `0 ${r1(2 * u)}px ${r1(10 * u)}px ${alpha(dark, 0.75)}, 0 0 ${r1(2 * u)}px ${alpha(dark, 0.6)}`,
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}
    </FxRoot>
  );
}

function CineBarsDemo(props: CineBarsProps) {
  return (
    <CineBars {...props}>
      <FakeCamera />
    </CineBars>
  );
}

export const cineBarsEntry = defineEntry<CineBarsProps>({
  id: "fx-cine-bars",
  category: "fx",
  title: "Barras de cine",
  description:
    "Dos barras del color de fondo de la paleta entran hasta dejar la imagen en formato de cine (2,39:1 por defecto), con una línea de subtítulo opcional. Va encima de la toma, o sola con fondo transparente para usarla en cualquier editor.",
  component: CineBarsDemo,
  defaultProps: { ratio: 2.39, subtitle: "Esa noche, el mar estaba quieto.", exit: true },
  propsDoc: {
    ratio: "Proporción de la imagen entre las barras: 2,39 = cinemascope; 2 = más alta; 1,85 = cine clásico. Si el cuadro es más ancho, las barras van a los costados. En vertical y cuadrado, las barras ocupan lo mismo que en 16:9.",
    subtitle: "Subtítulo opcional al pie de la imagen. Vacío = sin subtítulo.",
    exit: "Si las barras se van al final del clip.",
  },
  durationInFrames: 150,
  stillFrame: 75,
  palette: "blanco-negro",
  tags: ["barras", "cine", "letterbox", "cinemascope", "subtítulo", "overlay"],
  tips: [
    "Envolvé tu toma: <CineBars ratio={2.39}><OffthreadVideo src={…} /></CineBars>. Las barras entran solas al principio del clip.",
    "Exportalas solas con fondo transparente (\"transparent\": true y ProRes 4444) y ponelas arriba de todo en CapCut o Premiere.",
    "En vertical y cuadrado las barras ocupan la misma parte de la altura que en 16:9, así la imagen no queda como una tira finita y hay aire arriba y abajo para títulos.",
  ],
});
