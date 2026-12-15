import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, onColor, progress, Sfx, useClapy } from "../../system";
import { clamp01, fontSpec, fontStyle, lineMetrics, matchHighlights, tokenize, useWordLayout } from "./_shared";

export type MarkerHighlightProps = {
  text: string;
  /** Words or phrases the marker swipes behind. */
  highlight: string[];
  font: "display" | "ui" | "condensed";
  uppercase: boolean;
  sound: boolean;
};

const LINE = 1.3;
const PAD_X = 0.14;
/** A marker stroke: quick to start, soft to land. */
const STROKE = Easing.bezier(0.6, 0, 0.2, 1);

type Run = { words: number[]; group: number; width: number };

/** A sentence where a marker swipes behind the key words: ink block behind, the text flips to paper. */
export function MarkerHighlight({ text, highlight, font: fontName, uppercase, sound }: MarkerHighlightProps) {
  const frame = useCurrentFrame();
  const { box, ut, palette, durationInFrames, isPortrait, isSquare } = useClapy();
  const { words, breaks } = tokenize(text);
  const groups = matchHighlights(words, highlight);
  const font = fontSpec(fontName, uppercase, fontName === "display" ? { weight: 700 } : {});
  const layout = useWordLayout({
    words,
    breaks,
    font,
    maxWidth: box.width * (isPortrait ? 0.98 : isSquare ? 0.9 : 0.78),
    maxHeight: box.height * 0.8,
    lineHeight: LINE,
    maxSize: (fontName === "condensed" ? 150 : 104) * ut * (isPortrait ? 0.84 : 1),
    balance: true,
  });
  const { size, space } = layout;
  const m = lineMetrics(font.family, LINE);

  // Group consecutive highlighted words of a line into one marker run.
  const lines: Run[][] = layout.lines.map((line) => {
    const runs: Run[] = [];
    line.items.forEach((i) => {
      const prev = runs[runs.length - 1];
      if (groups[i] >= 0 && prev && prev.group === groups[i]) {
        prev.words.push(i);
        prev.width += space + layout.widths[i];
      } else {
        runs.push({ words: [i], group: groups[i], width: layout.widths[i] });
      }
    });
    return runs;
  });
  const marks = lines.flat().filter((r) => r.group >= 0);
  const n = words.length;
  const wordIn = (i: number) => 4 + i * 1.6;
  const markStart = Math.round(wordIn(n - 1) + 16);
  const markGap = 11;
  const markDur = 13;
  const outStart = durationInFrames - 26;
  const blockTop = m.capTop - 0.12;
  const blockBottom = uppercase ? m.baseline + 0.12 : m.descBottom + 0.03;
  const mask = 0.3;

  let markIndex = -1;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.width,
          height: box.height,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {lines.map((runs, li) => (
          <div
            key={li}
            style={{
              display: "flex",
              gap: space,
              height: (LINE + 2 * mask) * size,
              overflow: "hidden",
              padding: `${mask * size}px ${PAD_X * 1.4 * size}px`,
              margin: `${-mask * size}px 0`,
            }}
          >
            {runs.map((run, ri) => {
              const isMark = run.group >= 0;
              const k = isMark ? ++markIndex : -1;
              const t = markStart + k * markGap;
              const swipe = isMark ? progress(frame, t, markDur, STROKE) : 0;
              const back = isMark ? progress(frame, outStart + k * 3, 10, EASE.snap) : 0;
              const fullW = run.width + 2 * PAD_X * size;
              // Marker edges in px from the left of the text.
              const right = -PAD_X * size + swipe * fullW;
              const left = -PAD_X * size + back * fullW;
              const clipRight = clamp01(1 - right / run.width) * 100;
              const clipLeft = clamp01(left / run.width) * 100;
              const color = accentAt(palette, k);
              const first = run.words[0];
              const rise = progress(frame, wordIn(first), 16, EASE.out);
              const fall = progress(frame, outStart + 12 + first * 0.8, 12, EASE.in);
              const y = (1 - rise) * 1.45 - fall * 1.45;
              const label = run.words.map((i) => words[i]).join(" ");
              return (
                <div key={ri} style={{ position: "relative", width: run.width, height: LINE * size, transform: `translateY(${y * LINE * size}px)` }}>
                  {isMark && (
                    <div
                      style={{
                        position: "absolute",
                        left: -PAD_X * size,
                        width: fullW,
                        top: blockTop * size,
                        height: (blockBottom - blockTop) * size,
                        backgroundColor: color,
                        clipPath: `inset(0 ${(1 - swipe) * 100}% 0 ${back * 100}%)`,
                      }}
                    />
                  )}
                  <div style={{ ...fontStyle(font, size), position: "absolute", left: 0, top: 0, lineHeight: `${LINE * size}px`, color: palette.ink }}>
                    {label}
                  </div>
                  {isMark && (
                    <div
                      style={{
                        ...fontStyle(font, size),
                        position: "absolute",
                        left: 0,
                        top: -mask * size,
                        height: (LINE + 2 * mask) * size,
                        padding: `${mask * size}px 0`,
                        lineHeight: `${LINE * size}px`,
                        color: onColor(palette, color),
                        clipPath: `inset(0 ${clipRight}% 0 ${clipLeft}%)`,
                      }}
                    >
                      {label}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {marks.map((_, k) => (
        <Sfx key={k} name="swoosh" at={markStart + k * markGap} volume={0.45} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

export const markerHighlightEntry = defineEntry<MarkerHighlightProps>({
  id: "txt-marker-highlight",
  category: "text",
  title: "Resaltador",
  description:
    "Una frase en la que un resaltador pasa por detrás de las palabras clave: el bloque de tinta entra de izquierda a derecha y el texto cambia de color justo en el borde. Para subrayar el remate de una idea.",
  component: MarkerHighlight,
  defaultProps: {
    text: "Menos efectos al azar, más diseño con intención.",
    highlight: ["diseño con intención"],
    font: "display",
    uppercase: false,
    sound: true,
  },
  propsDoc: {
    text: "La frase completa. Usá \\n para forzar un salto de línea; el tamaño se ajusta solo.",
    highlight: "Palabras o frases a resaltar (sin importar mayúsculas, tildes ni signos). Las palabras seguidas forman un solo trazo.",
    font: "Tipografía: display (Unbounded), ui (Inter) o condensed (Anton).",
    uppercase: "Si el texto va en mayúsculas.",
    sound: "Si suena un trazo con cada pasada del resaltador.",
  },
  durationInFrames: 120,
  stillFrame: 84,
  palette: "crema-tinta",
  sounds: ["swoosh"],
  tags: ["resaltador", "marcador", "subrayado", "frase", "editorial"],
  tips: [
    "Resaltá el final de la frase: el ojo lee primero todo y el trazo remata la idea.",
    "En paletas de varios colores cada trazo usa un acento distinto; en las de dos colores es siempre tinta.",
    "Si la frase es larga, cortala con \\n en el lugar justo para que el trazo no quede partido en dos líneas.",
  ],
});
