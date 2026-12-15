import { useId, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, progress, Sfx, useClapy } from "../../system";
import { fontSpec, lineMetrics, textWidth100, tokenize, useFontsReady } from "../text/_shared";
import { beatLen, clamp, HollowText, readableAccent, readableCycle } from "./_shared";

export type TunnelProps = {
  text: string;
  /** Beats each word stays in front of the camera. */
  beatsPerWord: number;
  bpm: number;
  sound: boolean;
};

const FONT = fontSpec("display", true, { tracking: -0.01 });
/** Distance between two words along the tunnel, in units of the reading distance. */
const GAP = 2.2;
/** Share of each slot the word rests in front of the camera before the next one comes. */
const HOLD = 0.4;
/** How far the camera creeps forward while a word rests, in words. */
const DRIFT = 0.1;

const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

/**
 * Words fly at the camera through a tunnel of frames: each one comes from deep inside, hollow and
 * faint, fills in as it lands in front of the camera on the beat and then bursts past it.
 */
export function Tunnel({ text, beatsPerWord, bpm, sound }: TunnelProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, fps, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const gid = `kin-tunnel-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const words = tokenize(text).words.map((w) => w.toUpperCase());
  const n = Math.max(1, words.length);
  const m = lineMetrics(FONT.family, 1);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;

  // Each word on its own line, as big as it fits; short words get huge (up to a limit).
  const fit = useMemo(() => {
    const maxW = box.width * (isPortrait ? 0.92 : 0.84);
    const maxCap = box.height * (isPortrait ? 0.2 : 0.34);
    return words.map((w, k) => {
      const w100 = Math.max(1, textWidth100(w, FONT, ready)) / 100;
      const size = Math.min(maxW / w100 / 1.12, maxCap / m.cap, 340 * ut);
      // Each word travels off-axis (golden angle) and lines up with the camera only when it lands.
      return {
        size,
        x: Math.cos(k * 2.4 + 0.6) * box.width * 0.09,
        y: Math.sin(k * 2.4 + 0.6) * box.height * 0.11,
        roll: 9 * Math.sin(k * 1.7 + 0.5),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(words), ready, box.width, box.height, isPortrait, ut]);

  // Timeline: a word lands on every `beatsPerWord` beats; a long text squeezes to fit the clip.
  const beat = beatLen(bpm, fps);
  const per = clamp(Math.round(beatsPerWord) || 2, 1, 4);
  const T0 = 2;
  const EXIT = Math.round(clamp(0.6 * per * beat, 10, 18));
  const avail = durationInFrames - T0 - EXIT - 8;
  const slot = Math.max(6, Math.min(per * beat, avail / (1 - HOLD + (n - 1) + 0.6)));
  const step = (1 - HOLD) * slot;
  const land = (k: number) => T0 + step + k * slot;
  const OUT = durationInFrames - EXIT - 2;

  // Camera position along the tunnel, in words: word k is in front of the camera when z = k.
  const zAt = (f: number): number => {
    if (f < land(0)) return -1 + EASE.inOut(clamp((f - T0) / step));
    const k = Math.min(n - 1, Math.floor((f - land(0)) / slot));
    const t = (f - land(k)) / slot;
    let z: number;
    if (k < n - 1) z = k + DRIFT * t + (1 - DRIFT) * EASE.inOut(clamp((t - HOLD) / (1 - HOLD)));
    // The last word keeps creeping closer, but eases to a stop (about 10% bigger) so a long hold never crops it.
    else z = k + 0.045 * (1 - Math.exp(-t / 0.8));
    return z + 1.35 * EASE.in(clamp((f - OUT) / EXIT));
  };
  const z = zAt(frame);
  const lastLand = Math.max(...Array.from({ length: n }, (_, k) => land(k)).filter((l) => l <= frame), -100);
  const flash = frame >= lastLand ? Math.exp(-(frame - lastLand) / 5) : 0;

  const multi = palette.kind === "multi";
  const ink = palette.ink;
  const cycle = readableCycle(palette, 3);
  const lineW = Math.max(1, 2 * u);

  // Frames of the tunnel: one every half word, same aspect as the screen, centered on the box.
  const RW = width / 2 + Math.abs(cx - width / 2);
  const RH = height / 2 + Math.abs(cy - height / 2);
  const intro = progress(frame, 0, 12, EASE.out);
  const outro = 1 - progress(frame, durationInFrames - 12, 10, EASE.in);
  const rings: Array<{ j: number; d: number }> = [];
  for (let j = Math.ceil(2 * (z - 0.75 / GAP)); j <= Math.floor(2 * (z + 9 / GAP)); j++) {
    const d = 1 + (j / 2 - z) * GAP;
    if (d > 0.25) rings.push({ j, d });
  }

  const items = words
    .map((w, k) => ({ w, k, d: 1 + (k - z) * GAP }))
    .filter((it) => it.d > 0.1 && it.d < 3.4)
    .sort((a, b) => b.d - a.d);

  return (
    <AbsoluteFill style={{ opacity: outro }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          {[0, 1, 2, 3].map((i) => {
            const sx = i % 2 === 0 ? -1 : 1;
            const sy = i < 2 ? -1 : 1;
            return (
              <linearGradient key={i} id={`${gid}-${i}`} gradientUnits="userSpaceOnUse" x1={cx + sx * RW} y1={cy + sy * RH} x2={cx} y2={cy}>
                <stop offset="0" stopColor={ink} stopOpacity={0.3 * intro} />
                <stop offset="0.85" stopColor={ink} stopOpacity={0} />
              </linearGradient>
            );
          })}
        </defs>
        {[0, 1, 2, 3].map((i) => {
          const sx = i % 2 === 0 ? -1 : 1;
          const sy = i < 2 ? -1 : 1;
          return <line key={i} x1={cx + sx * RW} y1={cy + sy * RH} x2={cx} y2={cy} stroke={`url(#${gid}-${i})`} strokeWidth={lineW} />;
        })}
        {rings.map(({ j, d }) => {
          const s = 1 / d;
          const a = 0.34 * clamp((9 - d) / 7) * clamp((d - 0.25) / 0.5) * intro * (1 + 1.6 * flash);
          const accent = multi && j % 2 === 0 ? readableAccent(palette, j / 2) : ink;
          return (
            <rect
              key={j}
              x={cx - RW * s}
              y={cy - RH * s}
              width={2 * RW * s}
              height={2 * RH * s}
              fill="none"
              stroke={alpha(accent, Math.min(0.9, a))}
              strokeWidth={lineW * Math.min(2.2, Math.sqrt(s) * 1.3)}
            />
          );
        })}
      </svg>
      {items.map(({ w, k, d }) => {
        const f = fit[k];
        const s = 1 / d;
        const seen = smooth((3.2 - d) / 1.4) * smooth((d - 0.16) / 0.5);
        const fill = smooth((1.9 - d) / 0.75);
        const color = multi ? cycle[k % cycle.length] : ink;
        // Off-axis everywhere except in front of the camera.
        const off = Math.min(2.5, Math.abs(1 - d)) * s;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              opacity: seen,
              transform: `translate(${cx + f.x * off}px, ${cy + f.y * off}px) scale(${s}) rotate(${f.roll * Math.min(1, Math.abs(1 - d))}deg)`,
            }}
          >
            <HollowText
              text={w}
              font={FONT}
              size={f.size}
              y={(m.cap / 2) * f.size}
              color={color}
              fill={fill > 0.01 ? alpha(color, fill) : undefined}
              stroke={fill < 0.98 ? Math.max(1, 2.2 * u) / s : 0}
            />
          </div>
        );
      })}
      <Sfx name="swish-up" at={T0} volume={0.35} enabled={sound} />
      {words.map((_, k) => (
        <Sfx
          key={`l${k}`}
          name={k === n - 1 ? "hit" : "tick"}
          at={Math.round(land(k))}
          volume={k === n - 1 ? 0.45 : 0.35}
          enabled={sound}
        />
      ))}
      {words.slice(1).map((_, k) => (
        <Sfx key={`w${k}`} name="whoosh" at={Math.round(land(k) + HOLD * slot)} volume={0.3} enabled={sound} />
      ))}
      <Sfx name="whoosh" at={OUT} volume={0.45} enabled={sound} />
    </AbsoluteFill>
  );
}

export const tunnelEntry = defineEntry<TunnelProps>({
  id: "kin-tunnel",
  category: "kinetic",
  title: "Túnel de palabras",
  description:
    "Viajás por un túnel de marcos: cada palabra viene desde el fondo, calada y tenue, se rellena al llegar frente a cámara en el pulso y después pasa a través de la cámara. La siguiente ya viene detrás.",
  component: Tunnel,
  defaultProps: {
    text: "Más rápido que la luz",
    beatsPerWord: 2,
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    text: "La frase. Va una palabra por vez, en mayúsculas; las cortas se ven enormes.",
    beatsPerWord: "Pulsos que cada palabra se queda frente a cámara (de 1 a 4).",
    bpm: "Pulsos por minuto: cada palabra aterriza en un pulso.",
    sound: "Si suenan un tic al llegar cada palabra, un whoosh al pasar por la cámara y un golpe con la última.",
  },
  durationInFrames: 180,
  stillFrame: 52,
  palette: "cinetica",
  sounds: ["swish-up", "tick", "whoosh", "hit"],
  tags: ["túnel", "profundidad", "3d", "velocidad", "palabras", "viaje"],
  tips: [
    "Calculá la duración: palabras × pulsos por palabra × 1800 ÷ bpm cuadros, y sumale unos 40. Si no entra, se acelera sola.",
    "Con 1 pulso por palabra queda frenético; con 2 o 3 se lee tranquilo.",
    "En cinetica, neon o aura cada palabra y cada marco toman un acento distinto.",
  ],
});
