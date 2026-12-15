import { AbsoluteFill, Html5Audio, interpolateColors, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, onColor, pop, progress, useClapy } from "../../system";
import { accentOn, EM, fitLines, MaskLine } from "../frames/_shared";
import { bassAt, clock, resolveAudio, spectrumAt, SpectrumBars, useAudio } from "./_shared";

export type AudiogramProps = {
  /** Audio to analyze: a path in public/ (audio/episodio.mp3) or a URL. Empty: the demo beat. */
  src: string;
  kicker: string;
  title: string;
  speaker: string;
  role: string;
  /** Letters in the avatar. Empty: taken from the speaker's name. */
  initials: string;
  sound: boolean;
};

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Podcast-style audiogram card: kicker, episode title, speaker with an avatar (initials in a
 * circle that pulses with the voice), a live waveform and a progress bar with times. Side by side
 * in landscape; stacked and centered in portrait; compact in square. It only analyzes the audio:
 * play it with your own <Audio>.
 */
export function Audiogram({ src, kicker, title, speaker, role, initials }: Omit<AudiogramProps, "sound">) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, u, ut, box, palette, font, isPortrait, isLandscape } = useClapy();
  const data = useAudio(src);
  const bass = bassAt(data, frame, fps);

  // Card and colors (the card is the ink; everything on it reads in paper or a readable accent).
  const cardBg = palette.ink;
  const fg = onColor(palette, cardBg);
  const hi = palette.kind === "multi" ? accentOn(palette, 2, cardBg) : fg;
  const cw = isLandscape ? Math.min(box.width, 1560 * u) : box.width;
  const ch = isLandscape ? Math.min(box.height * 0.86, cw * 0.52) : isPortrait ? box.height : box.height * 0.94;
  const cx = box.x + (box.width - cw) / 2;
  const cy = box.y + (box.height - ch) / 2;
  const pad = (isLandscape ? 64 : 56) * u;
  const radius = 40 * u;

  // Timeline.
  const exitAt = durationInFrames - 18;
  const open = progress(frame, 0, 22, EASE.out) * (1 - progress(frame, exitAt, 16, EASE.in));
  const out = progress(frame, exitAt - 6, 10, EASE.in);
  const show = (at: number) => progress(frame, at, 16, EASE.out) * (1 - out);

  // Sizes.
  const innerW = cw - pad * 2;
  const D = isLandscape ? Math.min(ch - pad * 2 - 40 * u, cw * 0.27) : isPortrait ? Math.min(innerW * 0.44, ch * 0.24) : Math.min(ch * 0.2, innerW * 0.24);
  const textW = isLandscape ? innerW - D - 72 * u : innerW;
  const titleFit = fitLines(title, {
    width: textW,
    maxSize: (isLandscape ? 66 : isPortrait ? 62 : 58) * ut,
    em: EM.display,
    maxLines: 3,
    maxHeight: ch * (isLandscape ? 0.36 : isPortrait ? 0.24 : 0.3),
    lineHeight: 1.1,
  });
  const nBars = isLandscape ? 56 : isPortrait ? 34 : 44;
  const waveH = isLandscape ? ch * 0.2 : isPortrait ? ch * 0.12 : ch * 0.16;
  const values = spectrumAt(data, frame, fps, nBars);
  const waveGrow = (i: number) => {
    const d = Math.abs(i - (nBars - 1) / 2) / ((nBars - 1) / 2);
    return progress(frame, 24 + d * 10, 14, EASE.out) * (1 - out);
  };
  const waveColor =
    palette.kind === "multi"
      ? (i: number) => {
          const stops = [accentOn(palette, 0, cardBg), accentOn(palette, 2, cardBg), accentOn(palette, 4, cardBg)];
          return interpolateColors(i / Math.max(1, nBars - 1), [0, 0.5, 1], stops);
        }
      : () => fg;
  const total = data ? data.durationInSeconds : durationInFrames / fps;
  const elapsed = Math.min(total, frame / fps);
  const bar = Math.min(1, elapsed / Math.max(0.001, total));
  const letters = (initials || initialsOf(speaker)).slice(0, 3);
  const avatarPop = pop(frame, fps, 8) * (1 - out);

  const avatar = (
    <div style={{ position: "relative", width: D, height: D, flexShrink: 0, transform: `scale(${Math.max(0, avatarPop)})` }}>
      <div
        style={{
          position: "absolute",
          inset: -(10 * u + bass * 16 * u),
          borderRadius: "50%",
          border: `${4 * u}px solid ${alpha(hi, 0.3 + bass * 0.6)}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          backgroundColor: hi,
          color: onColor(palette, hi),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: font.display,
          fontWeight: 800,
          fontSize: D * (letters.length > 2 ? 0.26 : 0.34),
          letterSpacing: "-0.02em",
        }}
      >
        {letters}
      </div>
    </div>
  );

  const kickerEl = kicker ? (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12 * ut,
        fontFamily: font.mono,
        fontWeight: 700,
        fontSize: 22 * ut,
        letterSpacing: "0.2em",
        textTransform: "uppercase",
        opacity: show(12),
        transform: `translateY(${(1 - show(12)) * 10 * u}px)`,
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ width: 12 * ut, height: 12 * ut, borderRadius: "50%", backgroundColor: hi, opacity: 0.5 + 0.5 * Math.abs(Math.cos(frame / 14)) }} />
      {kicker}
    </div>
  ) : null;

  const titleEl = (
    <div style={{ fontFamily: font.display, fontWeight: 800, fontSize: titleFit.size, lineHeight: 1.1, letterSpacing: "-0.02em", textAlign: isPortrait ? "center" : "left" }}>
      {titleFit.lines.map((l, i) => (
        <MaskLine key={i} p={progress(frame, 16 + i * 4, 18, EASE.out)} out={out} style={{ display: "flex", justifyContent: isPortrait ? "center" : "flex-start" }}>
          {l}
        </MaskLine>
      ))}
    </div>
  );

  const speakerEl = (
    <div style={{ opacity: show(22), transform: `translateY(${(1 - show(22)) * 10 * u}px)`, textAlign: isPortrait ? "center" : "left", fontFamily: font.ui }}>
      <div style={{ fontWeight: 800, fontSize: 30 * ut, letterSpacing: "-0.01em" }}>{speaker}</div>
      {role ? <div style={{ fontWeight: 400, fontSize: 22 * ut, opacity: 0.75, marginTop: 4 * ut }}>{role}</div> : null}
    </div>
  );

  const progressEl = (
    <div style={{ width: textW, opacity: show(30) }}>
      <div style={{ position: "relative", height: 6 * u, borderRadius: 6 * u, backgroundColor: alpha(fg, 0.22) }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${bar * 100}%`, borderRadius: 6 * u, backgroundColor: hi }} />
        <div
          style={{
            position: "absolute",
            left: `${bar * 100}%`,
            top: 3 * u - 10 * u,
            width: 20 * u,
            height: 20 * u,
            marginLeft: -10 * u,
            borderRadius: "50%",
            backgroundColor: hi,
          }}
        />
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 14 * ut,
          fontFamily: font.mono,
          fontSize: 20 * ut,
          letterSpacing: "0.06em",
          opacity: 0.8,
        }}
      >
        <span>{clock(elapsed)}</span>
        <span>{clock(total)}</span>
      </div>
    </div>
  );

  const wave = (
    <SpectrumBars values={values} width={textW} height={waveH} mirrored barStyle="rounded" color={waveColor} grow={waveGrow} minBar={3 * u} fill={0.55} />
  );

  let content;
  if (isLandscape) {
    content = (
      <div style={{ position: "absolute", inset: pad, display: "flex", alignItems: "center", gap: 72 * u }}>
        {avatar}
        <div style={{ width: textW, display: "flex", flexDirection: "column", gap: 22 * u }}>
          {kickerEl}
          {titleEl}
          {speakerEl}
          <div style={{ marginTop: 8 * u }}>{wave}</div>
          {progressEl}
        </div>
      </div>
    );
  } else if (isPortrait) {
    content = (
      <div style={{ position: "absolute", inset: pad, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
        {kickerEl}
        {avatar}
        {speakerEl}
        {titleEl}
        {wave}
        {progressEl}
      </div>
    );
  } else {
    content = (
      <div style={{ position: "absolute", inset: pad, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 36 * u }}>
          {avatar}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 * u }}>
            {kickerEl}
            {speakerEl}
          </div>
        </div>
        {titleEl}
        {wave}
        {progressEl}
      </div>
    );
  }

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          width: cw,
          height: ch,
          borderRadius: radius,
          backgroundColor: cardBg,
          color: fg,
          clipPath: `inset(${(1 - open) * 50}% 0 ${(1 - open) * 50}% 0 round ${radius}px)`,
          transform: `translateY(${(1 - open) * 30 * u}px)`,
        }}
      >
        {content}
      </div>
    </AbsoluteFill>
  );
}

function AudiogramDemo({ sound, ...props }: AudiogramProps) {
  return (
    <AbsoluteFill>
      <Audiogram {...props} />
      {sound && <Html5Audio src={resolveAudio(props.src)} />}
    </AbsoluteFill>
  );
}

export const audiogramEntry = defineEntry<AudiogramProps>({
  id: "au-audiogram",
  category: "audio",
  title: "Audiograma de podcast",
  description:
    "Una tarjeta de audiograma para compartir un fragmento de podcast: título del episodio, quién habla con un avatar de iniciales que late con la voz, la onda en vivo y una barra de progreso con tiempos.",
  component: AudiogramDemo,
  defaultProps: {
    src: "",
    kicker: "Podcast · Episodio 12",
    title: "Cómo se arma un video en una tarde",
    speaker: "Martina Sol",
    role: "Diseñadora de motion",
    initials: "",
    sound: true,
  },
  propsDoc: {
    src: "Audio a analizar: una ruta dentro de public/ (audio/episodio.mp3) o una URL. Vacío: el ritmo de prueba.",
    kicker: "Etiqueta chica de arriba: nombre del programa, número de episodio (vacía para ocultarla).",
    title: "Título del episodio o frase destacada. Se corta en hasta 3 líneas y se ajusta solo.",
    speaker: "Nombre de quien habla.",
    role: "Una línea debajo del nombre: rol, cargo o programa (vacía para ocultarla).",
    initials: "Letras del avatar (hasta 3). Vacío: las iniciales del nombre.",
    sound: "Si suena el audio analizado en la demo.",
  },
  durationInFrames: 240,
  stillFrame: 76,
  palette: "menta-tinta",
  tags: ["podcast", "audiograma", "audio", "onda", "redes", "vertical"],
  tips: [
    "Pensado para recortes de podcast en vertical y cuadrado: exportá en vertical-1080 o square.",
    "La barra de progreso avanza según la duración del audio analizado: usá un archivo recortado al fragmento que mostrás.",
    "El componente solo analiza el audio: agregá también <Audio src={…} /> con el mismo archivo.",
  ],
});
