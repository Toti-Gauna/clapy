import { AbsoluteFill, interpolateColors, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, tokenize, useWordLayout } from "./_shared";

export type LettersScatterProps = {
  text: string;
  /** Changes where the letters come from and go to. */
  seed: number;
  /** How far the letters start, 0.3 (close) to 1.5 (from outside the frame). */
  spread: number;
  font: "display" | "condensed";
  sound: boolean;
};

const LINE = 1.12;
const ASSEMBLE = 46;

/** Letters fly in from scattered spots and angles, assemble into the text, hold and scatter away. */
export function LettersScatter({ text, seed, spread, font: fontName, sound }: LettersScatterProps) {
  const frame = useCurrentFrame();
  const { box, ut, vmax, palette, durationInFrames, isPortrait, isSquare } = useClapy();
  const { words, breaks } = tokenize(text);
  const font = fontSpec(fontName, true);
  const layout = useWordLayout({
    words,
    breaks,
    font,
    maxWidth: box.width * (isPortrait ? 0.94 : isSquare ? 0.88 : 0.82),
    maxHeight: box.height * 0.8,
    lineHeight: LINE,
    maxSize: (fontName === "condensed" ? 240 : 170) * ut,
    balance: true,
  });
  const { size, space } = layout;
  const reach = Math.max(0.2, spread) * vmax * 0.55;
  const outStart = durationInFrames - 32;
  const settle = progress(frame, ASSEMBLE - 2, 4, EASE.out) - progress(frame, ASSEMBLE + 2, 12, EASE.out);

  let j = -1;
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
          <div key={li} style={{ display: "flex", gap: space * 1.6, height: LINE * size, alignItems: "center" }}>
            {line.items.map((wi) => (
              <div key={wi} style={{ display: "flex", ...fontStyle(font, size), lineHeight: `${LINE * size}px` }}>
                {[...words[wi].toUpperCase()].map((ch, ci) => {
                  j++;
                  const r = (k: string) => random(`${seed}-${j}-${k}`);
                  const a1 = r("a") * Math.PI * 2;
                  const d1 = (0.45 + 0.55 * r("d")) * reach;
                  const a2 = a1 + (r("b") - 0.5) * 2.2;
                  const d2 = (0.55 + 0.6 * r("e")) * reach;
                  const delay = r("t") * 14;
                  const inP = progress(frame, 2 + delay, 28, EASE.out);
                  const spin = progress(frame, 2 + delay, 32, EASE.back);
                  const outP = progress(frame, outStart + r("u") * 10, 20, EASE.in);
                  const rot0 = (r("r") - 0.5) * 420;
                  const rot2 = (r("s") - 0.5) * 360;
                  const sc0 = 0.35 + r("z") * 1.5;
                  const x = Math.cos(a1) * d1 * (1 - inP) + Math.cos(a2) * d2 * outP;
                  const y = Math.sin(a1) * d1 * 0.75 * (1 - inP) + Math.sin(a2) * d2 * 0.75 * outP;
                  const rot = rot0 * (1 - spin) + rot2 * outP;
                  const scale = (sc0 + (1 - sc0) * inP) * (1 + 0.06 * settle) * (1 - 0.45 * outP);
                  const accent = accentAt(palette, j);
                  const color =
                    outP > 0
                      ? interpolateColors(outP, [0, 0.5], [palette.ink, accent])
                      : interpolateColors(inP, [0.55, 1], [accent, palette.ink]);
                  return (
                    <span
                      key={ci}
                      style={{
                        display: "inline-block",
                        color,
                        opacity: progress(frame, 2 + delay, 7, EASE.out) * (1 - progress(frame, outStart + 8 + r("u") * 10, 12, EASE.in)),
                        transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`,
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
      <Sfx name="whoosh-reverse" at={0} volume={0.55} enabled={sound} />
      <Sfx name="impact" at={ASSEMBLE - 2} volume={0.55} enabled={sound} />
      <Sfx name="whoosh" at={outStart} volume={0.6} enabled={sound} />
    </AbsoluteFill>
  );
}

export const lettersScatterEntry = defineEntry<LettersScatterProps>({
  id: "txt-letters-scatter",
  category: "text",
  title: "Letras dispersas",
  description:
    "Las letras llegan volando desde posiciones y ángulos al azar (siempre los mismos), se arman en la palabra, quedan quietas y se vuelven a dispersar. Para títulos con energía o la idea de «poner orden».",
  component: LettersScatter,
  defaultProps: {
    text: "Del caos al orden",
    seed: 7,
    spread: 1,
    font: "display",
    sound: true,
  },
  propsDoc: {
    text: "El texto (va en mayúsculas). Usá \\n para forzar un salto de línea.",
    seed: "Semilla: cambiala para obtener otro reparto de letras. El mismo número da siempre el mismo resultado.",
    spread: "Qué tan lejos arrancan y terminan las letras: 0,3 cerca, 1 normal, 1,5 desde fuera del cuadro.",
    font: "Tipografía: display (Unbounded) o condensed (Anton).",
    sound: "Si suena un whoosh al juntarse, un impacto al armarse y otro whoosh al dispersarse.",
  },
  durationInFrames: 120,
  stillFrame: 64,
  palette: "cinetica",
  sounds: ["whoosh-reverse", "impact", "whoosh"],
  tags: ["letras", "dispersión", "kinetic", "título", "partículas"],
  tips: [
    "Textos de 1 a 4 palabras: con muchas letras el vuelo se vuelve ruido.",
    "En paletas de varios colores las letras vuelan con los acentos y aterrizan en tinta.",
    "Probá varias semillas hasta encontrar el reparto que más te guste; después queda fijo.",
  ],
});
