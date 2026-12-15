import { AbsoluteFill, Html5Audio, interpolateColors, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, progress, useClapy } from "../../system";
import { bassAt, peaksAt, resolveAudio, spectrumAt, SpectrumBars, useAudio, type BarStyle } from "./_shared";

export type WaveformProps = {
  /** Audio to analyze: a path in public/ (audio/voz.wav) or a URL. Empty: the demo beat. */
  src: string;
  /** Number of bars in landscape (fewer in square and portrait). */
  bars: number;
  mirrored: boolean;
  barStyle: BarStyle;
  /** Small caption at the top. Empty: none. */
  label: string;
  sound: boolean;
};

const AXIS = [
  { hz: 40, text: "40 Hz" },
  { hz: 250, text: "250" },
  { hz: 1000, text: "1 kHz" },
  { hz: 4000, text: "4 kHz" },
  { hz: 9000, text: "9 kHz" },
];

/** Frame number → "00:03:12" (minutes, seconds, frames). */
function timecode(frame: number, fps: number): string {
  const f = Math.max(0, frame);
  const s = Math.floor(f / fps);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(f % fps)}`;
}

/**
 * Spectrum bars that react to an audio track (they only analyze it: play the audio with your own
 * <Audio>). With a caption, a timecode and a frequency ruler; bars grow in from the center and
 * fold away at the end of the Sequence.
 */
export function Waveform({ src, bars, mirrored, barStyle, label }: Omit<WaveformProps, "sound">) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, u, ut, box, palette, font, isPortrait, isSquare } = useClapy();
  const data = useAudio(src);
  const n = Math.max(8, Math.min(128, Math.round(bars * (isPortrait ? 0.55 : isSquare ? 0.75 : 1))));
  const values = spectrumAt(data, frame, fps, n);
  const peaks = peaksAt(data, frame, fps, n);
  const bass = bassAt(data, frame, fps);

  const areaH = box.height * (isPortrait ? 0.4 : 0.46);
  const areaY = box.y + box.height * 0.52 - areaH / 2;
  const mid = (n - 1) / 2;
  const exitAt = durationInFrames - 22;
  const grow = (i: number) => {
    const d = Math.abs(i - mid) / Math.max(1, mid);
    return progress(frame, 2 + d * 12, 16, EASE.out) * (1 - progress(frame, exitAt + (1 - d) * 8, 12, EASE.in));
  };
  const color =
    palette.kind === "multi"
      ? (i: number) => interpolateColors(i / Math.max(1, n - 1), palette.accents.map((_, k) => k / Math.max(1, palette.accents.length - 1)), palette.accents)
      : () => palette.ink;
  const peakColor = palette.kind === "multi" ? palette.ink : alpha(palette.ink, 0.55);

  const head = progress(frame, 6, 16, EASE.out) * (1 - progress(frame, exitAt + 4, 12, EASE.in));
  const capSize = 22 * ut;
  const ruler = progress(frame, 10, 20, EASE.out) * (1 - progress(frame, exitAt, 14, EASE.in));
  const log = (hz: number) => Math.log(hz / 40) / Math.log(9000 / 40);

  return (
    <AbsoluteFill>
      {/* Header: caption with a dot that beats, and the timecode. */}
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.width,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 24 * ut,
          color: palette.ink,
          fontFamily: font.mono,
          fontWeight: 700,
          fontSize: capSize,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          opacity: head,
          transform: `translateY(${(1 - head) * -16 * u}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 * ut, minWidth: 0 }}>
          <div
            style={{
              width: capSize * 0.62,
              height: capSize * 0.62,
              flexShrink: 0,
              borderRadius: "50%",
              backgroundColor: palette.kind === "multi" ? palette.accents[0] : palette.ink,
              transform: `scale(${0.7 + bass * 0.6})`,
            }}
          />
          <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</div>
        </div>
        <div style={{ flexShrink: 0, fontWeight: 400, letterSpacing: "0.08em" }}>{timecode(frame, fps)}</div>
      </div>
      {/* Bars. */}
      <div style={{ position: "absolute", left: box.x, top: areaY }}>
        <SpectrumBars
          values={values}
          peaks={peaks}
          width={box.width}
          height={areaH}
          mirrored={mirrored}
          barStyle={barStyle}
          color={color}
          peakColor={peakColor}
          grow={grow}
          minBar={3 * u}
        />
      </div>
      {/* Ruler: baseline and frequency marks. */}
      <div style={{ position: "absolute", left: box.x, top: areaY + areaH + 28 * u, width: box.width, opacity: ruler }}>
        <div style={{ height: Math.max(1, 2 * u), backgroundColor: alpha(palette.ink, 0.35), transform: `scaleX(${ruler})`, transformOrigin: "0 0" }} />
        {AXIS.map((a, i) => (
          <div
            key={a.hz}
            style={{
              position: "absolute",
              top: 12 * u,
              left: log(a.hz) * box.width,
              transform: `translateX(${i === 0 ? "0" : i === AXIS.length - 1 ? "-100%" : "-50%"})`,
              color: alpha(palette.ink, 0.6),
              fontFamily: font.mono,
              fontSize: 17 * ut,
              letterSpacing: "0.06em",
              whiteSpace: "nowrap",
            }}
          >
            {a.text}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}

function WaveformDemo({ sound, ...props }: WaveformProps) {
  return (
    <AbsoluteFill>
      <Waveform {...props} />
      {sound && <Html5Audio src={resolveAudio(props.src)} />}
    </AbsoluteFill>
  );
}

export const waveformEntry = defineEntry<WaveformProps>({
  id: "au-waveform",
  category: "audio",
  title: "Barras de espectro",
  description:
    "Barras que bailan con el audio (graves a la izquierda, agudos a la derecha), con opción espejada, barras redondeadas, cuadradas o en segmentos, marcas de pico y un código de tiempo.",
  component: WaveformDemo,
  defaultProps: { src: "", bars: 48, mirrored: true, barStyle: "rounded", label: "Ritmo de prueba · 120 BPM", sound: true },
  propsDoc: {
    src: "Audio a analizar: una ruta dentro de public/ (audio/voz.wav) o una URL. Vacío: el ritmo de prueba.",
    bars: "Cantidad de barras en horizontal (en cuadrado se usa el 75 % y en vertical el 55 %).",
    mirrored: "Barras espejadas: crecen hacia arriba y hacia abajo desde una línea central.",
    barStyle: "Forma de las barras: rounded (redondeadas), square (rectas) o segments (en segmentos, tipo vúmetro).",
    label: "Texto chico arriba a la izquierda (vacío para ocultarlo).",
    sound: "Si suena el audio analizado en la demo.",
  },
  durationInFrames: 240,
  stillFrame: 46,
  palette: "neon",
  tags: ["audio", "espectro", "ecualizador", "barras", "música", "podcast"],
  tips: [
    "El componente solo analiza el audio: en tu video agregá también <Audio src={…} /> con el mismo archivo.",
    "Para voz, 32 a 48 barras redondeadas y espejadas se ven mejor; para música con mucho ritmo, probá segments.",
    "Va bien sobre un fondo liso o detrás de un titular; en vertical dejá libre el tercio de abajo.",
  ],
});
