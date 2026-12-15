import type { ReactNode } from "react";
import { AbsoluteFill, Html5Audio, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, pop, progress, useClapy } from "../../system";
import { bassAt, onsetsBetween, resolveAudio, spectrumAt, useAudio } from "./_shared";

export type PulseRingProps = {
  /** Audio to analyze: a path in public/ (audio/voz.wav) or a URL. Empty: the demo beat. */
  src: string;
  /** Text in the center (when there are no children). */
  label: string;
  /** Particles thrown on each beat. */
  particles: number;
  sound: boolean;
};

const WAVE_LIFE = 34;
const PARTICLE_LIFE = 40;

/**
 * A ring that pulses with the bass: shock waves and particles burst out on every beat and a
 * radial spectrum turns around it. The center shows `label`, or the children (an avatar, a
 * camera…) clipped to a circle. It only analyzes the audio: play it with your own <Audio>.
 */
export function PulseRing({ src, label, particles, children }: Omit<PulseRingProps, "sound"> & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height, u, box, palette, font, isPortrait } = useClapy();
  const data = useAudio(src);
  const bass = bassAt(data, frame, fps);
  const onsets = onsetsBetween(data, frame - Math.max(WAVE_LIFE, PARTICLE_LIFE), frame, fps);
  const spec = spectrumAt(data, frame, fps, 36);

  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  // Ring radius; capped so the shock waves (up to ~2.2R) stay inside the frame in 4:5 and 2:3.
  const R = Math.min(Math.min(box.width, box.height) * (isPortrait ? 0.27 : 0.22), Math.min(width, height) / 4.4);
  const enter = pop(frame, fps, 0, { damping: 13, stiffness: 120 });
  const leave = progress(frame, durationInFrames - 18, 18, EASE.in);
  const life = Math.max(0, enter) * (1 - leave);
  const ring = palette.kind === "multi" ? accentAt(palette, 0) : palette.ink;
  const accent = (k: number) => (palette.kind === "multi" ? accentAt(palette, k) : palette.ink);
  const disc = palette.ink;

  // Radial spectrum: 36 bands mirrored left/right → 72 ticks, turning slowly.
  const ticks = [];
  const T = spec.length * 2;
  const tickR = R * 1.34;
  const turn = (frame * 0.25) % 360;
  for (let k = 0; k < T; k++) {
    const band = k < spec.length ? k : T - 1 - k;
    const len = (6 + spec[band] * 58) * u * life;
    const a = (k / T) * Math.PI * 2;
    ticks.push(
      <line
        key={k}
        x1={Math.cos(a) * tickR}
        y1={Math.sin(a) * tickR}
        x2={Math.cos(a) * (tickR + len)}
        y2={Math.sin(a) * (tickR + len)}
        stroke={palette.kind === "multi" ? accentAt(palette, Math.floor((band / spec.length) * palette.accents.length)) : palette.ink}
        strokeOpacity={palette.kind === "multi" ? 0.85 : 0.55}
        strokeWidth={4 * u}
        strokeLinecap="round"
      />,
    );
  }

  // Shock waves and particles, born on each beat.
  const waves = [];
  const dots = [];
  for (const o of onsets) {
    const idx = Math.round(o.frame / 3);
    const aw = (frame - o.frame) / WAVE_LIFE;
    if (aw >= 0 && aw < 1) {
      const e = EASE.out(aw);
      waves.push(
        <circle
          key={`w${o.frame}`}
          r={R * (1.02 + e * 1.15)}
          fill="none"
          stroke={accent(idx)}
          strokeWidth={14 * u * (1 - aw) * (0.4 + o.strength)}
          opacity={Math.pow(1 - aw, 1.3) * 0.9 * life}
        />,
      );
    }
    const K = Math.max(0, Math.round(particles));
    const spin = random(`ring-${o.frame}`) * Math.PI * 2;
    for (let k = 0; k < K; k++) {
      const seed = `${o.frame}-${k}`;
      const lifeK = PARTICLE_LIFE * (0.7 + random(`l${seed}`) * 0.3);
      const ap = (frame - o.frame) / lifeK;
      if (ap < 0 || ap >= 1) continue;
      const ang = spin + ((k + random(`a${seed}`) * 0.7) / K) * Math.PI * 2;
      const speed = 0.55 + random(`s${seed}`) * 0.9;
      const dist = R * 1.08 + EASE.out(ap) * R * (0.8 + speed) * (0.55 + o.strength * 0.6);
      const size = (5 + random(`z${seed}`) * 7) * u * (1 - ap * 0.6);
      const streak = size * (1 + 3.2 * (1 - EASE.out(ap)) * speed);
      dots.push(
        <rect
          key={`p${seed}`}
          x={dist}
          y={-size / 2}
          width={streak}
          height={size}
          rx={size / 2}
          fill={accent(idx + k)}
          opacity={(1 - ap * ap) * life}
          transform={`rotate(${(ang * 180) / Math.PI})`}
        />,
      );
    }
  }

  const ringR = R * (1 + bass * 0.1) * (0.6 + 0.4 * life);
  const discR = R * 0.84 * (1 + bass * 0.035) * life;
  const labelSize = Math.min((discR * 1.5) / Math.max(3, label.length * 0.74), discR * 0.42);

  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox={`${-cx} ${-cy} ${width} ${height}`} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`rotate(${turn})`}>{ticks}</g>
        {waves}
        {dots}
        <circle r={ringR} fill="none" stroke={ring} strokeWidth={(8 + bass * 10) * u * life} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: cx - discR,
          top: cy - discR,
          width: discR * 2,
          height: discR * 2,
          borderRadius: "50%",
          overflow: "hidden",
          backgroundColor: disc,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children ?? (
          <div
            style={{
              color: onColor(palette, disc),
              fontFamily: font.display,
              fontWeight: 800,
              fontSize: labelSize,
              letterSpacing: "-0.01em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
              transform: `scale(${1 + bass * 0.05})`,
            }}
          >
            {label}
          </div>
        )}
      </div>
      {/* Thin inner line that marks the beat. */}
      <div
        style={{
          position: "absolute",
          left: cx - discR * 0.9,
          top: cy - discR * 0.9,
          width: discR * 1.8,
          height: discR * 1.8,
          borderRadius: "50%",
          border: `${2.5 * u}px solid ${alpha(onColor(palette, disc), 0.25 + bass * 0.5)}`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
}

function PulseRingDemo({ sound, ...props }: PulseRingProps) {
  return (
    <AbsoluteFill>
      <PulseRing {...props} />
      {sound && <Html5Audio src={resolveAudio(props.src)} />}
    </AbsoluteFill>
  );
}

export const pulseRingEntry = defineEntry<PulseRingProps>({
  id: "au-pulse-ring",
  category: "audio",
  title: "Anillo que late",
  description:
    "Un anillo que late con los graves: en cada golpe salen una onda expansiva y partículas, y alrededor gira un espectro radial. En el centro va un texto o tu propio contenido (una foto, la cámara).",
  component: PulseRingDemo,
  defaultProps: { src: "", label: "En vivo", particles: 14, sound: true },
  propsDoc: {
    src: "Audio a analizar: una ruta dentro de public/ (audio/voz.wav) o una URL. Vacío: el ritmo de prueba.",
    label: "Texto del centro, corto (se oculta si le pasás contenido como hijo).",
    particles: "Partículas que salen en cada golpe (0 para ninguna).",
    sound: "Si suena el audio analizado en la demo.",
  },
  durationInFrames: 240,
  stillFrame: 64,
  palette: "rojo-negro",
  tags: ["audio", "pulso", "anillo", "beat", "partículas", "música"],
  tips: [
    "Pasale una foto o la cámara como hijo y queda como indicador de «está hablando» para podcasts y streams.",
    "Reacciona a los graves: con voz sola el pulso es suave; con música con bombo, marca cada golpe.",
    "El componente solo analiza el audio: agregá también <Audio src={…} /> con el mismo archivo.",
  ],
});
