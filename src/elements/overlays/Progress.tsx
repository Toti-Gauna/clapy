import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, onColor, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, textWidth100, useFontsReady } from "../text/_shared";
import { LINE } from "./_shared";

export type ProgressChapter = {
  title: string;
  /** Second (counted from the start of the element) where the chapter begins. */
  at: number;
};

export type ProgressProps = {
  chapters: ProgressChapter[];
  position: "top" | "bottom";
  /** Shows the current chapter in a label next to the bar. */
  label: boolean;
  sound: boolean;
};

const TITLE = fontSpec("ui", false, { weight: 800, tracking: -0.01 });
const NUM = fontSpec("mono", false, { weight: 700, tracking: 0.02 });

/**
 * Progress bar split into chapters: it fills over the whole duration of the element, the current
 * chapter's segment gets thicker and a label follows it with the chapter's number and name.
 */
export function ProgressBar({ chapters, position, label, sound }: ProgressProps) {
  const frame = useCurrentFrame();
  const { fps, u, ut, box, palette, durationInFrames } = useClapy();
  const ready = useFontsReady();
  const total = Math.max(2, durationInFrames);
  const top = position === "top";

  // Chapters sorted by start; the first one always starts at 0.
  const segs = (chapters ?? [])
    .filter((c) => c && Number.isFinite(Number(c.at)))
    .map((c) => ({ title: String(c.title ?? ""), start: Math.max(0, Math.round(Number(c.at) * fps)) }))
    .filter((c) => c.start < total - 1)
    .sort((a, b) => a.start - b.start);
  if (segs.length === 0) segs.push({ title: "", start: 0 });
  segs[0] = { ...segs[0], start: 0 };
  const n = segs.length;
  const ends = segs.map((s, i) => (i + 1 < n ? segs[i + 1].start : total));
  let current = 0;
  segs.forEach((s, i) => {
    if (frame >= s.start) current = i;
  });

  const barH = 12 * u;
  const activeH = 22 * u;
  const gap = 8 * u;
  const x0 = box.x;
  const W = box.width;
  const xAt = (f: number) => x0 + (Math.max(0, Math.min(total, f)) / total) * W;
  const barY = top ? box.y + activeH / 2 : box.y + box.height - activeH / 2;
  const colorOf = (i: number) => (palette.kind === "multi" ? accentAt(palette, i) : palette.ink);

  const out = total - 16;
  const wipeIn = progress(frame, 0, 22, EASE.out);
  const wipeOut = progress(frame, out + 2, 14, EASE.in);
  const knob = progress(frame, 8, 14, EASE.back) * (1 - progress(frame, out, 10, EASE.in));
  const knobX = Math.max(x0, Math.min(x0 + W, xAt(frame)));
  const sinceChange = current > 0 ? frame - segs[current].start : 99;
  const ring = sinceChange >= 0 && sinceChange < 16 ? sinceChange / 16 : -1;

  // Label: number chip + chapter name, aligned with the start of the current segment.
  const labelSize = 28 * ut;
  const numSize = 22 * ut;
  const labelH = 58 * ut;
  const inset = 6 * ut;
  const chipH = labelH - inset * 2;
  const chipW = (textWidth100("00", NUM, ready) * numSize) / 100 + 26 * ut;
  const padR = 22 * ut;
  const titleGap = 14 * ut;
  const titleW = (i: number) => (segs[i].title ? Math.min((textWidth100(segs[i].title, TITLE, ready) * labelSize) / 100, W * 0.7) : 0);
  const widthOf = (i: number) => inset + chipW + (segs[i].title ? titleGap + titleW(i) + padR : inset);
  const xOf = (i: number) => Math.max(x0, Math.min(x0 + W - widthOf(i), xAt(segs[i].start)));
  const k = current > 0 ? progress(frame, segs[current].start, 16, EASE.inOut) : 1;
  const prev = Math.max(0, current - 1);
  const pillX = mix(xOf(prev), xOf(current), k);
  const pillW = mix(widthOf(prev), widthOf(current), k);
  const labelIn = progress(frame, 10, 16, EASE.back);
  const labelOut = progress(frame, out - 6, 12, EASE.in);
  const labelGap = 16 * u;

  const content = (i: number, shift: number): ReactNode => (
    <div
      key={i}
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        gap: titleGap,
        paddingLeft: inset,
        transform: `translateY(${shift * 110}%)`,
      }}
    >
      <div
        style={{
          ...fontStyle(NUM, numSize),
          width: chipW,
          height: chipH,
          flexShrink: 0,
          borderRadius: chipH / 2,
          backgroundColor: colorOf(i),
          color: onColor(palette, colorOf(i)),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {String(i + 1).padStart(2, "0")}
      </div>
      {segs[i].title && (
        <div style={{ ...fontStyle(TITLE, labelSize), ...LINE, color: palette.ink, maxWidth: titleW(i) + 2 }}>{segs[i].title}</div>
      )}
    </div>
  );

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - wipeIn) * 100}% 0 ${wipeOut * 100}%)` }}>
        {segs.map((s, i) => {
          const left = xAt(s.start) + (i > 0 ? gap / 2 : 0);
          const right = xAt(ends[i]) - (i < n - 1 ? gap / 2 : 0);
          const fill = Math.max(0, Math.min(1, (frame - s.start) / Math.max(1, ends[i] - s.start)));
          const act =
            i === current
              ? progress(frame, s.start, 12, EASE.back)
              : i === current - 1
                ? 1 - progress(frame, segs[current].start, 10, EASE.out)
                : 0;
          const h = mix(barH, activeH, act);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left,
                width: Math.max(0, right - left),
                top: barY - h / 2,
                height: h,
                borderRadius: h / 2,
                backgroundColor: alpha(palette.paper, 0.6),
                overflow: "hidden",
              }}
            >
              <div style={{ width: "100%", height: "100%", backgroundColor: colorOf(i), transform: `scaleX(${fill})`, transformOrigin: "left" }} />
            </div>
          );
        })}
      </div>
      {ring >= 0 && (
        <div
          style={{
            position: "absolute",
            left: knobX - 22 * u,
            top: barY - 22 * u,
            width: 44 * u,
            height: 44 * u,
            borderRadius: "50%",
            border: `${4 * u * (1 - ring)}px solid ${colorOf(current)}`,
            transform: `scale(${1 + ring * 1.6})`,
            opacity: 1 - ring,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          left: knobX - 15 * u,
          top: barY - 15 * u,
          width: 30 * u,
          height: 30 * u,
          borderRadius: "50%",
          backgroundColor: palette.ink,
          border: `${5 * u}px solid ${palette.paper}`,
          transform: `scale(${knob})`,
        }}
      />
      {label && (
        <div
          style={{
            position: "absolute",
            left: pillX,
            width: pillW,
            height: labelH,
            ...(top ? { top: barY + activeH / 2 + labelGap } : { top: barY - activeH / 2 - labelGap - labelH }),
            borderRadius: labelH / 2,
            backgroundColor: palette.paper,
            border: `${Math.max(1, 2 * u)}px solid ${alpha(palette.ink, 0.18)}`,
            overflow: "hidden",
            transform: `translateY(${(top ? -1 : 1) * labelOut * 30 * u}px) scale(${0.6 + 0.4 * labelIn})`,
            transformOrigin: top ? "left top" : "left bottom",
            opacity: Math.min(1, labelIn * 2) * (1 - labelOut),
          }}
        >
          {k < 1 && content(prev, -k)}
          {content(current, 1 - k)}
        </div>
      )}
      <Sfx name="swoosh" at={0} volume={0.3} enabled={sound} />
      {segs.slice(1).map((s, i) => (
        <Sfx key={i} name="tick" at={s.start} volume={0.55} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

function ProgressDemo(props: ProgressProps) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <ProgressBar {...props} />
    </AbsoluteFill>
  );
}

export const progressEntry = defineEntry<ProgressProps>({
  id: "ov-progress",
  category: "overlays",
  title: "Barra de progreso con capítulos",
  description:
    "Una barra que se llena durante todo el video, partida en capítulos: el tramo actual se engrosa y una etiqueta lo sigue con el número y el nombre del capítulo. Arriba o abajo, dentro de la zona segura.",
  component: ProgressDemo,
  defaultProps: {
    chapters: [
      { title: "Intro", at: 0 },
      { title: "El problema", at: 1.1 },
      { title: "La solución", at: 2.4 },
      { title: "Resultados", at: 3.6 },
    ],
    position: "bottom",
    label: true,
    sound: true,
  },
  propsDoc: {
    chapters:
      "Lista de capítulos { title, at }: at es el segundo en que empieza cada uno, contado desde el inicio del elemento. El primero siempre arranca en 0.",
    position: "top (arriba) o bottom (abajo). La barra ocupa todo el ancho de la zona segura.",
    label: "Si muestra la etiqueta con el número y el nombre del capítulo actual.",
    sound: "Si suena un tic en cada cambio de capítulo.",
  },
  durationInFrames: 150,
  stillFrame: 100,
  palette: "cian-negro",
  sounds: ["swoosh", "tick"],
  tags: ["progreso", "capítulos", "barra", "timeline", "youtube"],
  tips: [
    "Poné el elemento durante todo el video (en una Sequence del largo total): la barra se llena con la duración del elemento.",
    "Con 3 a 6 capítulos se lee mejor; más que eso y los tramos quedan muy cortos.",
    "En verticales usá position bottom: queda arriba de la zona de botones de la app.",
  ],
});
