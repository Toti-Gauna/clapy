import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, progress, Sfx, useClapy } from "../../system";
import { capTopOf, fitBlock, fontCss, textWidth, VMETRICS, type FontKey } from "./_shared";

export type SplitRevealProps = {
  title: string;
  subtitle: string;
  label: string;
  sound: boolean;
};

const ENTER = 9;
const EXIT = 11;

/**
 * Each line of the title is cut in two slices. A solid bar slides over every slice (alternating
 * from the left and from the right), stops on it, and leaves the other way revealing the text.
 */
export function SplitReveal({ title, subtitle, label, sound }: SplitRevealProps) {
  const frame = useCurrentFrame();
  const { width, box, u, ut, palette: p, isPortrait, durationInFrames } = useClapy();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  // Wide display type in landscape; condensed in portrait so long words stay big.
  const KEY: FontKey = isPortrait ? "condensed" : "display800";
  const capRatio = VMETRICS[KEY].cap / 1000;
  const { size, lines } = fitBlock(title.toUpperCase(), KEY, box.width * (isPortrait ? 0.9 : 0.84), box.height * (isPortrait ? 0.5 : 0.48), {
    max: (isPortrait ? 300 : 200) * u,
    lineHeight: capRatio + 0.33,
    maxLines: isPortrait ? 3 : 2,
  });
  const capH = capRatio * size;
  const lineGap = (isPortrait ? 0.2 : 0.34) * size;
  const padX = 0.22 * size;
  const subSize = Math.max(26 * ut, Math.min(size * 0.24, 48 * ut));
  const labelSize = Math.max(24 * ut, Math.min(size * 0.17, 34 * ut));
  const ruleGap = 0.42 * size;
  const blockH = lines.length * capH + (lines.length - 1) * lineGap;
  const top = cy - blockH / 2 + (subtitle ? -subSize * 0.6 : 0);
  const widths = lines.map((l) => textWidth(l, KEY, size));
  const maxW = Math.max(...widths);
  const ruleTop = top - ruleGap;
  const ruleBottom = top + blockH + ruleGap;
  const exitAt = durationInFrames - 16;
  const out = EASE.in(progress(frame, exitAt, 12, (x) => x));
  const ruleP = EASE.out(progress(frame, 0, 18, (x) => x)) * (1 - EASE.in(progress(frame, exitAt + 2, 12, (x) => x)));
  const ruleW = (maxW + padX * 2) * ruleP;

  type Slice = { line: number; half: number; j: number };
  const slices: Slice[] = lines.flatMap((_, li) => [0, 1].map((half) => ({ line: li, half, j: li * 2 + half })));

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      {/* Line accents */}
      {[ruleTop, ruleBottom].map((y, k) => (
        <div key={k}>
          <div style={{ position: "absolute", left: cx - ruleW / 2, top: y - 1.5 * u, width: ruleW, height: 3 * u, backgroundColor: p.ink }} />
          {[-1, 1].map((side) => (
            <div
              key={side}
              style={{
                position: "absolute",
                left: cx + (side * ruleW) / 2 - 1.5 * u,
                top: y - 9 * u,
                width: 3 * u,
                height: 18 * u * ruleP,
                backgroundColor: p.ink,
              }}
            />
          ))}
        </div>
      ))}

      {/* Label above the top rule */}
      {label && (
        <div style={{ position: "absolute", left: 0, width, top: ruleTop - labelSize * 2.2, height: labelSize * 1.6, overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              left: cx,
              top: labelSize * 0.3,
              transform: `translate(-50%, ${(1 - EASE.out(progress(frame, 12, 12, (x) => x)) + out) * labelSize * 1.6}px)`,
              display: "flex",
              alignItems: "center",
              gap: labelSize * 0.6,
            }}
          >
            <div style={{ width: labelSize * 0.5, height: labelSize * 0.5, backgroundColor: accentAt(p, 0) }} />
            <div style={{ ...fontCss("mono700", labelSize, 0.3), color: p.ink, marginRight: "-0.3em" }}>{label.toUpperCase()}</div>
          </div>
        </div>
      )}

      {/* Slices and bars */}
      {slices.map(({ line, half, j }) => {
        const dir = j % 2 === 0 ? 1 : -1;
        const lw = widths[line];
        const lineCap = top + line * (capH + lineGap);
        // Slice band: top half from above the caps to the middle, bottom half from the middle to below.
        const mid = lineCap + capH / 2;
        const sTop = half === 0 ? lineCap - 0.32 * size : mid;
        const sH = half === 0 ? mid - sTop : capH / 2 + 0.3 * size;
        const start = 4 + j * 2.5;
        const barW = lw + padX * 2;
        const coverLeft = cx - barW / 2;
        const inP = EASE.out(progress(frame, start, ENTER, (x) => x));
        const outP = EASE.in(progress(frame, start + ENTER + 1, EXIT, (x) => x));
        const offIn = dir > 0 ? -barW - 20 * u : width + 20 * u;
        const offOut = dir > 0 ? width + 20 * u : -barW - 20 * u;
        const barLeft = outP > 0 ? mix(coverLeft, offOut, outP) : mix(offIn, coverLeft, inP);
        const revealed = frame >= start + ENTER;
        // The text shows behind the bar's trailing edge.
        const clip = !revealed ? "inset(0 100% 0 0)" : dir > 0 ? `inset(0 ${Math.max(0, width - barLeft)}px 0 0)` : `inset(0 0 0 ${Math.max(0, barLeft + barW)}px)`;
        const slide = (1 - EASE.out(progress(frame, start + ENTER, 22, (x) => x))) * dir * 36 * u;
        const exitShift = out * dir * (width * 0.6);
        const barColor = p.kind === "duo" ? p.ink : accentAt(p, j);
        return (
          <div key={j}>
            {/* The top half overlaps the bottom one a little, so no seam shows once both halves line up. */}
            <div style={{ position: "absolute", left: 0, top: sTop, width, height: sH + (half === 0 ? Math.max(1, 1.5 * u) : 0), overflow: "hidden", clipPath: out > 0 ? undefined : clip }}>
              <div
                style={{
                  ...fontCss(KEY, size),
                  position: "absolute",
                  left: cx,
                  top: lineCap - capTopOf(KEY, size) - sTop,
                  transform: `translateX(calc(-50% + ${slide + exitShift}px))`,
                  color: p.ink,
                }}
              >
                {lines[line]}
              </div>
            </div>
            {outP < 1 && frame >= start && (
              <div style={{ position: "absolute", left: barLeft, top: sTop - 0.5, width: barW, height: sH + 1, backgroundColor: barColor }} />
            )}
          </div>
        );
      })}

      {/* Subtitle under the bottom rule */}
      {subtitle && (
        <div style={{ position: "absolute", left: 0, width, top: ruleBottom + subSize * 0.7, height: subSize * 1.5, overflow: "hidden" }}>
          <div
            style={{
              ...fontCss("ui600", subSize),
              position: "absolute",
              left: cx,
              top: subSize * 0.2,
              transform: `translate(-50%, ${(1 - EASE.out(progress(frame, 20 + slices.length * 2.5, 14, (x) => x)) + out) * subSize * 1.5}px)`,
              color: alpha(p.ink, 0.85),
            }}
          >
            {subtitle}
          </div>
        </div>
      )}

      <Sfx name="swoosh" at={2} volume={0.5} enabled={sound} />
      {slices.map(({ j }) => (j % 2 === 0 ? <Sfx key={j} name="whoosh" at={Math.max(0, 4 + j * 2.5 + ENTER - 14)} volume={0.25} enabled={sound} /> : null))}
      <Sfx name="click" at={4 + slices.length * 2.5 + ENTER} volume={0.45} enabled={sound} />
      <Sfx name="whoosh-reverse" at={exitAt - 6} volume={0.45} enabled={sound} />
    </AbsoluteFill>
  );
}

export const splitRevealEntry = defineEntry<SplitRevealProps>({
  id: "intro-split-reveal",
  category: "intros",
  title: "Revelado partido",
  description:
    "Cada renglón del título se parte en dos franjas: barras de color entran desde lados opuestos, lo tapan y se van destapando el texto, entre dos líneas finas.",
  component: SplitReveal,
  defaultProps: { title: "Nueva temporada", subtitle: "Capítulo 1 · El comienzo", label: "Estreno", sound: true },
  propsDoc: {
    title: "Título. Se acomoda solo en una a tres líneas (más líneas en vertical).",
    subtitle: "Bajada debajo de la línea inferior. Vacío para no mostrarla.",
    label: "Etiqueta corta en mono arriba del título. Vacío para no mostrarla.",
    sound: "Si suenan los barridos de las barras y la salida.",
  },
  durationInFrames: 105,
  stillFrame: 50,
  palette: "azul-blanco",
  sounds: ["swoosh", "whoosh", "click", "whoosh-reverse"],
  tags: ["intro", "título", "barras", "máscara", "revelado"],
  tips: [
    "Funciona como apertura de capítulo o de sección; con «cinetica» cada barra toma otro color.",
    "Sale sola en los últimos 16 cuadros: dejala entera y cortá al contenido.",
  ],
});
