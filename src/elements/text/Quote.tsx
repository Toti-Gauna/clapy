import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, textWidth100, tokenize, useFontsReady, useWordLayout } from "./_shared";

export type QuoteProps = {
  quote: string;
  author: string;
  /** Second line under the author (role, book, date). */
  role: string;
  sound: boolean;
};

const LINE = 1.24;
const AUTHOR_FONT = fontSpec("ui", false, { weight: 800, tracking: 0 });
const ROLE_FONT = fontSpec("mono", true, { weight: 400, tracking: 0.16 });

/** One opening quote mark ("66" shape) in a 60×100 box: a dot and a tail flicked up. */
function QuoteMarks({ size, color, frame, start, exit }: { size: number; color: string; frame: number; start: number; exit: number }) {
  return (
    <svg width={size * 1.16} height={size} viewBox="0 0 116 100" style={{ overflow: "visible", display: "block" }}>
      {[0, 1].map((k) => {
        const t = start + k * 5;
        const dot = progress(frame, t, 12, EASE.back);
        const tail = progress(frame, t + 4, 12, EASE.out);
        const gone = progress(frame, exit + k * 3, 12, EASE.in);
        const x = k * 58;
        return (
          <g key={k} transform={`translate(${x} 0)`} opacity={1 - gone}>
            <path
              d="M 21 66 C 12 38, 22 18, 50 8"
              fill="none"
              stroke={color}
              strokeWidth={17}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - tail}
              opacity={tail > 0.01 ? 1 : 0}
            />
            <circle cx={29} cy={70} r={22 * dot * (1 - gone * 0.6)} fill={color} />
          </g>
        );
      })}
    </svg>
  );
}

/** A quote card: big quote marks draw in, the quote reveals line by line, then the author. */
export function Quote({ quote, author, role, sound }: QuoteProps) {
  const frame = useCurrentFrame();
  const { box, u, ut, palette, font: fonts, durationInFrames, isPortrait, isSquare } = useClapy();
  const { words, breaks } = tokenize(quote);
  const font = fontSpec("display", false, { weight: 500, tracking: -0.015 });
  const marksH = (isPortrait ? 130 : 150) * u;
  const authorH = 120 * ut;
  const width = box.width * (isPortrait ? 1 : isSquare ? 0.9 : 0.74);
  const layout = useWordLayout({
    words,
    breaks,
    font,
    maxWidth: width,
    maxHeight: box.height * 0.92 - marksH - authorH - 80 * u,
    lineHeight: LINE,
    maxSize: 100 * ut,
    balance: true,
  });
  const { size, lines } = layout;
  const blockW = Math.max(width * 0.6, ...lines.map((l) => l.width));
  const lineAt = (i: number) => 14 + i * 5;
  const authorAt = lineAt(lines.length) + 6;
  const outStart = durationInFrames - 24;
  const accent = accentAt(palette, 0);
  const mask = 0.28;

  // Author and role shrink a little to fit the block before they get cut with "…".
  const ready = useFontsReady();
  const attribW = blockW - 64 * u - 26 * u;
  const fitScale = (text: string, f: typeof AUTHOR_FONT, px: number) =>
    Math.min(1, Math.max(0.7, (attribW * 0.97) / Math.max(1, (textWidth100(text, f, ready) * px) / 100 + 2)));
  const authorSize = 40 * ut * fitScale(String(author ?? ""), AUTHOR_FONT, 40 * ut);
  const roleSize = 24 * ut * fitScale(String(role ?? ""), ROLE_FONT, 24 * ut);
  const authorIn = progress(frame, authorAt, 18, EASE.out);
  const authorOut = progress(frame, outStart + 8, 12, EASE.in);
  const rule = progress(frame, authorAt - 2, 14, EASE.snap) * (1 - progress(frame, outStart + 6, 12, EASE.snap));

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: box.x + (box.width - blockW) / 2,
          top: box.y,
          width: blockW,
          height: box.height,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={{ height: marksH, marginBottom: 26 * u, marginLeft: -0.06 * marksH }}>
          <QuoteMarks size={marksH} color={accent} frame={frame} start={2} exit={outStart} />
        </div>
        {lines.map((line, li) => {
          const rise = progress(frame, lineAt(li), 20, EASE.out);
          const leave = progress(frame, outStart + li * 2, 14, EASE.in);
          const text = line.items.map((i) => words[i]).join(" ");
          return (
            <div key={li} style={{ height: (LINE + 2 * mask) * size, margin: `${-mask * size}px 0`, overflow: "hidden", padding: `${mask * size}px 0` }}>
              <div
                style={{
                  ...fontStyle(font, size),
                  lineHeight: `${LINE * size}px`,
                  color: palette.ink,
                  transform: `translateY(${((1 - rise) * 1.5 - leave * 1.5) * LINE * size}px)`,
                }}
              >
                {text}
              </div>
            </div>
          );
        })}
        <div style={{ display: "flex", alignItems: "center", gap: 26 * u, marginTop: 44 * u }}>
          <div style={{ width: 64 * u, height: 6 * u, backgroundColor: accent, transform: `scaleX(${rule})`, transformOrigin: "left", flexShrink: 0 }} />
          <div style={{ overflow: "hidden", minWidth: 0 }}>
            <div style={{ transform: `translateY(${(1 - authorIn + authorOut) * 110}%)` }}>
              <div
                style={{
                  fontFamily: fonts.ui,
                  fontWeight: 800,
                  fontSize: authorSize,
                  lineHeight: 1.25,
                  color: palette.ink,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {author}
              </div>
              {role && (
                <div
                  style={{
                    fontFamily: fonts.mono,
                    fontWeight: 400,
                    fontSize: roleSize,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    lineHeight: 1.5,
                    color: alpha(palette.ink, 0.7),
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {role}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Sfx name="swish-up" at={2} volume={0.45} enabled={sound} />
      <Sfx name="tick" at={authorAt} volume={0.5} enabled={sound} />
    </AbsoluteFill>
  );
}

export const quoteEntry = defineEntry<QuoteProps>({
  id: "txt-quote",
  category: "text",
  title: "Cita",
  description:
    "Una tarjeta de cita: las comillas grandes se dibujan, la frase aparece línea por línea y al final entra el autor. Para testimonios, frases célebres o una idea que querés que quede.",
  component: Quote,
  defaultProps: {
    quote: "Lo simple, bien hecho, siempre se ve caro.",
    author: "Martina Sol",
    role: "Directora creativa",
    sound: true,
  },
  propsDoc: {
    quote: "La frase, sin comillas (se dibujan solas). Usá \\n para forzar un salto de línea.",
    author: "Nombre de quien la dijo.",
    role: "Línea chica debajo del autor: cargo, libro o fecha. Vacío para no mostrarla.",
    sound: "Si suena un barrido suave al entrar y un tick con el autor.",
  },
  durationInFrames: 150,
  stillFrame: 100,
  palette: "violeta-crema",
  sounds: ["swish-up", "tick"],
  tags: ["cita", "testimonio", "frase", "comillas", "editorial"],
  tips: [
    "Las citas cortas pegan más: hasta 15 palabras se leen cómodas en 4 o 5 segundos.",
    "Dejala en pantalla un segundo extra por cada línea: la gente lee más lento de lo que creés.",
    "Combina con bg- de fondo suave y con una transición lenta; evitá efectos ruidosos alrededor.",
  ],
});
