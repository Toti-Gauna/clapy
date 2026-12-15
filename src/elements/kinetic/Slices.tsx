import { useMemo, type ReactElement } from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, mix, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, lineMetrics, tokenize, useFontsReady } from "../text/_shared";
import { accentRise, beatLen, clamp, fitCaption, fitWordLines, hump, readableAccent, shake, wobble } from "./_shared";

export type SlicesProps = {
  text: string;
  /** Small line under the word (empty to hide it). */
  subtitle: string;
  /** Horizontal strips the word is cut into (3 to 5). */
  slices: number;
  bpm: number;
  sound: boolean;
};

const FONT = fontSpec("condensed", true, { tracking: 0.01 });
const SUB = fontSpec("mono", true, { tracking: 0.14 });
/** Line pitch for two-line words, in em. */
const PITCH = 1.0;
/** Line pitch of a subtitle that wraps, in em. */
const SUB_LH = 1.3;

/**
 * A huge word cut into horizontal strips: they shoot in from alternating sides, stop almost
 * aligned and, on the beat, snap together with a hit. Then one strip twitches now and then.
 */
export function Slices({ text, subtitle, slices, bpm, sound }: SlicesProps) {
  const frame = useCurrentFrame();
  const { width, box, u, ut, fps, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const words = tokenize(text).words.map((w) => w.toUpperCase());
  const sub = String(subtitle ?? "").trim();
  const N = clamp(Math.round(slices) || 4, 3, 5);
  const m = lineMetrics(FONT.family, 1);
  const caption = useMemo(() => fitCaption(sub, SUB, ready, box.width * 0.96, 34 * ut), [sub, ready, box.width, ut]);
  const subSize = caption.size;
  const subLines = caption.lines;
  const subRoom = sub ? (1.4 + 1.2 * subLines.length) * subSize : 0;

  const { size, lines } = useMemo(
    () =>
      fitWordLines(words, FONT, ready, {
        width: box.width * (isPortrait ? 0.98 : 0.94),
        height: (box.height - subRoom) * (isPortrait ? 0.62 : 0.7),
        max: 620 * ut,
        lineHeight: PITCH,
        maxLines: isPortrait ? 3 : 2,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(words), ready, box.width, box.height, isPortrait, ut, subRoom],
  );
  const rise = accentRise(lines[0] ?? "");
  const capBlock = ((lines.length - 1) * PITCH + m.cap + rise) * size;
  const groupH = capBlock + subRoom;
  const top = box.y + (box.height - groupH) / 2 + rise * size; // cap top of the first line
  const cx = box.x + box.width / 2;

  // Timeline.
  const beat = beatLen(bpm, fps);
  const T0 = 3;
  const SLIDE = 13;
  const EACH = 2;
  const LOCK = Math.round(T0 + 2 * beat);
  const SNAP = 4;
  const OUT = durationInFrames - 18;
  const lock = progress(frame, LOCK - SNAP, SNAP, EASE.snap);
  const hit = shake(frame, [{ at: LOCK, amp: 12 * u }], "kin-slices", 2.5);
  const punch = 1 + 0.035 * Math.max(0, wobble(frame - LOCK, 1, 3, 0.8));
  const gap = 0.05 * size * (1 - lock);

  const multi = palette.kind === "multi";
  const ink = palette.ink;
  const toInk = progress(frame, LOCK, 8, EASE.out);
  const wordW = box.width * 0.9;

  // Every two beats after the lock one strip twitches sideways and snaps back.
  const twitchAt = (k: number) => {
    let x = 0;
    for (let b = 2; LOCK + b * beat < OUT - 4; b += 2) {
      const at = LOCK + b * beat;
      if ((b / 2) % N === k % N) x += (b % 4 === 0 ? 1 : -1) * 0.018 * wordW * hump(frame, at - 1, 7);
    }
    return x;
  };

  const strips: ReactElement[] = [];
  const seams: ReactElement[] = [];
  lines.forEach((line, li) => {
    const lineTop = top + li * PITCH * size - m.capTop * size; // top of the line box
    for (let k = 0; k < N; k++) {
      const idx = li * N + k;
      const dir = idx % 2 === 0 ? -1 : 1;
      const y0 = k === 0 ? -0.6 : m.capTop + (k / N) * m.cap;
      const y1 = k === N - 1 ? 1.9 : m.capTop + ((k + 1) / N) * m.cap;
      const start = T0 + idx * EACH;
      const inT = progress(frame, start, SLIDE, EASE.out);
      const outT = progress(frame, OUT + idx * EACH * 0.6, 12, EASE.in);
      const residual = dir * -1 * 0.045 * wordW * (1 - k / (N + 1)) * (1 - lock);
      const offX = (1 - inT) * dir * (width + wordW) * 0.75 + residual + twitchAt(idx) + outT * -dir * (width + wordW) * 0.75;
      const offY = (k - (N - 1) / 2) * gap;
      const moving = Math.abs(offX) > 2;
      const color = multi ? interpolateColors(toInk, [0, 1], [readableAccent(palette, idx), ink]) : ink;
      // Each strip reaches 1px into the one above so no hairline seam shows once they line up.
      const clip = `inset(${y0 * size - (k > 0 ? 1 : 0)}px -60% ${(1.3 - y1) * size}px -60%)`;
      const copy = (dx: number, op: number, key: string) => (
        <div
          key={key}
          style={{
            ...fontStyle(FONT, size),
            position: "absolute",
            left: 0,
            top: 0,
            height: 1.3 * size,
            lineHeight: `${size}px`,
            color,
            opacity: op,
            clipPath: clip,
            transform: `translate(${cx + offX + dx}px, ${lineTop + offY}px) translateX(-50%)`,
          }}
        >
          {line}
        </div>
      );
      // A short smear behind a strip in flight.
      if (moving && frame < LOCK) {
        const v = offX - ((1 - progress(frame - 1.5, start, SLIDE, EASE.out)) * dir * (width + wordW) * 0.75 + residual);
        strips.push(copy(-v * 1.6, 0.18, `g${idx}`));
        strips.push(copy(-v * 0.8, 0.32, `h${idx}`));
      }
      strips.push(copy(0, 1, `s${idx}`));
      if (k > 0) {
        const seamY = lineTop + (m.capTop + (k / N) * m.cap) * size;
        const flash = progress(frame, LOCK, 12, EASE.out);
        if (frame >= LOCK - 1 && flash < 1) {
          seams.push(
            <div
              key={`m${idx}`}
              style={{
                position: "absolute",
                left: cx - wordW * 0.55,
                top: seamY - Math.max(2, 3 * u) / 2,
                width: wordW * 1.1,
                height: Math.max(2, 3 * u),
                background: multi ? readableAccent(palette, idx + 1) : palette.paper,
                transform: `scaleX(${1 - flash})`,
                opacity: 1 - flash * 0.5,
              }}
            />,
          );
        }
      }
    }
  });

  // Subtitle: rises out of a mask under the word after the lock.
  const subIn = progress(frame, LOCK + beat / 2, 12, EASE.out);
  const subOut = progress(frame, OUT - 6, 10, EASE.in);
  const subTop = top + ((lines.length - 1) * PITCH + m.cap) * size + 1.1 * subSize;
  const mSub = lineMetrics(SUB.family, 1);
  const subBoxH = (1.4 + SUB_LH * (subLines.length - 1)) * subSize;
  const ruleW = progress(frame, LOCK + beat / 2 - 2, 14, EASE.out) * (1 - subOut);

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translate(${hit.x}px, ${hit.y}px) rotate(${hit.r * 0.5}deg) scale(${punch})`,
          transformOrigin: `${cx}px ${top + capBlock / 2}px`,
        }}
      >
        {strips}
        {seams}
      </AbsoluteFill>
      {sub && (
        <>
          <div
            style={{
              position: "absolute",
              left: cx - (subSize * 2.2) / 2,
              top: subTop - 0.55 * subSize,
              width: subSize * 2.2,
              height: Math.max(2, 3 * u),
              background: multi ? readableAccent(palette, 0) : ink,
              transform: `scaleX(${ruleW})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: subTop - 0.1 * subSize,
              width,
              height: subBoxH,
              overflow: "hidden",
              clipPath: "inset(0 0 0 0)",
            }}
          >
            {subLines.map((line, i) => (
              <div
                key={i}
                style={{
                  ...fontStyle(SUB, subSize),
                  position: "absolute",
                  left: cx,
                  top: (0.35 - mSub.capTop + i * SUB_LH) * subSize + mix(subBoxH - 0.2 * subSize, 0, subIn) - subOut * subBoxH,
                  lineHeight: `${subSize}px`,
                  whiteSpace: "nowrap",
                  color: ink,
                  transform: "translateX(-50%)",
                  // Tracking also adds space after the last letter: shift back half of it.
                  marginLeft: ((SUB.tracking ?? 0) * subSize) / 2,
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </>
      )}
      <Sfx name="whoosh" at={T0} volume={0.35} enabled={sound} />
      <Sfx name="swoosh" at={T0 + 2 * EACH + 2} volume={0.25} enabled={sound} />
      <Sfx name="impact" at={LOCK} volume={0.55} enabled={sound} />
      {sub && <Sfx name="tick" at={Math.round(LOCK + beat / 2)} volume={0.3} enabled={sound} />}
      <Sfx name="whoosh-reverse" at={OUT - 2} volume={0.35} enabled={sound} />
    </AbsoluteFill>
  );
}

export const slicesEntry = defineEntry<SlicesProps>({
  id: "kin-slices",
  category: "kinetic",
  title: "Rebanadas",
  description:
    "Una palabra enorme cortada en tiras horizontales que entran disparadas desde lados alternados, frenan casi alineadas y en el pulso se juntan de golpe. Después, cada tanto, una tira da un tirón.",
  component: Slices,
  defaultProps: {
    text: "Precisión",
    subtitle: "Cada corte cuenta",
    slices: 4,
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    text: "La palabra (va en mayúsculas). Una o dos palabras; en vertical se apilan.",
    subtitle: "Renglón chico debajo, en mono. Dejalo vacío para ocultarlo.",
    slices: "En cuántas tiras se corta la palabra (de 3 a 5).",
    bpm: "Pulsos por minuto: las tiras se juntan en el segundo pulso y los tirones caen cada dos.",
    sound: "Si suenan el whoosh de entrada, el golpe al juntarse, un tic con el subtítulo y el whoosh de salida.",
  },
  durationInFrames: 120,
  stillFrame: 26,
  palette: "lima-negro",
  sounds: ["whoosh", "swoosh", "impact", "tick", "whoosh-reverse"],
  tags: ["cortes", "tiras", "slices", "golpe", "glitch", "título"],
  tips: [
    "Funciona mejor con una palabra de 5 a 10 letras: las tiras se leen como un solo bloque.",
    "Con 3 tiras el golpe es más contundente; con 5 se ve más mecánico.",
    "En paletas multicolor cada tira entra con un acento y se vuelve tinta al juntarse.",
  ],
});
