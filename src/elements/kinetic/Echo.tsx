import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, mix, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, lineMetrics, tokenize, useFontsReady } from "../text/_shared";
import { beatLen, fitWordLines, HollowText, readableAccent, wobble } from "./_shared";

export type EchoProps = {
  text: string;
  /** Outlined copies trailing behind the word. */
  copies: number;
  bpm: number;
  sound: boolean;
};

const FONT = fontSpec("display", true, { tracking: -0.01 });
const LINE = 1.02;
/** Frames of delay between one echo and the next. */
const LAG = 1.7;
/** Frames each move takes (it lands on the beat). */
const MOVE = 11;

type Pose = { x: number; y: number; s: number; r: number };

/** A solid word leads and outlined copies follow it with a delay, like a slinky; on each landing the stack springs. */
export function Echo({ text, copies, bpm, sound }: EchoProps) {
  const frame = useCurrentFrame();
  const { box, u, fps, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const { words } = tokenize(text);
  const upper = words.map((w) => w.toUpperCase());
  const { size, lines } = useMemo(
    () =>
      fitWordLines(upper, FONT, ready, {
        width: box.width * (isPortrait ? 0.86 : 0.7),
        height: box.height * (isPortrait ? 0.4 : 0.48),
        max: 460 * u,
        lineHeight: LINE,
        maxLines: isPortrait ? 3 : 2,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(upper), ready, box.width, box.height, isPortrait, u],
  );
  const n = Math.max(1, Math.min(14, Math.round(copies)));
  const beat = beatLen(bpm, fps);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const hx = box.width / 2;
  const hy = box.height / 2;
  const blockH = lines.length * LINE * size;

  // Choreography: in from below, three moves on the beat, rest, and out through the top.
  const sx = isPortrait ? 0.07 : 0.17;
  const sy = isPortrait ? 0.24 : 0.22;
  const poses: Pose[] = [
    { x: 0, y: 1.3 + blockH / box.height, s: 0.9, r: 0 },
    { x: 0, y: 0, s: 1, r: 0 },
    { x: -sx, y: -sy, s: 0.9, r: -5 },
    { x: sx, y: sy, s: 0.9, r: 5 },
    { x: 0, y: 0, s: 1, r: 0 },
  ];
  const landAt = poses.map((_, k) => Math.round(8 + MOVE + (k - 1) * beat));
  const outStart = durationInFrames - 18;
  const exitPose: Pose = { x: 0, y: -1.3 - blockH / box.height, s: 1.05, r: 0 };

  const poseAt = (f: number): Pose => {
    let p = poses[0];
    for (let k = 1; k < poses.length; k++) {
      const t = progress(f, landAt[k] - MOVE, MOVE, EASE.inOut);
      if (t <= 0) break;
      const a = p;
      const b = poses[k];
      p = { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), s: mix(a.s, b.s, t), r: mix(a.r, b.r, t) };
    }
    const e = progress(f, outStart, 14, EASE.in);
    if (e > 0) p = { x: mix(p.x, exitPose.x, e), y: mix(p.y, exitPose.y, e), s: mix(p.s, exitPose.s, e), r: p.r };
    return p;
  };

  // The stack springs out after every landing and settles back into a tight extrusion.
  let lastLand = -1000;
  landAt.slice(1).forEach((l) => {
    if (frame >= l) lastLand = l;
  });
  const spring = 1 + 2.2 * Math.max(0, wobble(frame - lastLand, 1, 5, 0.42));
  const restStep = 0.045 * size;

  const multi = palette.kind === "multi";
  const stroke = Math.max(2, 0.012 * size);
  const baseline = lineMetrics(FONT.family, 1).baseline;
  const block = (
    pose: Pose,
    extra: { dx: number; dy: number },
    paint: { solid: string } | { hollow: string; stroke: number },
    key: string,
  ) => (
    <div
      key={key}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transform: `translate(${cx + pose.x * hx + extra.dx}px, ${cy + pose.y * hy + extra.dy}px) rotate(${pose.r}deg) scale(${pose.s})`,
      }}
    >
      {lines.map((line, li) => {
        const top = -blockH / 2 + li * LINE * size + ((LINE - 1) / 2) * size;
        if ("hollow" in paint) {
          return (
            <HollowText key={li} text={line} font={FONT} size={size} y={top + baseline * size} color={paint.hollow} stroke={paint.stroke} />
          );
        }
        return (
          <div
            key={li}
            style={{
              ...fontStyle(FONT, size),
              position: "absolute",
              left: 0,
              top,
              lineHeight: `${size}px`,
              transform: "translateX(-50%)",
              color: paint.solid,
            }}
          >
            {line}
          </div>
        );
      })}
    </div>
  );

  const lead = poseAt(frame);
  const appear = progress(frame, 6, 6);
  return (
    <AbsoluteFill style={{ opacity: appear }}>
      {Array.from({ length: n }, (_, i) => {
        const c = n - i;
        const pose = poseAt(frame - c * LAG);
        const off = c * restStep * spring;
        const color = multi ? readableAccent(palette, c - 1) : palette.ink;
        const fade = multi ? 1 - (c - 1) / (n + 2) : 0.85 * (1 - (c - 1) / (n + 1));
        return block(pose, { dx: off * 0.55, dy: off }, { hollow: alpha(color, fade), stroke }, `e${c}`);
      })}
      {block(lead, { dx: 0, dy: 0 }, { solid: palette.ink }, "lead")}
      <Sfx name="whoosh" at={2} volume={0.4} enabled={sound} />
      {landAt.slice(2).map((l, k) => (
        <Sfx key={k} name="swoosh" at={l - MOVE} volume={0.3} enabled={sound} />
      ))}
      {landAt.slice(1).map((l, k) => (
        <Sfx
          key={`l${k}`}
          name={k === landAt.length - 2 ? "hit" : "click"}
          at={l}
          volume={k === landAt.length - 2 ? 0.5 : 0.35}
          enabled={sound}
        />
      ))}
      <Sfx name="whoosh" at={outStart - 2} volume={0.45} enabled={sound} />
    </AbsoluteFill>
  );
}

export const echoEntry = defineEntry<EchoProps>({
  id: "kin-echo",
  category: "kinetic",
  title: "Eco",
  description:
    "Una palabra sólida se mueve al ritmo y la siguen copias caladas con retraso, como un resorte: en cada aterrizaje la pila se estira y se vuelve a juntar en una extrusión prolija. En paletas multicolor el eco es un arcoíris.",
  component: Echo,
  defaultProps: {
    text: "Eco",
    copies: 8,
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    text: "La palabra (va en mayúsculas). Cortas quedan mejor; en vertical se apilan si hay varias.",
    copies: "Cantidad de copias caladas detrás de la palabra (de 1 a 14).",
    bpm: "Pulsos por minuto: la palabra aterriza en cada pulso en un lugar nuevo.",
    sound: "Si suenan el whoosh de entrada, un swoosh por movimiento, clics al aterrizar, un golpe al quedarse y un whoosh al salir.",
  },
  durationInFrames: 120,
  stillFrame: 52,
  palette: "neon",
  sounds: ["whoosh", "swoosh", "click", "hit"],
  tags: ["eco", "copias", "contorno", "resorte", "slinky", "trail"],
  tips: [
    "Palabras de 3 a 8 letras: el eco se lee mejor cuando la palabra es grande.",
    "Con 4 a 6 copias queda sutil; con 10 a 14, el rastro se vuelve el protagonista.",
    "En neon o cinetica cada copia toma un acento: usala para música electrónica o gaming.",
  ],
});
