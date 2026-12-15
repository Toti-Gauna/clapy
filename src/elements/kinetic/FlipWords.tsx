import { useMemo, type ReactElement } from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, progress, Sfx, useClapy } from "../../system";
import { fitSize, fontSpec, fontStyle, lineMetrics, textWidth100, useFontsReady } from "../text/_shared";
import { beatLen, clamp, readableAccent, readableCycle, wobble } from "./_shared";

export type FlipWordsProps = {
  /** Small label above the drum (empty to hide it). */
  label: string;
  words: string[];
  beatsPerWord: number;
  bpm: number;
  sound: boolean;
};

const FONT = fontSpec("ui", true, { tracking: -0.01 });
const LABEL = fontSpec("mono", true, { tracking: 0.16 });
/** Faces of the drum (45° per flip). */
const FACES = 8;
const STEP = 360 / FACES;
/** Flip: a quick turn that overshoots a little and clicks into place. */
const FLIP = 10;
const FLIP_EASE = Easing.bezier(0.5, 0, 0.3, 1.45);
/** Half the height of the visible drum (front face and the tilted faces around it), in faces. */
const DRUM = 1.24;

/** A drum of words that flips on the X axis on the beat, like a 3D rolodex. */
export function FlipWords({ label, words, beatsPerWord, bpm, sound }: FlipWordsProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, fps, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const list = (words ?? []).map((w) => String(w).trim().toUpperCase()).filter(Boolean);
  const items = list.length ? list : ["…"];
  const n = items.length;
  const lab = String(label ?? "").trim();
  const m = lineMetrics(FONT.family, 1);
  const mL = lineMetrics(LABEL.family, 1);
  // The label shrinks if it is long, so it always fits on one line.
  const labSize = lab ? fitSize(lab, LABEL, box.width * 0.96, 30 * ut, ready) : 30 * ut;
  const labRoom = 2.2 * labSize;

  // One size for every word: the widest fits the box and the visible drum (about 3.3 faces) fits in height.
  const size = useMemo(() => {
    const widest = Math.max(1, ...items.map((w) => textWidth100(w, FONT, ready))) / 100;
    const faceEm = m.cap + 0.62;
    return Math.min((box.width * (isPortrait ? 0.94 : 0.86)) / widest, (box.height - 2 * labRoom) / (2.6 * faceEm), 260 * ut);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(items), ready, box.width, box.height, isPortrait, ut, labRoom]);
  const h = size * (m.cap + 0.62);
  const R = h / (2 * Math.tan(Math.PI / FACES));
  const P = Math.max(box.height * 2.4, 7 * h);
  const W = box.width;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;

  // Timeline: a spin-in that lands on the first word, one flip every `beatsPerWord` beats, a spin-out.
  const beat = beatLen(bpm, fps);
  const per = clamp(Math.round(beatsPerWord) || 2, 1, 8);
  const INTRO = 16;
  const OUT = durationInFrames - 16;
  const every = Math.max(FLIP + 2, Math.min(per * beat, (OUT - INTRO - 8) / Math.max(1, n - 1 + 0.5)));
  const lands = items.map((_, k) => Math.round(INTRO + k * every));
  let pos = -3 + 3 * EASE.out(progress(frame, 0, INTRO + 2, EASE.linear));
  lands.slice(1).forEach((l) => {
    // The turn crosses the target right on the beat and settles after it.
    pos += FLIP_EASE(clamp((frame - (l - 0.55 * FLIP)) / FLIP));
  });
  pos += 3 * EASE.in(progress(frame, OUT, 14, EASE.linear));
  const current = clamp(Math.round(pos), 0, n - 1);
  const fade = progress(frame, 0, 8) * (1 - progress(frame, OUT + 6, 8, EASE.in));
  const lastLand = Math.max(-100, ...lands.filter((l) => l <= frame));
  const kick = Math.max(0, wobble(frame - lastLand, 1, 3, 0.9));

  const multi = palette.kind === "multi";
  const cycle = readableCycle(palette, 3);
  const colorOf = (j: number) => (multi ? cycle[(((j % n) + n) % n) % cycle.length] : palette.ink);

  const faces: Array<{ j: number; theta: number }> = [];
  for (let j = Math.floor(pos) - 2; j <= Math.ceil(pos) + 2; j++) {
    const theta = (pos - j) * STEP;
    if (Math.abs(theta) < 89) faces.push({ j, theta });
  }
  faces.sort((a, b) => Math.abs(b.theta) - Math.abs(a.theta));

  const faceEls: ReactElement[] = faces.map(({ j, theta }) => {
    const word = items[((j % n) + n) % n];
    const flat = Math.abs(theta) < 0.02;
    const shade = Math.pow(Math.cos((theta * Math.PI) / 180), 3);
    return (
      <div
        key={j}
        style={{
          position: "absolute",
          left: cx - W / 2,
          top: cy - h / 2,
          width: W,
          height: h,
          opacity: shade,
          backfaceVisibility: "hidden",
          // Flat faces stay 2D so the word at rest is drawn crisp.
          transform: flat ? undefined : `perspective(${P}px) translateZ(${-R}px) rotateX(${theta}deg) translateZ(${R}px)`,
        }}
      >
        <div
          style={{
            ...fontStyle(FONT, size),
            position: "absolute",
            left: 0,
            width: W,
            top: h / 2 - (m.capTop + m.cap / 2) * size,
            lineHeight: `${size}px`,
            textAlign: "center",
            color: colorOf(j),
          }}
        >
          {word}
        </div>
      </div>
    );
  });

  // Slot: hairlines with little pointers above and below the front face, a counter and the label.
  const lineW = Math.max(1, 2 * u);
  const slotIn = progress(frame, 2, 14, EASE.out) * (1 - progress(frame, OUT + 2, 10, EASE.in));
  const slotHalf = (W / 2) * slotIn * (1 + 0.012 * kick);
  const notch = 0.09 * h;
  const ink = palette.ink;
  const counter = `${String(current + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
  const counterSize = 22 * ut;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: fade }}>{faceEls}</AbsoluteFill>
      <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {[-1, 1].map((sgn) => {
          const y = cy + sgn * (h / 2 + 0.06 * h);
          return (
            <g key={sgn} opacity={slotIn}>
              <line x1={cx - slotHalf} x2={cx + slotHalf} y1={y} y2={y} stroke={alpha(ink, 0.55)} strokeWidth={lineW} />
              {[-1, 1].map((side) => (
                <path
                  key={side}
                  d={`M ${cx + side * slotHalf} ${y} L ${cx + side * (slotHalf - 1.2 * notch)} ${y} L ${cx + side * slotHalf} ${y - sgn * notch} Z`}
                  fill={alpha(ink, 0.8)}
                />
              ))}
            </g>
          );
        })}
      </svg>
      {lab && (
        <div
          style={{
            ...fontStyle(LABEL, labSize),
            position: "absolute",
            left: cx,
            top: cy - DRUM * h - 0.9 * labSize - mL.cap * labSize - mL.capTop * labSize,
            lineHeight: `${labSize}px`,
            whiteSpace: "nowrap",
            color: multi ? readableAccent(palette, 0, palette.paper, 4.5) : ink,
            opacity: slotIn,
            transform: "translateX(-50%)",
            marginLeft: ((LABEL.tracking ?? 0) * labSize) / 2,
          }}
        >
          {lab}
        </div>
      )}
      <div
        style={{
          ...fontStyle(LABEL, counterSize),
          position: "absolute",
          left: cx,
          top: cy + DRUM * h + 0.9 * labSize - mL.capTop * counterSize,
          lineHeight: `${counterSize}px`,
          color: alpha(ink, 0.7),
          opacity: slotIn,
          transform: "translateX(-50%)",
        }}
      >
        {counter}
      </div>
      <Sfx name="whoosh" at={0} volume={0.35} enabled={sound} />
      {lands.map((l, k) => (
        <Sfx key={k} name="click" at={l} volume={0.45} enabled={sound} />
      ))}
      <Sfx name="whoosh-reverse" at={OUT} volume={0.35} enabled={sound} />
    </AbsoluteFill>
  );
}

export const flipWordsEntry = defineEntry<FlipWordsProps>({
  id: "kin-flip-words",
  category: "kinetic",
  title: "Rolodex 3D",
  description:
    "Las palabras están en las caras de un tambor que gira sobre el eje X: en cada pulso da un giro con un clic, como un rolodex, y se ven las caras de arriba y de abajo en perspectiva. Tiene ranura, etiqueta y contador.",
  component: FlipWords,
  defaultProps: {
    label: "Hoy toca",
    words: ["Diseñar", "Animar", "Probar", "Lanzar"],
    beatsPerWord: 2,
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    label: "Texto chico arriba del tambor. Dejalo vacío para ocultarlo.",
    words: "Las palabras del tambor, en orden (van en mayúsculas). Todas comparten el tamaño de la más larga.",
    beatsPerWord: "Pulsos que se queda cada palabra antes del siguiente giro.",
    bpm: "Pulsos por minuto: cada giro hace clic justo en el pulso.",
    sound: "Si suenan el whoosh al entrar y salir y un clic en cada giro.",
  },
  durationInFrames: 150,
  stillFrame: 62,
  palette: "blanco-negro",
  sounds: ["whoosh", "click", "whoosh-reverse"],
  tags: ["rolodex", "3d", "tambor", "palabras", "giro", "lista"],
  tips: [
    "Palabras de largo parecido quedan mejor: el tamaño lo marca la más larga.",
    "Calculá la duración: palabras × pulsos por palabra × 1800 ÷ bpm cuadros, y sumale unos 40.",
    "Con 1 pulso por palabra queda una ruleta rápida; con 2 o más se lee cada una.",
  ],
});
