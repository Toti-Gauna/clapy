import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, textWidth100, useFontsReady } from "./_shared";

export type StackedTitleProps = {
  /** One entry per line of the stack. */
  lines: string[];
  label: string;
  /** Small index number ("01"). Empty to hide it. */
  index: string;
  /** Line drawn as an outline (0 = first; -1 = none). */
  outline: number;
  align: "left" | "center";
  sound: boolean;
};

/** Line pitch of the stack, in em: Anton capitals almost touching. */
const PITCH = 0.94;
/** Extra room above each line for accents (Ñ, É), in em. */
const HEAD = 0.24;
const LABEL_FONT = fontSpec("mono", true, { weight: 700, tracking: 0.2 });
const INDEX_FONT = fontSpec("mono", true, { weight: 700, tracking: 0.06 });

/** Editorial stacked title: every line fills the same width and slides up out of its own mask. */
export function StackedTitle({ lines, label, index, outline, align, sound }: StackedTitleProps) {
  const frame = useCurrentFrame();
  const { box, u, ut, palette, font: fonts, durationInFrames, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const font = fontSpec("condensed", true, { tracking: 0.005 });
  const list = (lines ?? []).map((l) => String(l)).filter((l) => l.trim().length > 0);
  const headerH = 56 * ut;
  const stackW = box.width * (isPortrait ? 1 : isSquare ? 0.84 : 0.6);

  // Accented capitals (Ñ, Á...) rise above the cap height: give the first line room under the header.
  const accented = /[ÁÉÍÓÚÑÜÀÈÌÒÙÂÊÎÔÛÄËÏÖÇ]/.test((list[0] ?? "").toUpperCase());
  const sizes = useMemo(() => {
    const raw = list.map((l) => {
      const w = textWidth100(l, font, ready);
      return Math.min(stackW * 0.62, w > 0 ? (stackW / w) * 100 : stackW * 0.62);
    });
    const total = raw.reduce((s, v) => s + v * PITCH, 0);
    const room = box.height * 0.9 - headerH - 40 * u - (accented ? 0.2 * (raw[0] ?? 0) : 0);
    const k = total > room ? room / total : 1;
    return raw.map((v) => v * k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(list), stackW, ready, box.height, headerH, accented]);

  const width = Math.max(...sizes.map((s, i) => (textWidth100(list[i], font, ready) * s) / 100), 0);
  const blockW = Math.min(stackW, Math.max(width, stackW * 0.5));
  const left = align === "center" ? box.x + (box.width - blockW) / 2 : box.x + (isPortrait ? 0 : box.width * 0.04);
  const lineAt = (i: number) => 8 + i * 5;
  const outStart = durationInFrames - 22;
  const head = progress(frame, 0, 16, EASE.out);
  const headOut = progress(frame, outStart - 6, 10, EASE.in);
  const rule = progress(frame, 4, 18, EASE.snap) * (1 - progress(frame, outStart - 8, 12, EASE.snap));
  const indexBg = accentAt(palette, 0);
  // Header: the label shrinks a little to fit beside the index and a short rule (and is cut with "…" past that).
  const headSize = 27 * ut;
  const headGap = 20 * ut;
  const minRule = 48 * ut;
  const indexW = index ? (textWidth100(index, INDEX_FONT, ready) * headSize) / 100 + 28 * ut : 0;
  const labelRoom = Math.max(0, blockW - (index ? indexW + headGap : 0) - minRule - headGap);
  const labelNatural = (textWidth100(String(label ?? ""), LABEL_FONT, ready) * headSize) / 100;
  const labelSize = headSize * Math.min(1, Math.max(0.62, (labelRoom * 0.97) / Math.max(1, labelNatural)));

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left,
          top: box.y,
          width: blockW,
          height: box.height,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: align === "center" ? "center" : "flex-start",
        }}
      >
        <div
          style={{
            width: blockW,
            height: headerH,
            display: "flex",
            alignItems: "center",
            gap: headGap,
            marginBottom: 28 * u + (accented ? 0.2 * (sizes[0] ?? 0) : 0),
            opacity: 1 - headOut,
            fontFamily: fonts.mono,
            fontWeight: 700,
            fontSize: headSize,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: palette.ink,
          }}
        >
          {index && (
            <div
              style={{
                height: headerH * 0.78,
                padding: `0 ${14 * ut}px`,
                display: "flex",
                alignItems: "center",
                backgroundColor: indexBg,
                color: onColor(palette, indexBg),
                letterSpacing: "0.06em",
                transform: `scale(${progress(frame, 0, 14, EASE.back)})`,
                flexShrink: 0,
              }}
            >
              {index}
            </div>
          )}
          <div
            style={{
              flex: 1,
              minWidth: minRule,
              height: Math.max(2, 3 * u),
              backgroundColor: alpha(palette.ink, 0.9),
              transform: `scaleX(${rule})`,
              transformOrigin: "left",
            }}
          />
          <div style={{ overflow: "hidden", flexShrink: 1, minWidth: 0, maxWidth: labelRoom, fontSize: labelSize, letterSpacing: "0.2em" }}>
            <div
              style={{
                transform: `translateY(${(1 - head) * 110}%)`,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {label}
            </div>
          </div>
        </div>
        {list.map((line, i) => {
          const s = sizes[i];
          const rise = progress(frame, lineAt(i), 20, EASE.out);
          const leave = progress(frame, outStart + i * 3, 14, EASE.in);
          const isOutline = i === outline;
          const y = (1 - rise) * (PITCH + HEAD) - leave * (PITCH + HEAD);
          const skew = (1 - rise) * 7 - leave * 4;
          return (
            <div
              key={i}
              style={{
                height: (PITCH + HEAD) * s,
                marginTop: -HEAD * s,
                paddingTop: HEAD * s,
                overflow: "hidden",
                width: blockW,
                display: "flex",
                justifyContent: align === "center" ? "center" : "flex-start",
              }}
            >
              <div
                style={{
                  ...fontStyle(font, s),
                  lineHeight: `${PITCH * s}px`,
                  height: PITCH * s,
                  color: isOutline ? "transparent" : palette.ink,
                  WebkitTextStroke: isOutline ? `${Math.max(2 * u, s * 0.014)}px ${accentAt(palette, 1)}` : undefined,
                  transform: `translateY(${y * s}px) skewY(${skew}deg)`,
                  transformOrigin: "left bottom",
                }}
              >
                {line}
              </div>
            </div>
          );
        })}
      </div>
      <Sfx name="whoosh" at={6} volume={0.45} enabled={sound} />
      {list.map((_, i) => (
        <Sfx key={i} name="tick" at={lineAt(i) + 4} volume={0.35} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

export const stackedTitleEntry = defineEntry<StackedTitleProps>({
  id: "txt-stacked-title",
  category: "text",
  title: "Título apilado",
  description:
    "Un título editorial en líneas apiladas que llenan el mismo ancho, cada una subiendo desde su propia máscara, con un número de índice y una etiqueta. Para portadas, capítulos y aperturas con mucha presencia.",
  component: StackedTitle,
  defaultProps: {
    lines: ["Diseño", "que se", "mueve"],
    label: "Capítulo uno",
    index: "01",
    outline: 1,
    align: "left",
    sound: true,
  },
  propsDoc: {
    lines: "Las líneas del título, una por elemento. Cada una se agranda o achica para llenar el mismo ancho.",
    label: "Etiqueta chica arriba, en mayúsculas (sección, capítulo, fecha).",
    index: "Número de índice en el recuadro («01»). Vacío para ocultarlo.",
    outline: "Qué línea va solo en contorno (0 es la primera). -1 para ninguna.",
    align: "Alineación del bloque: left (a la izquierda del área segura) o center.",
    sound: "Si suena un whoosh al entrar y un tick por línea.",
  },
  durationInFrames: 120,
  stillFrame: 70,
  palette: "naranja-tinta",
  sounds: ["whoosh", "tick"],
  tags: ["título", "editorial", "apilado", "tipografía", "portada"],
  tips: [
    "Tres líneas de 1 a 2 palabras dan el mejor bloque; las líneas cortas crecen y las largas se achican.",
    "Alterná largos: una línea corta entre dos largas crea un ritmo visual muy de revista.",
    "Usá outline en la línea menos importante (un «que», un «de») para que el peso quede en las palabras clave.",
  ],
});
