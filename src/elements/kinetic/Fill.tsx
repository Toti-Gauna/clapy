import { useId, useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, onColor, progress, Sfx, useClapy } from "../../system";
import { fontSpec, lineMetrics, textWidth100, tokenize, useFontsReady } from "../text/_shared";
import { accentRise, beatLen, clamp, fitWordLines, wobble } from "./_shared";

export type FillProps = {
  text: string;
  /** Beats it takes to fill the word (the level rises one step per beat). */
  steps: number;
  bpm: number;
  sound: boolean;
};

const FONT = fontSpec("condensed", true, { tracking: 0.01 });
const PITCH = 1.0;
const BUBBLES = 12;

/**
 * A huge hollow word fills with liquid from the bottom, one step per beat, with a wavy surface that
 * sloshes on every step and bubbles rising inside the letters. Full, it goes solid; then it drains.
 */
export function Fill({ text, steps, bpm, sound }: FillProps) {
  const frame = useCurrentFrame();
  const { width, height, box, ut, fps, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const words = tokenize(text).words.map((w) => w.toUpperCase());
  const m = lineMetrics(FONT.family, 1);

  const { size, lines } = useMemo(
    () =>
      fitWordLines(words, FONT, ready, {
        width: box.width * (isPortrait ? 0.96 : 0.9),
        height: box.height * (isPortrait ? 0.62 : 0.74),
        max: 700 * ut,
        lineHeight: PITCH,
        maxLines: isPortrait ? 3 : 2,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(words), ready, box.width, box.height, isPortrait, ut],
  );
  const widths = useMemo(
    () => lines.map((l) => (textWidth100(l, FONT, ready) / 100) * size),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(lines), size, ready],
  );
  const rise = accentRise(lines[0] ?? "");
  const blockH = ((lines.length - 1) * PITCH + m.cap + rise) * size;
  const cx = box.x + box.width / 2;
  const top = box.y + (box.height - blockH) / 2; // top of the accents of the first line
  const baselines = lines.map((_, i) => top + (rise + m.cap + i * PITCH) * size);
  const wide = Math.max(...widths, 1);
  const x0 = cx - wide / 2 - 0.1 * size;
  const x1 = cx + wide / 2 + 0.1 * size;
  // The liquid goes from below the last baseline to above the first line's accents.
  const yEmpty = baselines[baselines.length - 1] + 0.04 * size;
  const yFull = top - 0.1 * size;

  // Timeline: outline in, one step per beat, a hit when full, hold, drain and out.
  const beat = beatLen(bpm, fps);
  const n = clamp(Math.round(steps) || 4, 1, 8);
  const T0 = 6;
  const stepAt = Array.from({ length: n }, (_, k) => Math.round(T0 + (k + 1) * beat));
  const fullAt = stepAt[n - 1];
  const DRAIN = durationInFrames - 28;
  let level = 0;
  stepAt.forEach((at) => {
    level += progress(frame, at - 2, 10, EASE.out) / n;
  });
  level *= 1 - progress(frame, DRAIN, 16, EASE.in);
  const yLevel = mix(yEmpty, yFull, level);
  // Slosh: each step kicks the waves up, then they calm down; full and drained, they go flat.
  let slosh = 0.25;
  stepAt.forEach((at) => {
    if (frame >= at - 2) slosh += Math.max(0, Math.exp(-(frame - at) / 9)) * 0.9;
  });
  slosh *= 1 - 0.85 * progress(frame, fullAt + 4, 10) * (1 - progress(frame, DRAIN, 6));
  const amp = 0.035 * size * slosh;
  const wave = 0.95 * wide;
  const t = frame / fps;
  const surface = (x: number, phase: number) =>
    yLevel +
    amp * Math.sin(((x - x0) / wave) * 2 * Math.PI * 1.6 + t * 5.2 + phase) +
    amp * 0.45 * Math.sin(((x - x0) / wave) * 2 * Math.PI * 3.1 - t * 3.7 + phase * 1.7);
  const wavePath = (phase: number, lift: number) => {
    const N = 48;
    let d = `M ${x0} ${height + size}`;
    for (let i = 0; i <= N; i++) {
      const x = x0 + ((x1 - x0) * i) / N;
      d += ` L ${x.toFixed(1)} ${(surface(x, phase) - lift).toFixed(1)}`;
    }
    return `${d} L ${x1} ${height + size} Z`;
  };

  const multi = palette.kind === "multi";
  const ink = palette.ink;
  const front = multi ? accentAt(palette, 0) : ink;
  const back = multi ? alpha(accentAt(palette, 1), 0.85) : alpha(ink, 0.45);
  const bubbleColor = alpha(onColor(palette, front), 0.5);
  const stroke = Math.max(2, 0.011 * size);
  const appear = progress(frame, T0 - 6, 12, EASE.out);
  const gone = progress(frame, DRAIN + 14, 10, EASE.in);
  const hit = Math.max(0, wobble(frame - fullAt, 1, 3, 0.9));
  const scale = mix(0.96, 1, appear) * (1 + 0.025 * hit) * mix(1, 0.97, gone);

  const textProps = (i: number) => ({
    x: cx,
    y: baselines[i],
    textAnchor: "middle" as const,
    fontFamily: FONT.family,
    fontWeight: FONT.weight,
    fontSize: size,
    style: { letterSpacing: `${(FONT.tracking ?? 0) * size}px`, whiteSpace: "pre" as const },
  });
  const glyphs = lines.map((l, i) => (
    <text key={i} {...textProps(i)}>
      {l}
    </text>
  ));

  return (
    <AbsoluteFill
      style={{
        opacity: appear * (1 - gone),
        transform: `scale(${scale})`,
        transformOrigin: `${cx}px ${top + blockH / 2}px`,
      }}
    >
      <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <clipPath id={`kin-fill-c-${uid}`} clipPathUnits="userSpaceOnUse">
            {glyphs}
          </clipPath>
          {/* The outline is a double-width stroke with the inside masked off: no inner seams. */}
          <mask id={`kin-fill-m-${uid}`} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
            <rect x={0} y={0} width={width} height={height} fill="white" />
            <g fill="black">{glyphs}</g>
          </mask>
        </defs>
        <g clipPath={`url(#kin-fill-c-${uid})`}>
          {level > 0.001 && (
            <>
              <path d={wavePath(0.9, 0.05 * size * slosh)} fill={back} />
              <path d={wavePath(0, 0)} fill={front} />
              {Array.from({ length: BUBBLES }, (_, i) => {
                const born = T0 + random(`kin-fill-b${i}`) * (DRAIN - T0);
                const life = (frame - born) / fps;
                if (life < 0) return null;
                const bx = mix(x0, x1, random(`kin-fill-x${i}`));
                const r = (0.008 + 0.014 * random(`kin-fill-r${i}`)) * size;
                const by = yEmpty - life * (0.35 + 0.4 * random(`kin-fill-s${i}`)) * size;
                if (by - r < surface(bx, 0) + r) return null;
                return (
                  <circle
                    key={i}
                    cx={bx + Math.sin(life * 7 + i) * 0.01 * size}
                    cy={by}
                    r={r}
                    fill="none"
                    stroke={bubbleColor}
                    strokeWidth={Math.max(1.5, 0.3 * r)}
                  />
                );
              })}
            </>
          )}
        </g>
        <g mask={`url(#kin-fill-m-${uid})`} fill="none" stroke={ink} strokeWidth={2 * stroke} strokeLinejoin="round">
          {glyphs}
        </g>
      </svg>
      <Sfx name="swish-up" at={T0 - 4} volume={0.3} enabled={sound} />
      {stepAt.map((at, k) => (
        <Sfx key={k} name={k === n - 1 ? "hit" : "pop"} at={at} volume={k === n - 1 ? 0.5 : 0.32} enabled={sound} />
      ))}
      <Sfx name="whoosh-reverse" at={DRAIN} volume={0.35} enabled={sound} />
    </AbsoluteFill>
  );
}

export const fillEntry = defineEntry<FillProps>({
  id: "kin-fill",
  category: "kinetic",
  title: "Relleno líquido",
  description:
    "Una palabra enorme, solo contorno, se llena de líquido desde abajo: sube un escalón por pulso, con la superficie ondulada que se agita en cada subida y burbujas adentro de las letras. Llena queda sólida, con un golpe, y al final se vacía.",
  component: Fill,
  defaultProps: {
    text: "Energía",
    steps: 4,
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    text: "La palabra (va en mayúsculas). Una o dos palabras cortas quedan mejor.",
    steps: "En cuántos pulsos se llena (de 1 a 8): sube un escalón por pulso.",
    bpm: "Pulsos por minuto: el líquido sube en cada pulso.",
    sound: "Si suenan un pop en cada subida, un golpe al llenarse y un whoosh al vaciarse.",
  },
  durationInFrames: 120,
  stillFrame: 46,
  palette: "aura",
  sounds: ["swish-up", "pop", "hit", "whoosh-reverse"],
  tags: ["relleno", "líquido", "ola", "carga", "progreso", "contorno"],
  tips: [
    "Sirve como barra de carga con onda: una palabra que se llena al ritmo.",
    "Con más pasos (6 a 8) dale más duración: cada paso es un pulso.",
    "En aura, cinetica o neon el líquido toma dos acentos, uno por ola.",
  ],
});
