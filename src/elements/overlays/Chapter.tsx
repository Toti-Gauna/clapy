import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, textWidth100, useFontsReady } from "../text/_shared";
import { fitText } from "./_shared";

export type ChapterProps = {
  /** Big number ("02", "3", "IV"...). Empty to hide it. */
  number: string;
  /** Small text over the title ("Capítulo", "Parte"...). */
  kicker: string;
  title: string;
  sound: boolean;
};

const NUM = fontSpec("condensed", true, { tracking: 0 });
const TITLE = fontSpec("display", false, { weight: 800, tracking: -0.02 });
const KICK = fontSpec("mono", true, { weight: 700, tracking: 0.18 });

/** Rises out of its own mask (`t` 0 → 1 in, `o` 0 → 1 out). */
function Rise({ children, t, o, pad = 0.1, style }: { children: ReactNode; t: number; o: number; pad?: number; style?: CSSProperties }) {
  return (
    <div style={{ overflow: "hidden", paddingBottom: `${pad}em`, marginBottom: `${-pad}em`, ...style }}>
      <div style={{ transform: `translateY(${(1 - t + o) * 112}%)` }}>{children}</div>
    </div>
  );
}

/**
 * Chapter card: a band slides in from the left (with a second band offset behind it), the big
 * number rises, then the kicker and the title. It leaves the same way it came.
 */
export function ChapterCard({ number, kicker, title, sound }: ChapterProps) {
  const frame = useCurrentFrame();
  const { u, ut, width, safe, box, palette, durationInFrames, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const out = durationInFrames - 26;
  const p = (start: number, dur: number, ease = EASE.out) => progress(frame, start, dur, ease);

  const numSize = (isPortrait ? 170 : isSquare ? 190 : 210) * ut;
  const numText = String(number ?? "").trim();
  const numW = numText ? (textWidth100(numText, NUM, ready) * numSize) / 100 : 0;
  const numH = numSize * 0.9;
  const kickSize = 24 * ut;
  const kickH = kickSize * 1.5;
  const gapX = 34 * u;
  const rule = 5 * u;
  const padY = 42 * u;
  const padR = 70 * u;
  const side = numText ? numW + gapX * 2 + rule : 0;
  // The band hugs its content in landscape; in portrait it spans the whole width.
  const titleMax = Math.max(160 * u, isPortrait ? box.width - side : Math.min(box.width * 0.56, box.width - side - padR));
  const t = fitText(title, TITLE, { maxWidth: titleMax, maxSize: (isPortrait ? 60 : 66) * ut, maxLines: 2 }, ready);
  const lineH = 1.1;
  const kickW = kicker ? Math.min((textWidth100(kicker, KICK, ready) * kickSize) / 100, titleMax) : 0;
  const textW = Math.max(t.width, kickW);
  const textH = (kicker ? kickH + 8 * u : 0) + t.lines.length * t.size * lineH;

  const bandW = isPortrait ? width : Math.min(width - safe.right * 0.5, box.x + side + textW + padR);
  const bandH = padY * 2 + Math.max(numText ? numH : 0, textH);
  const bandBottom = safe.bottom + (isPortrait ? 40 : 64) * u;
  // A second band in the other color leads the way in and trails on the way out.
  const backColor = palette.kind === "duo" ? palette.paper : accentAt(palette, 0);

  const back = p(0, 16, EASE.snap) * (1 - p(out + 9, 14, EASE.in));
  const front = p(5, 18, EASE.snap) * (1 - p(out + 4, 14, EASE.in));
  const textOut = p(out - 4, 10, EASE.in);
  const numIn = p(11, 20);
  const ruleIn = p(14, 16) * (1 - p(out - 2, 8, EASE.in));
  const kickIn = p(16, 16) * (1 - textOut);

  const bandStyle = (color: string, e: number): CSSProperties => ({
    position: "absolute",
    left: 0,
    bottom: bandBottom,
    width: bandW,
    height: bandH,
    backgroundColor: color,
    transform: `translateX(${-(1 - e) * 102}%)`,
  });

  return (
    <AbsoluteFill>
      <div style={bandStyle(backColor, back)} />
      <div style={{ ...bandStyle(palette.ink, front), overflow: "hidden" }}>
        <div style={{ position: "absolute", left: box.x, top: padY, bottom: padY, display: "flex", alignItems: "center", gap: gapX }}>
          {numText && (
            <Rise t={numIn} o={textOut} pad={0} style={{ height: numH, flexShrink: 0 }}>
              <div style={{ ...fontStyle(NUM, numSize), lineHeight: 0.9, color: palette.paper }}>{numText}</div>
            </Rise>
          )}
          {numText && (
            <div
              style={{
                width: rule,
                height: Math.min(numH, textH) * 0.92,
                backgroundColor: alpha(palette.paper, 0.4),
                transform: `scaleY(${ruleIn})`,
                flexShrink: 0,
              }}
            />
          )}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            {kicker && (
              <div
                style={{
                  ...fontStyle(KICK, kickSize),
                  lineHeight: `${kickH}px`,
                  height: kickH,
                  marginBottom: 8 * u,
                  color: alpha(palette.paper, 0.72),
                  maxWidth: kickW + 2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  clipPath: `inset(0 ${(1 - kickIn) * 100}% 0 0)`,
                  transform: `translateX(${(1 - kickIn) * -24 * u}px)`,
                }}
              >
                {kicker}
              </div>
            )}
            {t.lines.map((line, i) => (
              <Rise key={i} t={p(18 + i * 4, 18)} o={textOut}>
                <div style={{ ...fontStyle(TITLE, t.size), lineHeight: lineH, color: palette.paper }}>{line}</div>
              </Rise>
            ))}
          </div>
        </div>
      </div>
      <Sfx name="whoosh" at={0} volume={0.5} enabled={sound} />
      <Sfx name="swoosh" at={out + 4} volume={0.35} enabled={sound} />
    </AbsoluteFill>
  );
}

function ChapterDemo(props: ChapterProps) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <ChapterCard {...props} />
    </AbsoluteFill>
  );
}

export const chapterEntry = defineEntry<ChapterProps>({
  id: "ov-chapter",
  category: "overlays",
  title: "Rótulo de capítulo",
  description:
    "Dos franjas barren desde la izquierda (la segunda tapa a la primera), sube el número grande y después el título. Para separar partes de un video largo sin cortar la imagen.",
  component: ChapterDemo,
  defaultProps: { number: "02", kicker: "Capítulo", title: "Cómo planear el rodaje", sound: true },
  propsDoc: {
    number: "Número grande (02, 3, IV...). Vacío para no mostrarlo.",
    kicker: "Texto chico sobre el título (Capítulo, Parte, Paso...). Vacío para no mostrarlo.",
    title: "Nombre del capítulo. Usa hasta dos líneas; si es más largo, se achica.",
    sound: "Si suena al entrar y al salir.",
  },
  durationInFrames: 120,
  stillFrame: 56,
  palette: "naranja-tinta",
  sounds: ["whoosh", "swoosh"],
  tags: ["capítulo", "sección", "rótulo", "parte", "separador"],
  tips: [
    "Dejalo 3 a 4 segundos: lo justo para leer el título sin frenar el ritmo.",
    "Títulos cortos (2 a 5 palabras) lucen más; el número ya da la idea de orden.",
    "Usá el mismo rótulo en todos los capítulos del video para que se sienta como una serie.",
  ],
});
