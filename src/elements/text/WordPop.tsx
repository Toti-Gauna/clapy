import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { blockRoom, fontSpec, fontStyle, lineMetrics, matchHighlights, tokenize, useWordLayout } from "./_shared";

export type WordPopProps = {
  text: string;
  /** Words or phrases that sit on an accent block. */
  highlight: string[];
  /** Frames between one word and the next. */
  perWord: number;
  font: "display" | "condensed";
  uppercase: boolean;
  sound: boolean;
};

const LINE = 1.16;
const PAD_X = 0.16;

/** Words pop in one by one (scale + rise); highlighted words land on an accent block. */
export function WordPop({ text, highlight, perWord, font: fontName, uppercase, sound }: WordPopProps) {
  const frame = useCurrentFrame();
  const { box, ut, fps, palette, durationInFrames, isPortrait, isSquare } = useClapy();
  const { words, breaks } = tokenize(text);
  const groups = matchHighlights(words, highlight);
  const font = fontSpec(fontName, uppercase);
  const layout = useWordLayout({
    words,
    breaks,
    font,
    extraEm: groups.map((g) => (g >= 0 ? PAD_X * 2 : 0)),
    maxWidth: box.width * (isPortrait ? 1 : isSquare ? 0.92 : 0.8),
    maxHeight: box.height * 0.82,
    lineHeight: LINE,
    maxSize: (fontName === "condensed" ? 250 : 190) * ut,
    balance: true,
  });
  const { size } = layout;
  const m = lineMetrics(font.family, LINE);
  const each = Math.max(1, perWord);
  const startAt = (i: number) => 6 + i * each;
  const n = words.length;
  const outDur = 12;
  const outStart = durationInFrames - outDur - Math.min(10, n);
  const outAt = (i: number) => outStart + (n > 1 ? (i / (n - 1)) * Math.min(10, n) : 0);
  // Block behind a highlighted word: from a bit above the capitals (more with an accented capital)
  // to below the descenders.
  const blockTop = (word: string) => m.capTop - blockRoom(word, uppercase, 0.13);
  const blockBottom = uppercase ? m.baseline + 0.13 : m.descBottom + 0.02;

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
        {layout.lines.map((line, li) => (
          <div key={li} style={{ display: "flex", gap: layout.space, height: LINE * size, alignItems: "center" }}>
            {line.items.map((i) => {
              const t = startAt(i);
              const group = groups[i];
              const hl = group >= 0;
              const p = pop(frame, fps, t, { damping: 11, stiffness: 210, mass: 0.6 });
              const appear = progress(frame, t, 3, EASE.out);
              const out = progress(frame, outAt(i), outDur, EASE.in);
              const blockColor = accentAt(palette, group);
              const blockIn = progress(frame, t - 1, 9, EASE.snap);
              const blockScale = frame < outStart ? blockIn : 1 - progress(frame, outAt(i) - 2, outDur, EASE.snap);
              const tilt = hl ? (group % 2 === 0 ? -2 : 1.6) : 0;
              return (
                <div
                  key={i}
                  style={{
                    position: "relative",
                    width: layout.widths[i],
                    height: LINE * size,
                    transform: `rotate(${tilt}deg)`,
                  }}
                >
                  {hl && (
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: blockTop(words[i]) * size,
                        height: (blockBottom - blockTop(words[i])) * size,
                        backgroundColor: blockColor,
                        transform: `scaleX(${blockScale})`,
                        transformOrigin: frame < outStart ? "left center" : "right center",
                      }}
                    />
                  )}
                  <div
                    style={{
                      ...fontStyle(font, size),
                      position: "absolute",
                      left: hl ? PAD_X * size : 0,
                      top: 0,
                      lineHeight: `${LINE * size}px`,
                      color: hl ? onColor(palette, blockColor) : palette.ink,
                      opacity: appear * (1 - out),
                      transform: `translateY(${((1 - p) * 0.42 - out * 0.32) * size}px) scale(${0.5 + 0.5 * p - out * 0.12})`,
                      transformOrigin: "50% 70%",
                    }}
                  >
                    {words[i]}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {words.map((_, i) => (
        <Sfx key={i} name="pop" at={startAt(i)} volume={groups[i] >= 0 ? 0.7 : 0.28} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

export const wordPopEntry = defineEntry<WordPopProps>({
  id: "txt-word-pop",
  category: "text",
  title: "Palabras que saltan",
  description:
    "Una frase que aparece palabra por palabra con un salto (escala y subida). Las palabras clave caen sobre un bloque de color. Ideal para remarcar una idea o un gancho al inicio de un video.",
  component: WordPop,
  defaultProps: {
    text: "Hacé videos que se sientan premium",
    highlight: ["videos", "premium"],
    perWord: 5,
    font: "display",
    uppercase: true,
    sound: true,
  },
  propsDoc: {
    text: "La frase. Usá \\n para forzar un salto de línea. El tamaño se ajusta solo para que entre.",
    highlight: "Palabras o frases que van sobre un bloque de acento (sin importar mayúsculas, tildes ni signos).",
    perWord: "Cuadros entre una palabra y la siguiente (5 = 6 palabras por segundo).",
    font: "Tipografía: display (Unbounded, ancha) o condensed (Anton, tipo afiche).",
    uppercase: "Si el texto va en mayúsculas.",
    sound: "Si suena un «pop» con cada palabra (más fuerte en las resaltadas).",
  },
  durationInFrames: 120,
  stillFrame: 60,
  palette: "lima-negro",
  sounds: ["pop"],
  tags: ["palabras", "kinetic", "gancho", "resaltado", "frase"],
  tips: [
    "Funciona mejor con frases cortas (3 a 8 palabras). Para textos largos usá txt-typewriter o txt-captions.",
    "Resaltá una o dos palabras como mucho: si todo está resaltado, nada se destaca.",
    "Bajá perWord a 3 para un ritmo frenético o subilo a 8 para una lectura pausada.",
  ],
});
