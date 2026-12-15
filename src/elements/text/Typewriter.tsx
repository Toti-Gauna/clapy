import { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, lineMetrics, tokenize, useWordLayout, type FontName } from "./_shared";

export type TypewriterProps = {
  /** Text to type. "\n" starts a new line. */
  text: string;
  /** Characters per second. */
  cps: number;
  font: "mono" | "ui" | "display";
  cursor: "bloque" | "linea";
  /** Fixed text before the first line, already written (for example "> "). */
  prompt: string;
  sound: boolean;
};

const LINE = 1.32;
const START = 8;

type Glyph = { ch: string; t: number };

/** Types a text character by character with a natural rhythm and a blinking cursor. */
export function Typewriter({ text, cps, font: fontName, cursor, prompt, sound }: TypewriterProps) {
  const frame = useCurrentFrame();
  const { box, ut, fps, palette, durationInFrames, isPortrait, isSquare } = useClapy();
  const font = fontSpec(fontName as FontName, false, {
    weight: fontName === "mono" ? 700 : fontName === "ui" ? 600 : 500,
    tracking: fontName === "mono" ? -0.01 : -0.015,
  });
  const promptText = prompt ?? "";
  const { words, breaks } = tokenize(text);
  const allWords = promptText.trim() ? [promptText.trim(), ...words] : words;
  const allBreaks = promptText.trim() ? [false, ...breaks] : breaks;
  const offset = allWords.length - words.length;
  const layout = useWordLayout({
    words: allWords,
    breaks: allBreaks,
    font,
    maxWidth: box.width * (isPortrait ? 1 : isSquare ? 0.9 : 0.78),
    maxHeight: box.height * 0.78,
    lineHeight: LINE,
    maxSize: (fontName === "display" ? 84 : 96) * ut,
    noWrapMin: (fontName === "display" ? 84 : 96) * ut * 0.5,
  });
  const { size, lines } = layout;
  const base = fps / Math.max(1, cps);

  // Every character with the frame it gets typed (deterministic, human-like rhythm).
  const typed = useMemo(() => {
    let t = START;
    let k = 0;
    return lines.map((line, li) => {
      const glyphs: Glyph[] = [];
      line.items.forEach((wi, n) => {
        if (wi < offset) return;
        const chars = [...allWords[wi]];
        const isLastWord = n === line.items.length - 1;
        [...chars, ...(isLastWord ? [] : [" "])].forEach((ch) => {
          glyphs.push({ ch, t });
          const jitter = 0.45 + 0.95 * random(`tw-${k++}`);
          let d = base * jitter;
          if (/[.!?…]/.test(ch)) d += base * 6;
          else if (/[,;:]/.test(ch)) d += base * 3;
          t += d;
        });
      });
      const lineEnd = t;
      const next = lines[li + 1];
      // A real line break ("\n") gets a pause; a line that only wraps does not.
      if (next && allBreaks[next.items[0]]) t += base * 4;
      return { glyphs, lineEnd };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(lines), base, offset, text]);

  const all = typed.flatMap((l) => l.glyphs);
  const done = all.filter((g) => g.t <= frame);
  const lastTyped = done.length ? done[done.length - 1].t : 0;
  // The cursor sits on the last line that has started.
  let cursorLine = 0;
  typed.forEach((l, li) => {
    const pause = allBreaks[lines[li].items[0]] ? base * 3 : 0;
    if (li > 0 && frame >= typed[li - 1].lineEnd + pause) cursorLine = li;
  });
  const idle = frame - lastTyped;
  const blink = idle < 10 ? 1 : 0.5 + 0.5 * Math.cos(((idle - 10) / 32) * Math.PI * 2);
  const cursorOn = Math.min(1, Math.max(0, (blink - 0.25) * 2.5));

  const outDur = 14;
  const outStart = durationInFrames - outDur - 6;
  const blockW = lines.length ? Math.max(...lines.map((l) => l.width)) : 0;
  const m = lineMetrics(font.family, LINE);
  const cursorColor = accentAt(palette, 0);
  const promptColor = accentAt(palette, 1);

  // Type sounds: one per character (no spaces), at most one every 2 frames.
  const sounds: Array<{ at: number; v: number }> = [];
  let last = -10;
  all.forEach((g, i) => {
    if (g.ch === " " || g.t - last < 2) return;
    last = g.t;
    sounds.push({ at: g.t, v: 0.22 + 0.2 * random(`tws-${i}`) });
  });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: box.x + (box.width - blockW) / 2,
          top: box.y + (box.height - lines.length * LINE * size) / 2,
          width: blockW + size,
        }}
      >
        {lines.map((line, li) => {
          const out = progress(frame, outStart + li * 2, outDur, EASE.in);
          const glyphs = typed[li].glyphs.filter((g) => g.t <= frame);
          const hasPrompt = offset > 0 && line.items[0] === 0;
          return (
            <div
              key={li}
              style={{
                ...fontStyle(font, size),
                height: LINE * size,
                lineHeight: `${LINE * size}px`,
                color: palette.ink,
                display: "flex",
                alignItems: "flex-start",
                opacity: 1 - out,
                transform: `translateY(${-out * 0.5 * size}px)`,
              }}
            >
              {hasPrompt && <span style={{ color: promptColor }}>{allWords[0] + " "}</span>}
              <span>{glyphs.map((g) => g.ch).join("")}</span>
              {li === cursorLine && (
                <span
                  style={{
                    position: "relative",
                    width: 0,
                    height: LINE * size,
                    opacity: cursorOn * (1 - out),
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      left: cursor === "linea" ? 0.04 * size : 0.02 * size,
                      top: (m.capTop - 0.08) * size,
                      width: cursor === "linea" ? Math.max(2, 0.085 * size) : 0.56 * size,
                      height: (m.baseline - m.capTop + 0.16) * size,
                      backgroundColor: cursorColor,
                    }}
                  />
                </span>
              )}
            </div>
          );
        })}
      </div>
      {sounds.map((s, i) => (
        <Sfx key={i} name="type" at={s.at} volume={s.v} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

export const typewriterEntry = defineEntry<TypewriterProps>({
  id: "txt-typewriter",
  category: "text",
  title: "Máquina de escribir",
  description:
    "Un texto que se escribe letra por letra con ritmo humano (pausas en comas y puntos) y un cursor que parpadea. Sirve para ideas, guiones, prompts o mensajes de terminal.",
  component: Typewriter,
  defaultProps: {
    text: "Escribí una idea.\nClaude la convierte\nen un video.",
    cps: 16,
    font: "mono",
    cursor: "bloque",
    prompt: "",
    sound: true,
  },
  propsDoc: {
    text: "El texto. Usá \\n para cada línea nueva; las líneas largas se cortan solas.",
    cps: "Velocidad en caracteres por segundo (12 = pausado, 25 = rápido).",
    font: "Tipografía: mono (JetBrains Mono, tipo terminal), ui (Inter) o display (Unbounded).",
    cursor: "Forma del cursor: bloque (lleno) o linea (fina).",
    prompt: "Texto fijo antes de la primera línea, ya escrito y en color de acento (por ejemplo «>»). Vacío para no usarlo.",
    sound: "Si suena el tecleo con cada letra.",
  },
  durationInFrames: 150,
  stillFrame: 112,
  palette: "cian-negro",
  sounds: ["type"],
  tags: ["máquina de escribir", "terminal", "tipeo", "cursor", "prompt"],
  tips: [
    "Calculá el tiempo: un texto de 60 letras a 16 cps tarda unos 4 segundos, más las pausas de la puntuación.",
    "Con font mono y prompt «>» parece una terminal; con display queda como un titular que se escribe en vivo.",
    "Dejá al menos un segundo al final para que el cursor parpadee y se lea la frase completa.",
  ],
});
