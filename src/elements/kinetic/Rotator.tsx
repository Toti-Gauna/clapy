import { useMemo } from "react";
import { AbsoluteFill, Easing, interpolateColors, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, onColor, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, textWidth100, useFontsReady } from "../text/_shared";
import { beatLen, capMetrics, clamp, MARKED } from "./_shared";

export type RotatorProps = {
  /** Fixed text before the rotating word. */
  prefix: string;
  /** Words that take turns in the box. */
  words: string[];
  /** Beats each word stays. */
  beatsPerWord: number;
  bpm: number;
  sound: boolean;
};

const FONT = fontSpec("display", false, { tracking: -0.02 });
/** Inner padding of the box, in em. */
const PAD = 0.3;
/** Space between the prefix and the box, in em. */
const GAP = 0.26;
/**
 * Box edges around the baseline, in em: above it (capitals, ascenders, accents) and below it
 * (descenders), from what the words actually have, the same for all of them.
 */
function boxRoom(all: string): { up: number; down: number } {
  const up = MARKED.test(all) ? 1.06 : /[A-ZÑbdfhklt0-9áéíóúñü¿¡?!]/.test(all) ? 0.93 : 0.8;
  const down = /[gjpqy,;]/.test(all) ? 0.33 : 0.2;
  return { up, down };
}
const SWAP = 10;
/** Swap curve: a quick start and a firm landing on the beat. */
const SWAP_EASE = Easing.bezier(0.72, 0, 0.18, 1);
const FIRST = 12;

/** A fixed prefix and a keyword that rotates on a vertical carousel inside a box that resizes to fit it. */
export function Rotator({ prefix, words, beatsPerWord, bpm, sound }: RotatorProps) {
  const frame = useCurrentFrame();
  const { box, u, fps, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const m = capMetrics(FONT.family);
  const list = (words ?? []).map((w) => String(w)).filter((w) => w.trim().length > 0);
  const items = list.length ? list : [" "];
  const pre = String(prefix ?? "");

  const metrics = useMemo(() => {
    const preW = pre.trim() ? textWidth100(pre, FONT, ready) / 100 : 0;
    const wordW = items.map((w) => textWidth100(w, FONT, ready) / 100);
    const boxW = wordW.map((w) => w + 2 * PAD);
    return { preW, wordW, boxW, maxBox: Math.max(...boxW) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pre, JSON.stringify(items), ready]);

  const { up: UP, down: DOWN } = boxRoom(items.join(" "));
  // Inline (prefix + box on one line) when it fits big enough; stacked otherwise (and in portrait).
  const boxH = UP + DOWN;
  const inlineW = metrics.preW + (metrics.preW ? GAP : 0) + metrics.maxBox;
  const inlineSize = Math.min(170 * u, (box.width * 0.94) / inlineW, (box.height * 0.5) / boxH);
  const stackGap = 0.22;
  const stackSize = Math.min(
    220 * u,
    (box.width * 0.96) / Math.max(metrics.preW, metrics.maxBox),
    (box.height * 0.8) / (boxH * (metrics.preW ? 2 : 1) + stackGap),
  );
  const stacked = metrics.preW > 0 && (isPortrait || inlineSize < stackSize * 0.62);
  const size = stacked ? stackSize : inlineSize;

  const beat = beatLen(bpm, fps);
  const per = Math.max(1, beatsPerWord) * beat;
  const n = items.length;
  const landAt = (i: number) => Math.round(FIRST + i * per);
  const outStart = durationInFrames - 16;
  // Current word and how far the swap to the next one has gone (0 → 1, landing on the beat).
  let cur = 0;
  for (let i = 1; i < n; i++) if (frame >= landAt(i) - SWAP && landAt(i) - SWAP < outStart) cur = i;
  const swap = cur > 0 ? progress(frame, landAt(cur) - SWAP, SWAP, SWAP_EASE) : 1;
  const prev = Math.max(0, cur - 1);

  const open = progress(frame, 6, 14, EASE.out);
  const close = progress(frame, outStart + 2, 12, EASE.in);
  const boxWEm = (cur > 0 ? mix(metrics.boxW[prev], metrics.boxW[cur], swap) : metrics.boxW[0]) * open * (1 - close);
  const boxW = boxWEm * size;
  const colorOf = (i: number) => (palette.kind === "multi" ? accentAt(palette, i) : palette.ink);
  const boxColor = cur > 0 ? interpolateColors(swap, [0, 1], [colorOf(prev), colorOf(cur)]) : colorOf(0);

  // Layout of the group, recentered every frame as the box changes width.
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const preW = metrics.preW * size;
  const gapPx = GAP * size;
  let preX: number;
  let boxX: number;
  let baseline: number;
  let preBaseline: number;
  if (stacked) {
    const total = (boxH * 2 + stackGap) * size;
    preBaseline = cy - total / 2 + UP * size;
    baseline = preBaseline + (DOWN + stackGap + UP) * size;
    preX = cx - preW / 2;
    boxX = cx - boxW / 2;
  } else {
    const groupW = preW + (preW ? gapPx : 0) + boxW;
    preX = cx - groupW / 2;
    boxX = preX + preW + (preW ? gapPx : 0);
    baseline = cy + ((UP - DOWN) / 2) * size;
    preBaseline = baseline;
  }
  const boxTop = baseline - UP * size;

  const preIn = progress(frame, 2, 16, EASE.out);
  const preOut = progress(frame, outStart + 4, 12, EASE.in);
  const word = (i: number, offset: number) => (
    <div
      key={i}
      style={{
        ...fontStyle(FONT, size),
        position: "absolute",
        left: PAD * size,
        top: baseline - boxTop - m.baseline * size + offset,
        lineHeight: `${size}px`,
        color: onColor(palette, colorOf(i)),
      }}
    >
      {items[i]}
    </div>
  );
  const pitch = boxH * size;
  const firstIn = progress(frame, FIRST - 8, 12, EASE.out);
  const lastOut = progress(frame, outStart, 12, EASE.in);
  // Timer line along the bottom of the box: fills while the word stays.
  const holdStart = landAt(cur);
  const holdEnd = cur + 1 < n ? landAt(cur + 1) - SWAP : outStart;
  const timer = clamp((frame - holdStart) / Math.max(1, holdEnd - holdStart));

  return (
    <AbsoluteFill>
      {metrics.preW > 0 && (
        <div
          style={{
            position: "absolute",
            left: preX,
            top: preBaseline - UP * size,
            width: preW + 0.1 * size,
            height: boxH * size,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              ...fontStyle(FONT, size),
              position: "absolute",
              left: 0,
              top: UP * size - m.baseline * size + (1 - preIn) * pitch + preOut * pitch,
              lineHeight: `${size}px`,
              color: palette.ink,
            }}
          >
            {pre}
          </div>
        </div>
      )}
      {boxW > 1 && (
        <div
          style={{
            position: "absolute",
            left: boxX,
            top: boxTop,
            width: boxW,
            height: pitch,
            overflow: "hidden",
            backgroundColor: boxColor,
          }}
        >
          {cur > 0 && swap < 1 && word(prev, -swap * pitch)}
          {word(cur, (cur > 0 ? (1 - swap) * pitch : (1 - firstIn) * pitch) - lastOut * pitch)}
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              width: "100%",
              height: Math.max(2, 5 * u),
              backgroundColor: alpha(onColor(palette, colorOf(cur)), 0.45),
              transform: `scaleX(${timer * (1 - lastOut)})`,
              transformOrigin: "left",
            }}
          />
        </div>
      )}
      <Sfx name="pop" at={8} volume={0.45} enabled={sound} />
      {items.map((_, i) =>
        i > 0 && landAt(i) - SWAP < outStart ? (
          <span key={i}>
            <Sfx name="swoosh" at={landAt(i) - SWAP - 2} volume={0.22} enabled={sound} />
            <Sfx name="click" at={landAt(i)} volume={0.5} enabled={sound} />
          </span>
        ) : null,
      )}
      <Sfx name="swoosh" at={outStart} volume={0.4} enabled={sound} />
    </AbsoluteFill>
  );
}

export const rotatorEntry = defineEntry<RotatorProps>({
  id: "kin-rotator",
  category: "kinetic",
  title: "Palabra que rota",
  description:
    "Un comienzo fijo y una palabra que va cambiando en un carrusel vertical dentro de una caja de color que se estira o se encoge para cada palabra. Para «Hacemos videos / marcas / ideas», listas de servicios o beneficios.",
  component: Rotator,
  defaultProps: {
    prefix: "Hacemos",
    words: ["videos", "marcas", "ideas", "ruido"],
    beatsPerWord: 2,
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    prefix: "Texto fijo antes de la palabra que rota. Vacío para mostrar solo la caja.",
    words: "Las palabras que se turnan en la caja, en orden. La última queda hasta el final.",
    beatsPerWord: "Pulsos que se queda cada palabra (2 = un segundo a 120 bpm).",
    bpm: "Pulsos por minuto: cada palabra nueva cae justo en un pulso.",
    sound: "Si suenan un pop al abrir la caja, un swoosh y un clic por cambio y un swoosh al cerrar.",
  },
  durationInFrames: 150,
  stillFrame: 60,
  palette: "azul-blanco",
  sounds: ["pop", "swoosh", "click"],
  tags: ["rotador", "carrusel", "palabra", "servicios", "lista", "caja"],
  tips: [
    "Palabras de largo parecido se ven más prolijas, pero la caja se adapta igual a una corta y a una larga.",
    "En horizontal el comienzo y la caja van en una línea y el conjunto se recentra con cada palabra; en vertical se apilan.",
    "Calculá la duración: palabras × beatsPerWord × 1800 ÷ bpm cuadros, más medio segundo al final.",
  ],
});
