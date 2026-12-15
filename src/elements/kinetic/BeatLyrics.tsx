import { useMemo, type ReactElement } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, mix, onColor, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, lineMetrics, matchHighlights, textWidth100, tokenize, useFontsReady, type TextFont } from "../text/_shared";
import { accentRise, beatLen, clamp, readableAccent, rr } from "./_shared";

export type BeatLyricsProps = {
  /** One phrase per item; each one builds word by word and makes room for the next. */
  lines: string[];
  /** Words that go big on a block. */
  highlight: string[];
  /** Words that appear per beat (1, 2 or 4). */
  wordsPerBeat: number;
  bpm: number;
  sound: boolean;
};

type Role = "emph" | "cond" | "heavy" | "light" | "small";
const STYLE: Record<Role, { font: TextFont; mult: number }> = {
  emph: { font: fontSpec("condensed", true, { tracking: 0.01 }), mult: 1 },
  cond: { font: fontSpec("condensed", true, { tracking: 0.01 }), mult: 0.84 },
  heavy: { font: fontSpec("display", true, { tracking: -0.02 }), mult: 0.6 },
  light: { font: fontSpec("display", false, { weight: 500, tracking: -0.03 }), mult: 0.66 },
  small: { font: fontSpec("mono", true, { tracking: 0.04 }), mult: 0.2 },
};
const PAD_X = 0.1;
const PAD_Y = 0.09;
const ROW_GAP = 0.1;

/** Sizes in em of the base size: `w` includes the block padding, `rise` is the room above the capitals. */
type Word = { text: string; role: Role; w: number; cap: number; rise: number };
/** `x` is the left edge and `y` the top of the capitals. */
type Placed = Word & { x: number; y: number; size: number };
type Phrase = { words: Placed[]; width: number; height: number; base: number };

/** Lyric video: each phrase builds on the beat, word by word, mixing sizes, weights and a block. */
export function BeatLyrics({ lines, highlight, wordsPerBeat, bpm, sound }: BeatLyricsProps) {
  const frame = useCurrentFrame();
  const { box, ut, fps, palette, durationInFrames, isPortrait, isLandscape } = useClapy();
  const ready = useFontsReady();
  const phrases = (lines ?? []).map((l) => String(l).trim()).filter(Boolean);

  const layout = useMemo(() => {
    return phrases.map((phrase, p): Phrase & { align: number } => {
      const words = tokenize(phrase).words;
      const marks = matchHighlights(words, highlight ?? []);
      // Roles: highlighted words on a block, tiny words in small mono, the rest alternate styles.
      const roles: Role[] = words.map((w, i) => {
        if (marks[i] >= 0) return "emph";
        if ([...w].length <= 3 && i < words.length - 1) return "small";
        const r = rr(`kin-lyrics-${p}-${i}-${w}`);
        return r < 0.4 ? "cond" : r < 0.72 ? "heavy" : "light";
      });
      const measured: Word[] = words.map((w, i) => {
        const st = STYLE[roles[i]];
        const text = st.font.uppercase ? w.toUpperCase() : w;
        const emph = roles[i] === "emph";
        return {
          text,
          role: roles[i],
          w: (textWidth100(text, st.font, ready) / 100 + (emph ? 2 * PAD_X : 0)) * st.mult,
          cap: lineMetrics(st.font.family, 1).cap * st.mult,
          // A block reaches above the capitals (more with accents); plain words only for accents.
          rise: (emph ? Math.max(PAD_Y, accentRise(text) + 0.05) : accentRise(text, st.font.uppercase)) * st.mult,
        };
      });

      // Rows: one main word each, with the small words before it stacked in a little column.
      type Row = { smalls: Word[]; main: Word[] };
      let rows: Row[] = [];
      let pending: Word[] = [];
      measured.forEach((w) => {
        if (w.role === "small") pending.push(w);
        else {
          rows.push({ smalls: pending, main: [w] });
          pending = [];
        }
      });
      if (pending.length) rows.push({ smalls: pending, main: [] });
      const rowW = (r: Row) => {
        const col = r.smalls.length ? Math.max(...r.smalls.map((s) => s.w)) + 0.06 : 0;
        return col + r.main.reduce((a, w, i) => a + w.w + (i ? 0.16 : 0), 0);
      };
      // In landscape, short neighbours share a row as long as the block doesn't get wider.
      if (isLandscape && rows.length > 2) {
        const widest = Math.max(...rows.map(rowW));
        for (let i = 0; i < rows.length - 1; i++) {
          const a = rows[i];
          const b = rows[i + 1];
          const emph = [...a.main, ...b.main].some((w) => w.role === "emph");
          if (!emph && b.smalls.length === 0 && rowW(a) + 0.16 + rowW(b) <= widest) {
            rows = [...rows.slice(0, i), { smalls: a.smalls, main: [...a.main, ...b.main] }, ...rows.slice(i + 2)];
            i--;
          }
        }
      }

      // Place at base size 1 (em), then scale the block to fit the box.
      const placed: Placed[] = [];
      let y = 0;
      let width = 0;
      const SMALL_PITCH = STYLE.small.mult * 1.3;
      rows.forEach((r) => {
        const capH = Math.max(0.15, ...r.main.map((w) => w.cap));
        const above = Math.max(0, ...r.main.map((w) => w.rise));
        const below = Math.max(0, ...r.main.map((w) => (w.role === "emph" ? PAD_Y * STYLE.emph.mult : 0)));
        const capTop = y + above;
        let x = 0;
        // Small words: a column whose top lines up with the capitals of the row.
        r.smalls.forEach((sw, k) => placed.push({ ...sw, x, y: capTop + k * SMALL_PITCH, size: STYLE.small.mult }));
        if (r.smalls.length) x += Math.max(...r.smalls.map((sw) => sw.w)) + 0.06;
        r.main.forEach((w, k) => {
          if (k) x += 0.16;
          // Main words share the baseline of the row.
          placed.push({ ...w, x, y: capTop + capH - w.cap, size: STYLE[w.role].mult });
          x += w.w;
        });
        width = Math.max(width, x);
        const colH = r.smalls.length ? (r.smalls.length - 1) * SMALL_PITCH + STYLE.small.mult * 0.75 : 0;
        y = capTop + Math.max(capH + below, colH) + ROW_GAP;
      });
      const height = y - ROW_GAP;
      const maxW = box.width * (isPortrait ? 0.94 : 0.66);
      const maxH = box.height * (isPortrait ? 0.62 : 0.78);
      const base = Math.min(maxW / Math.max(0.1, width), maxH / Math.max(0.1, height), 420 * ut);
      return { words: placed, width, height, base, align: p % 3 };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(phrases), JSON.stringify(highlight), ready, box.width, box.height, isPortrait, isLandscape, ut]);

  // Timeline: words on beat subdivisions, a beat of rest at the end of each phrase.
  const beat0 = beatLen(bpm, fps);
  const per = [1, 2, 4].includes(Math.round(wordsPerBeat)) ? Math.round(wordsPerBeat) : 2;
  const beatsOf = layout.map((ph) => Math.ceil(ph.words.length / per) + 1);
  const totalBeats = beatsOf.reduce((a, b) => a + b, 0);
  const T0 = 4;
  const beat = Math.min(beat0, (durationInFrames - T0 - 14) / Math.max(1, totalBeats));
  const step = beat / per;
  const starts: number[] = [];
  beatsOf.reduce((acc, b, i) => {
    starts[i] = T0 + acc * beat;
    return acc + b;
  }, 0);

  const multi = palette.kind === "multi";
  const ink = palette.ink;
  const out: ReactElement[] = [];
  const sfx = layout.flatMap((ph, p) =>
    ph.words.map((w, i) => (
      <Sfx
        key={`s${p}-${i}`}
        name={w.role === "emph" ? "hit" : "tick"}
        at={Math.round(starts[p] + i * step)}
        volume={w.role === "emph" ? 0.45 : 0.28}
        enabled={sound}
      />
    )),
  );
  layout.forEach((ph, p) => {
    const start = starts[p];
    const end = p < layout.length - 1 ? starts[p + 1] : durationInFrames - 6;
    const exitAt = end - 6;
    if (frame < start - 2 || frame > end + 2) return;
    const s = ph.base;
    const bw = ph.width * s;
    const bh = ph.height * s;
    // Alternate where the phrase sits: left, right, centered (centered only in portrait).
    const align = isPortrait ? [0, 2, 1][ph.align] : ph.align;
    const bx = align === 0 ? box.x : align === 1 ? box.x + box.width - bw : box.x + (box.width - bw) / 2;
    const by = box.y + (box.height - bh) / 2 + [0, 0.06, -0.06][ph.align] * box.height * (isPortrait ? 0.5 : 1);
    const blockColor = multi ? accentAt(palette, p) : ink;
    // Small words need more contrast than big ones; a light word never repeats the block color.
    const smallColor = readableAccent(palette, p + 1, palette.paper, 4.5);
    const lightAccent = readableAccent(palette, p + 2, palette.paper, 3);
    const lightColor = lightAccent === blockColor ? ink : lightAccent;
    ph.words.forEach((w, i) => {
      const at = start + i * step;
      const inn = progress(frame, at - 1, 7, EASE.out);
      if (inn <= 0) return;
      const leave = progress(frame, exitAt + i * 0.7, 6, EASE.in);
      if (leave >= 1) return;
      const st = STYLE[w.role];
      const size = w.size * s;
      const m = lineMetrics(st.font.family, 1);
      const emph = w.role === "emph";
      // Blocks keep pulsing on every beat once they are in.
      const sinceBeat = (((frame - start) % beat) + beat) % beat;
      const pulse = emph && frame > at + beat / 2 ? 0.035 * Math.exp(-sinceBeat / 3) : 0;
      const scale = mix(1.22, 1, inn) * mix(1, 0.92, leave) * (1 + pulse);
      const dy = (1 - inn) * 0.12 * size - leave * 0.25 * size;
      const color = emph
        ? onColor(palette, blockColor)
        : w.role === "small" && multi
          ? smallColor
          : w.role === "light" && multi
            ? lightColor
            : ink;
      const wipe = emph ? progress(frame, at - 2, 6, EASE.out) : 1;
      out.push(
        <div
          key={`${p}-${i}`}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            opacity: clamp(inn * 2.5) * (1 - leave),
            transformOrigin: `${(w.w * s) / 2}px ${(w.cap * s) / 2}px`,
            transform: `translate(${bx + w.x * s}px, ${by + w.y * s + dy}px) scale(${scale})`,
          }}
        >
          {emph && (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: -w.rise * s,
                width: w.w * s,
                height: (w.rise + w.cap + PAD_Y * w.size) * s,
                background: blockColor,
                transformOrigin: "0 50%",
                transform: `scaleX(${wipe})`,
              }}
            />
          )}
          <div
            style={{
              ...fontStyle(st.font, size),
              position: "absolute",
              left: emph ? PAD_X * size : 0,
              top: -m.capTop * size,
              lineHeight: `${size}px`,
              color,
              clipPath: emph ? `inset(-50% ${(1 - wipe) * 100}% -50% -10%)` : undefined,
            }}
          >
            {w.text}
          </div>
        </div>,
      );
    });
  });

  return (
    <AbsoluteFill>
      {out}
      {sfx}
    </AbsoluteFill>
  );
}

export const beatLyricsEntry = defineEntry<BeatLyricsProps>({
  id: "kin-beat-lyrics",
  category: "kinetic",
  title: "Letra al ritmo",
  description:
    "Video de letra: cada frase se arma palabra por palabra en el pulso, mezclando tamaños, pesos y fuentes; las palabras clave caen grandes sobre un bloque. Cada frase se ubica distinto y le deja lugar a la siguiente.",
  component: BeatLyrics,
  defaultProps: {
    lines: ["Bajá la luz", "subí el ritmo", "que la noche brille"],
    highlight: ["ritmo", "brille"],
    wordsPerBeat: 2,
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    lines: "Las frases, una por renglón. Cada una se arma sola y se va antes de la siguiente.",
    highlight: "Palabras que caen grandes sobre un bloque de color (una por frase queda mejor).",
    wordsPerBeat: "Cuántas palabras entran por pulso: 1, 2 o 4.",
    bpm: "Pulsos por minuto de la canción: las palabras caen en el pulso y en sus mitades.",
    sound: "Si suena un tic con cada palabra y un golpe con las destacadas.",
  },
  durationInFrames: 165,
  stillFrame: 80,
  palette: "naranja-tinta",
  sounds: ["tick", "hit"],
  tags: ["letra", "lyrics", "canción", "ritmo", "música", "karaoke"],
  tips: [
    "Poné el bpm de tu canción y arrancá el elemento justo en un pulso: todo cae a tiempo.",
    "Cada frase dura sus palabras ÷ palabras por pulso, redondeado, más un pulso de respiro.",
    "Las palabras de hasta 3 letras (la, el, que) se apilan chiquitas al costado de la siguiente.",
  ],
});
