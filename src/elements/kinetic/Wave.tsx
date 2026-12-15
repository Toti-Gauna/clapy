import { useMemo } from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, tokenize, useFontsReady } from "../text/_shared";
import { beatLen, capMetrics, fitWordLines, glyphWidths, readableAccent } from "./_shared";

export type WaveProps = {
  text: string;
  font: "display" | "condensed";
  /** Beats the letters ride the wave before they settle. */
  beats: number;
  bpm: number;
  sound: boolean;
};

/** Line pitch in em: room for the crests and troughs of the wave. */
const PITCH = 1.75;
/** Wave height (crest to rest), in em. */
const AMP = 0.32;
/** Waves across one line. */
const CYCLES = 1.1;
const T0 = 4;
const RISE = 22;

type Glyph = { ch: string; x: number; w: number; line: number; u: number; index: number };

/** Letters ride a travelling sine wave (offset, tilt and scale), then the wave calms down into a still line. */
export function Wave({ text, font: fontName, beats, bpm, sound }: WaveProps) {
  const frame = useCurrentFrame();
  const { box, u, ut, fps, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const font = fontName === "condensed" ? fontSpec("condensed", true, { tracking: 0 }) : fontSpec("display", true, { tracking: 0 });
  const m = capMetrics(font.family);
  const { words } = tokenize(text);
  const upper = words.map((w) => w.toUpperCase());
  const maxSize = (fontName === "condensed" ? 260 : 200) * ut;

  const { size, lines } = useMemo(() => {
    const fit = (maxLines: number) =>
      fitWordLines(upper, font, ready, {
        width: box.width * (isPortrait ? 1 : 0.9),
        height: box.height * 0.8,
        max: maxSize,
        lineHeight: PITCH,
        maxLines,
      });
    // One long line shows the wave best: keep it unless the type would get too small.
    const one = fit(1);
    return one.size >= maxSize * 0.55 || upper.length < 2 ? one : fit(isPortrait ? 3 : 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(upper), ready, box.width, box.height, isPortrait, fontName, maxSize]);

  const { glyphs, widths } = useMemo(() => {
    const out: Glyph[] = [];
    const lineW: number[] = [];
    let index = 0;
    lines.forEach((line, li) => {
      const chars = [...line];
      const ws = glyphWidths(chars, font, ready).map((w) => (w * size) / 100);
      const total = ws.reduce((a, b) => a + b, 0);
      let x = 0;
      chars.forEach((ch, k) => {
        out.push({ ch, x, w: ws[k], line: li, u: (x + ws[k] / 2) / Math.max(1, total), index: index++ });
        x += ws[k];
      });
      lineW.push(total);
    });
    return { glyphs: out, widths: lineW };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(lines), size, ready, fontName]);

  const beat = beatLen(bpm, fps);
  const period = beat * 2;
  const settleAt = T0 + RISE + Math.max(1, beats) * beat;
  const outStart = durationInFrames - 18;
  const t = frame - T0;
  // Amplitude: grows while the letters come in, rides, then calms down with a soft decay.
  const grow = progress(frame, T0, RISE, EASE.out);
  const calm = frame < settleAt ? 1 : Math.exp(-(frame - settleAt) / 6) * (1 - progress(frame, settleAt + 14, 8, EASE.out));
  const A = AMP * size * grow * calm;
  const still = progress(frame, settleAt + 4, 14, EASE.inOut);
  const blockH = lines.length * PITCH * size;
  const top = box.y + (box.height - blockH) / 2;
  const k = 2 * Math.PI * CYCLES;
  const phaseAt = (uu: number, line: number) => (2 * Math.PI * t) / period - k * uu - line * 1.3;
  const multi = palette.kind === "multi";

  return (
    <AbsoluteFill>
      {lines.map((_, li) => {
        const lw = widths[li];
        const left = box.x + (box.width - lw) / 2;
        const baseline = top + li * PITCH * size + ((PITCH - 1) / 2) * size + (m.capTop + m.cap) * size;
        const lineY = baseline + 0.16 * size;
        const ext = 0.3 * size;
        const draw = progress(frame, T0, RISE + 6, EASE.out);
        const undraw = progress(frame, outStart + 6, 12, EASE.in);
        // The wave the letters ride, flattening into a still rule.
        const pts: string[] = [];
        const N = 64;
        for (let s = 0; s <= N; s++) {
          const x = -ext + ((lw + 2 * ext) * s) / N;
          const uu = x / Math.max(1, lw);
          const y = lineY - A * Math.sin(phaseAt(uu, li));
          pts.push(`${s === 0 ? "M" : "L"}${(left + x).toFixed(1)},${y.toFixed(1)}`);
        }
        const len = lw + 2 * ext;
        return (
          <svg key={`w-${li}`} width="100%" height="100%" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <path
              d={pts.join(" ")}
              fill="none"
              stroke={alpha(palette.ink, 0.45 + 0.45 * still)}
              strokeWidth={Math.max(2, (3 + 2 * still) * u)}
              strokeLinecap="round"
              strokeDasharray={`${len * 1.6} ${len * 1.6}`}
              strokeDashoffset={len * 1.6 * (1 - draw) - len * 1.6 * undraw}
            />
          </svg>
        );
      })}
      {glyphs.map((g) => {
        if (g.ch === " ") return null;
        const lw = widths[g.line];
        const left = box.x + (box.width - lw) / 2;
        const lineTop = top + g.line * PITCH * size + ((PITCH - 1) / 2) * size;
        const th = phaseAt(g.u, g.line);
        const y = -A * Math.sin(th);
        const slope = (A * k * Math.cos(th)) / Math.max(1, lw);
        const tilt = ((Math.atan(slope) * 180) / Math.PI) * 0.9;
        const sc = 1 + 0.16 * (A / Math.max(1, AMP * size)) * Math.sin(th);
        const inAt = T0 + g.u * 14 + g.line * 4;
        const rise = progress(frame, inAt, 16, EASE.out);
        const outAt = outStart + g.u * 10 + g.line * 3;
        const dive = progress(frame, outAt, 12, EASE.in);
        const dy = (1 - rise) * 0.9 * size + dive * 1.1 * size;
        const accent = readableAccent(palette, g.index);
        const color = multi ? interpolateColors(still, [0, 1], [accent, palette.ink]) : palette.ink;
        const style = {
          ...fontStyle(font, size),
          position: "absolute" as const,
          left: left + g.x,
          top: lineTop,
          width: g.w,
          lineHeight: `${size}px`,
          textAlign: "center" as const,
          transformOrigin: `50% ${(m.capTop + m.cap) * 100}%`,
        };
        return (
          <div key={g.index}>
            {/* Reflection in the "water": mirrored under the line, fading out as the wave calms. */}
            <div
              style={{
                ...style,
                color: alpha(multi ? accent : palette.ink, 0.22 * (1 - still) * rise * (1 - dive)),
                transform: `translateY(${y + 0.3 * size}px) rotate(${tilt}deg) scale(${sc}, ${-sc * 0.7})`,
                maskImage: "linear-gradient(0deg, black 30%, transparent 75%)",
                WebkitMaskImage: "linear-gradient(0deg, black 30%, transparent 75%)",
              }}
            >
              {g.ch}
            </div>
            <div
              style={{
                ...style,
                color,
                opacity: progress(frame, inAt, 6) * (1 - progress(frame, outAt + 6, 6)),
                transform: `translateY(${y + dy}px) rotate(${tilt + dive * 30 * (g.u - 0.5)}deg) scale(${sc})`,
              }}
            >
              {g.ch}
            </div>
          </div>
        );
      })}
      <Sfx name="swish-up" at={T0} volume={0.45} enabled={sound} />
      {Array.from({ length: Math.max(1, beats) }, (_, i) => (
        <Sfx key={i} name="tick" at={Math.round(T0 + RISE + i * beat)} volume={0.22} enabled={sound} />
      ))}
      <Sfx name="pop" at={Math.round(settleAt + 8)} volume={0.5} enabled={sound} />
      <Sfx name="swoosh" at={outStart} volume={0.45} enabled={sound} />
    </AbsoluteFill>
  );
}

export const waveEntry = defineEntry<WaveProps>({
  id: "kin-wave",
  category: "kinetic",
  title: "Ola de letras",
  description:
    "Las letras surfean una onda que avanza (suben, se inclinan y crecen en las crestas) sobre una línea que ondula, con un reflejo abajo. Después el agua se calma y todo queda en una línea quieta.",
  component: Wave,
  defaultProps: {
    text: "Subite a la ola",
    font: "display",
    beats: 3,
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    text: "El texto (va en mayúsculas). En horizontal queda en una línea si entra grande; si no, se parte en dos o tres.",
    font: "Tipografía: display (Unbounded, ancha y redonda) o condensed (Anton).",
    beats: "Pulsos que las letras van sobre la ola antes de calmarse.",
    bpm: "Pulsos por minuto: la onda tarda dos pulsos en pasar y suena un tic en cada pulso.",
    sound: "Si suenan el barrido de entrada, un tic por pulso, un pop al calmarse y un swoosh al salir.",
  },
  durationInFrames: 120,
  stillFrame: 40,
  palette: "menta-tinta",
  sounds: ["swish-up", "tick", "pop", "swoosh"],
  tags: ["ola", "onda", "letras", "fluido", "agua", "ritmo"],
  tips: [
    "Textos de 8 a 18 letras: menos letras no dibujan la onda y con más quedan chicas.",
    "En paletas de varios colores las letras surfean con los acentos y se vuelven del color de la tinta al calmarse.",
    "Subí beats para una ola más larga; sumá 15 cuadros de duración por cada pulso extra (a 120 bpm).",
  ],
});
