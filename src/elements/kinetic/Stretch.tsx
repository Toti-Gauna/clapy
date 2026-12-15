import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, tokenize, useFontsReady } from "../text/_shared";
import { beatLen, capMetrics, clamp, fitWordLines, glyphWidths, readableAccent } from "./_shared";

export type StretchProps = {
  text: string;
  /** Beat bounces after the entrance (each one a cascade of squash and stretch). */
  bounces: number;
  bpm: number;
  sound: boolean;
};

const FONT = fontSpec("condensed", true, { tracking: 0 });
/** Line pitch in em: room for a letter stretched to about 1.45 times its height. */
const PITCH = 1.5;
const T0 = 4;
/** Frames between one letter and the next in a cascade. */
const STEP = 2;

/** Entrance spring: from flat (0) up past full height and back, settling at 1. */
const springUp = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t / 8) * Math.cos(0.45 * t));
/** Beat bounce: a squash first, then a stretch, settling at 1. */
const bounce = (t: number) => (t <= 0 ? 1 : 1 - 0.3 * Math.exp(-t / 6) * Math.cos(0.55 * t));

type Glyph = { ch: string; x: number; w: number; line: number; order: number };

/** Tall condensed letters squash and stretch elastically in cascades, on a floor that gives under them. */
export function Stretch({ text, bounces, bpm, sound }: StretchProps) {
  const frame = useCurrentFrame();
  const { box, ut, fps, width, height, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const m = capMetrics(FONT.family);
  const { words } = tokenize(text);
  const upper = words.map((w) => w.toUpperCase());

  const { size, lines } = useMemo(
    () =>
      fitWordLines(upper, FONT, ready, {
        width: box.width * (isPortrait ? 0.96 : 0.86),
        height: box.height * 0.84,
        max: 420 * ut,
        lineHeight: PITCH,
        maxLines: isPortrait ? 3 : 2,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(upper), ready, box.width, box.height, isPortrait, ut],
  );

  const { glyphs, lineW } = useMemo(() => {
    const out: Glyph[] = [];
    const lw: number[] = [];
    let order = 0;
    lines.forEach((line, li) => {
      const chars = [...line];
      const ws = glyphWidths(chars, FONT, ready).map((w) => (w * size) / 100);
      let x = 0;
      chars.forEach((ch, k) => {
        out.push({ ch, x, w: ws[k], line: li, order: ch === " " ? -1 : order++ });
        x += ws[k];
      });
      lw.push(x);
    });
    return { glyphs: out, lineW: lw };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(lines), size, ready]);

  const beat = beatLen(bpm, fps);
  const count = Math.max(1, glyphs.filter((g) => g.order >= 0).length);
  const nb = Math.max(0, Math.round(bounces));
  const firstBounce = Math.round(T0 + count * STEP + 26);
  const bounceAt = (k: number) => Math.round(firstBounce + k * beat);
  const outStart = durationInFrames - 20;
  const blockH = lines.length * PITCH * size;
  const top = box.y + (box.height - blockH) / 2;
  const baselineOf = (li: number) => top + (li + 1) * PITCH * size - 0.12 * size;

  // Vertical scale of every letter at this frame (and its horizontal scale, keeping the volume).
  const scaleOf = (g: Glyph) => {
    const enter = springUp(frame - (T0 + g.order * STEP));
    let sy = enter;
    for (let k = 0; k < nb; k++) {
      const at = bounceAt(k);
      if (at >= outStart) break;
      // Cascades alternate direction: left to right, then right to left.
      const pos = k % 2 === 0 ? g.order : count - 1 - g.order;
      sy *= bounce(frame - (at + pos * (STEP * 0.75)));
    }
    const flat = progress(frame, outStart + g.order * (STEP * 0.6), 9, EASE.in);
    sy *= 1 - flat;
    const sx = clamp(1 / Math.sqrt(Math.max(0.05, sy)), 0.74, 1.75);
    return { sy, sx };
  };

  const floorColor = readableAccent(palette, 0);
  const floorIn = progress(frame, T0 - 2, 16, EASE.out);
  const floorOut = progress(frame, outStart + count * STEP * 0.6 + 4, 10, EASE.in);
  const thick = Math.max(3, 0.035 * size);

  return (
    <AbsoluteFill>
      {lines.map((_, li) => {
        const lw = lineW[li];
        const left = box.x + (box.width - lw) / 2;
        const floorY = baselineOf(li) + thick * 1.1;
        const row = glyphs.filter((g) => g.line === li && g.order >= 0);
        const dips = row.map((g) => {
          const { sy } = scaleOf(g);
          return { x: left + g.x + g.w / 2, d: Math.max(0, 1 - sy) * 0.11 * size * (sy > 0.02 ? 1 : 0), w: g.w * 0.7 };
        });
        const ext = 0.18 * size;
        const pts: string[] = [];
        const N = 90;
        for (let s = 0; s <= N; s++) {
          const x = left - ext + ((lw + 2 * ext) * s) / N;
          let y = floorY;
          dips.forEach((d) => {
            y += d.d * Math.exp(-Math.pow((x - d.x) / d.w, 2));
          });
          pts.push(`${s === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
        }
        const len = lw + 2 * ext;
        return (
          <svg key={`f-${li}`} width={width} height={height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <path
              d={pts.join(" ")}
              fill="none"
              stroke={floorColor}
              strokeWidth={thick}
              strokeLinecap="round"
              strokeDasharray={`${len * 1.3} ${len * 1.3}`}
              strokeDashoffset={len * 1.3 * (1 - floorIn) - len * 1.3 * floorOut}
            />
          </svg>
        );
      })}
      {glyphs.map((g, i) => {
        if (g.order < 0) return null;
        const { sy, sx } = scaleOf(g);
        if (sy <= 0.001) return null;
        const lw = lineW[g.line];
        const left = box.x + (box.width - lw) / 2;
        const base = baselineOf(g.line);
        const dip = Math.max(0, 1 - sy) * 0.11 * size * (sy > 0.02 ? 1 : 0);
        return (
          <div
            key={i}
            style={{
              ...fontStyle(FONT, size),
              position: "absolute",
              left: left + g.x,
              top: base - m.baseline * size,
              width: g.w,
              lineHeight: `${size}px`,
              textAlign: "center",
              color: palette.ink,
              transform: `translateY(${dip}px) scale(${sx}, ${sy})`,
              transformOrigin: `50% ${m.baseline * 100}%`,
            }}
          >
            {g.ch}
          </div>
        );
      })}
      <Sfx name="swish-up" at={T0} volume={0.4} enabled={sound} />
      {glyphs.map((g, i) =>
        g.order >= 0 && g.order % 2 === 0 ? <Sfx key={i} name="pop" at={T0 + g.order * STEP + 6} volume={0.22} enabled={sound} /> : null,
      )}
      {Array.from({ length: nb }, (_, k) =>
        bounceAt(k) < outStart ? <Sfx key={`b${k}`} name="hit" at={bounceAt(k)} volume={0.32} enabled={sound} /> : null,
      )}
      <Sfx name="swoosh" at={outStart} volume={0.4} enabled={sound} />
    </AbsoluteFill>
  );
}

export const stretchEntry = defineEntry<StretchProps>({
  id: "kin-stretch",
  category: "kinetic",
  title: "Estirar y soltar",
  description:
    "Letras altas y condensadas que nacen aplastadas, se estiran como un resorte y rebotan en cascada en cada pulso sobre una línea que se hunde bajo su peso; al final se aplastan contra el piso y desaparecen.",
  component: Stretch,
  defaultProps: {
    text: "Elástico",
    bounces: 3,
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    text: "La palabra o frase corta (va en mayúsculas). En vertical las palabras se apilan.",
    bounces: "Cascadas de rebote después de la entrada, una por pulso (0 para que solo entre y salga).",
    bpm: "Pulsos por minuto: cada cascada de rebote arranca en un pulso.",
    sound: "Si suenan el barrido de entrada, pops con las letras, un golpe por cascada y un swoosh al salir.",
  },
  durationInFrames: 120,
  stillFrame: 22,
  palette: "rosa-negro",
  sounds: ["swish-up", "pop", "hit", "swoosh"],
  tags: ["elástico", "rebote", "estirar", "letras", "condensada", "divertido"],
  tips: [
    "Una o dos palabras de 5 a 10 letras: las condensadas altas son las que mejor se estiran.",
    "Las cascadas van una de izquierda a derecha y la siguiente al revés: con tres rebotes se arma un vaivén.",
    "Ideal para marcas juguetonas, deportes o productos que se doblan, saltan o rebotan.",
  ],
});
