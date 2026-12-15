import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, matchHighlights, textWidth100, tokenize, useFontsReady } from "../text/_shared";
import { accentRise, beatLen, capMetrics, clamp, shake, wobble } from "./_shared";

export type WordSlamProps = {
  text: string;
  /** Words or phrases that land inverted, on a solid slab. */
  highlight: string[];
  bpm: number;
  sound: boolean;
};

/** Frames of the drop before each impact. */
const FALL = 4;
/** Padding of the slab behind a key word, in em. */
const PAD_X = 0.13;
const PAD_Y = 0.11;
const FIRST = 6;

type Placed = {
  word: string;
  size: number;
  /** Left of the text and top of its 1em line box, in px. */
  x: number;
  y: number;
  width: number;
  /** Baseline and top of the visible block (accents or slab included), in px. */
  baseline: number;
  top: number;
  key: boolean;
  slab: string;
};

/** One word per beat, filling the width: it drops, slams, crushes the one before and shakes the frame. */
export function WordSlam({ text, highlight, bpm, sound }: WordSlamProps) {
  const frame = useCurrentFrame();
  const { box, u, fps, palette, durationInFrames, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const font = fontSpec("condensed", true, { tracking: 0.004 });
  const m = capMetrics(font.family);
  const { words } = tokenize(text);
  const groups = matchHighlights(words, highlight);
  const beat = beatLen(bpm, fps);
  const impactAt = (i: number) => Math.round(FIRST + i * beat);
  const exitAt = durationInFrames - 11;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const capShare = isPortrait ? 0.5 : isSquare ? 0.6 : 0.7;

  const placed: Placed[] = words.map((word, i) => {
    const key = groups[i] >= 0;
    const w = textWidth100(word, font, ready) / 100;
    const rise = accentRise(word);
    const padX = key ? PAD_X : 0;
    const padY = key ? PAD_Y : 0;
    const blockEm = m.cap + rise + 2 * padY;
    const size = Math.min((box.width * 0.98) / (w + 2 * padX), (box.height * capShare) / blockEm);
    const capTop = cy - (blockEm * size) / 2 + (rise + padY) * size;
    return {
      word,
      size,
      x: cx - (w * size) / 2,
      y: capTop - m.capTop * size,
      width: w * size,
      baseline: capTop + m.cap * size,
      top: capTop - (rise + padY) * size,
      key,
      slab: accentAt(palette, Math.max(0, groups[i])),
    };
  });

  const n = placed.length;
  const live = placed.map((_, i) => impactAt(i) - FALL < exitAt);
  const impacts = placed.map((p, i) => ({ at: impactAt(i), amp: (p.key ? 24 : 13) * u })).filter((_, i) => live[i]);
  const sh = shake(frame, impacts, "kin-slam", 2.4);
  let cur = -1;
  placed.forEach((_, i) => {
    if (live[i] && frame >= impactAt(i) - FALL) cur = i;
  });
  // The last word to land lifts off at the end.
  const lift = progress(frame, exitAt, 9, EASE.in);

  /** Vertical drop (px, negative = above) and stretch (0–1) of word i at time `f`. */
  const dropAt = (i: number, f: number) => {
    const t = f - impactAt(i);
    if (t >= 0) return { y: 0, stretch: 0 };
    const k = clamp((t + FALL) / FALL);
    return { y: -(1 - k * k) * (placed[i].baseline + 60 * u), stretch: 1 - k * 0.5 };
  };

  /** Word i; `lag` > 0 draws a fainter copy a little behind in time (motion smear of the drop). */
  const renderWord = (i: number, lag = 0) => {
    const p = placed[i];
    const f = frame - lag;
    const t = f - impactAt(i);
    const drop = dropAt(i, f);
    // Squash on impact, a short elastic recovery and a slow push-in until the next word.
    const sq = t >= 0 ? wobble(t, 1, 2.3, 1.1) : 0;
    const push = 1 + 0.035 * progress(f, impactAt(i), beat * 1.6, EASE.out);
    let scaleY = (1 - 0.22 * sq + 0.16 * drop.stretch) * push;
    const scaleX = (1 + 0.07 * sq - 0.08 * drop.stretch) * push;
    // Crushed into the floor by the next word as it comes down on top of it.
    if (lag === 0 && i + 1 < n && live[i + 1] && frame >= impactAt(i + 1) - FALL) {
      const next = placed[i + 1];
      const nextBottom = next.baseline + (next.key ? PAD_Y * next.size : 0) + dropAt(i + 1, frame).y;
      scaleY *= clamp((p.baseline - nextBottom) / Math.max(1, p.baseline - p.top));
    }
    const isLast = i === cur;
    const liftY = isLast ? -lift * (p.baseline + 80 * u) : 0;
    const liftStretch = isLast ? 1 + 0.35 * lift : 1;
    const color = p.key ? onColor(palette, p.slab) : palette.ink;
    return (
      <div
        key={`${i}-${lag}`}
        style={{
          position: "absolute",
          left: p.x,
          top: p.y,
          width: p.width,
          height: p.size,
          opacity: lag > 0 ? 0.32 / lag : 1,
          transform: `translateY(${drop.y + liftY}px) scale(${scaleX}, ${scaleY * liftStretch})`,
          transformOrigin: `${p.width / 2}px ${p.baseline - p.y}px`,
        }}
      >
        {p.key && (
          <div
            style={{
              position: "absolute",
              left: -PAD_X * p.size,
              top: p.top - p.y,
              width: p.width + 2 * PAD_X * p.size,
              height: p.baseline - p.top + PAD_Y * p.size,
              backgroundColor: p.slab,
            }}
          />
        )}
        <div style={{ ...fontStyle(font, p.size), position: "absolute", left: 0, top: 0, lineHeight: `${p.size}px`, color }}>{p.word}</div>
      </div>
    );
  };

  const tick = 34 * u;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) rotate(${sh.r}deg)` }}>
        {cur > 0 && frame < impactAt(cur) && renderWord(cur - 1)}
        {cur >= 0 && frame < impactAt(cur) && [2, 1].map((g) => renderWord(cur, g))}
        {cur >= 0 && lift < 1 && renderWord(cur)}
      </AbsoluteFill>
      {/* Beat ticks: one per word, the one on screen lit and kicked by its impact. */}
      {n > 1 && cur >= 0 && (
        <div
          style={{
            position: "absolute",
            left: cx - (n * tick + (n - 1) * 10 * u) / 2,
            top: box.y + box.height - 8 * u,
            display: "flex",
            alignItems: "flex-end",
            gap: 10 * u,
            opacity: (1 - lift) * progress(frame, FIRST - FALL, 8),
          }}
        >
          {placed.map((p, i) => (
            <div
              key={i}
              style={{
                width: tick,
                height: 8 * u,
                backgroundColor: i === cur ? (p.key ? p.slab : palette.ink) : alpha(palette.ink, i < cur ? 0.55 : 0.2),
                transform: `scaleY(${i === cur ? 1 + 1.2 * Math.max(0, wobble(frame - impactAt(i), 1, 2.2, 1)) : 1})`,
                transformOrigin: "bottom",
              }}
            />
          ))}
        </div>
      )}
      {placed.map((p, i) =>
        live[i] ? <Sfx key={i} name={p.key ? "impact" : "hit"} at={impactAt(i)} volume={p.key ? 0.7 : 0.5} enabled={sound} /> : null,
      )}
      <Sfx name="whoosh" at={exitAt - 3} volume={0.4} enabled={sound} />
    </AbsoluteFill>
  );
}

export const wordSlamEntry = defineEntry<WordSlamProps>({
  id: "kin-word-slam",
  category: "kinetic",
  title: "Palabras que golpean",
  description:
    "Una palabra por pulso, a todo el ancho en tipografía condensada: cae, golpea, aplasta a la anterior y sacude el cuadro. Las palabras clave caen invertidas sobre un bloque. Para ganchos, drops y frases con música fuerte.",
  component: WordSlam,
  defaultProps: {
    text: "Cada palabra cae en el golpe",
    highlight: ["palabra", "golpe"],
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    text: "La frase. Cada palabra ocupa la pantalla durante un pulso; las cortas salen enormes y las largas se achican para entrar en el ancho.",
    highlight: "Palabras o frases que caen invertidas, sobre un bloque (sin importar mayúsculas, tildes ni signos).",
    bpm: "Pulsos por minuto de tu música: cada palabra cae en un pulso (120 = una cada medio segundo).",
    sound: "Si suena un golpe con cada palabra (más fuerte en las clave) y un whoosh al salir.",
  },
  durationInFrames: 120,
  stillFrame: 25,
  palette: "amarillo-negro",
  sounds: ["hit", "impact", "whoosh"],
  tags: ["palabras", "golpe", "beat", "ritmo", "condensada", "gancho"],
  tips: [
    "Poné el bpm de tu tema y arrancá el elemento justo en un pulso: cada palabra cae en el siguiente. Para la duración, calculá palabras × 1800 ÷ bpm cuadros y sumale 30 para el cierre.",
    "Frases de 4 a 8 palabras cortas. Las palabras de dos o tres letras salen gigantes y le dan ritmo al conjunto.",
    "Resaltá una o dos palabras: el bloque invertido marca el golpe fuerte de la frase.",
  ],
});
