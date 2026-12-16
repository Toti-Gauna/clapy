import type { CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, progress, Sfx, useClapy } from "../../system";
import { capTopOf, clamp, fitBlock, fontCss, hump, stepRand } from "./_shared";

export type GlitchProps = {
  title: string;
  subtitle: string;
  sound: boolean;
};

const SLICES = 8;

/** Glitch title: sliced and shifted copies, split colors, scanlines and digital blocks that settle clean. */
export function Glitch({ title, subtitle, sound }: GlitchProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, palette: p, isPortrait, durationInFrames: D, fps } = useClapy();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const duo = p.kind === "duo";
  const EXIT = D - 16;

  // Glitch intensity: a big burst at the start, a small one in the middle, and one before leaving.
  const burst1 = frame < 16 ? 1 : 1 - EASE.out(progress(frame, 16, 14, (x) => x));
  const burst2 = 0.55 * hump(frame, 62, 7);
  const burst3 = progress(frame, EXIT - 4, 8, EASE.in);
  const I = clamp(Math.max(burst1, burst2, burst3));
  const step = frame < 30 ? 2 : 1;
  const sr = (key: string) => stepRand(key, frame, step);

  const { size, lines } = fitBlock(title.toUpperCase(), "condensed", box.width * 0.88, box.height * 0.5, {
    max: 320 * u,
    lineHeight: 0.98,
    maxLines: isPortrait ? 3 : 2,
  });
  const capH = 0.86 * size;
  const lineGap = 0.1 * size;
  const blockH = lines.length * capH + (lines.length - 1) * lineGap;
  const subSize = Math.max(24 * ut, Math.min(size * 0.14, 40 * ut));
  const top = cy - (blockH + (subtitle ? subSize * 2.2 : 0)) / 2;
  const pad = 0.2 * size;

  // The title as one block (all lines), drawn in a given color and offset.
  const block = (color: string, dx: number, dy: number, extra: CSSProperties = {}, key?: number) => (
    <div key={key} style={{ position: "absolute", left: 0, top: 0, width, height, transform: `translate(${dx}px, ${dy}px)`, ...extra }}>
      {lines.map((line, li) => (
        <div
          key={li}
          style={{
            ...fontCss("condensed", size),
            position: "absolute",
            left: cx,
            top: top + li * (capH + lineGap) - capTopOf("condensed", size),
            transform: "translateX(-50%)",
            color,
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );

  const appear = frame < 2 ? 0 : 1;
  const flicker = I > 0.6 && sr("flick") < 0.22 ? 0.25 : 1;
  const split = I * 22 * u + (I > 0 ? sr("split") * 10 * u * I : 0);
  const cA = duo ? p.ink : accentAt(p, 1);
  const cB = duo ? p.paper : accentAt(p, 2);

  // Slices: horizontal bands of the title, each shifted by a random amount.
  const cuts = Array.from({ length: SLICES - 1 }, (_, k) => sr(`cut${k}`)).sort((a, b) => a - b);
  const bands = [0, ...cuts, 1].slice(0, SLICES + 1);
  const y0 = top - pad;
  const y1 = top + blockH + pad;

  const blocks = Array.from({ length: 16 }, (_, k) => {
    const on = sr(`bon${k}`) < I * 0.75;
    if (!on) return null;
    const grid = 8 * u;
    const bw = Math.round(mix(3, 34, sr(`bw${k}`)) ** 1.25) * grid * 0.5;
    const bh = Math.round(mix(1, 7, sr(`bh${k}`))) * grid;
    const x = Math.round((box.x + sr(`bx${k}`) * box.width - bw / 2) / grid) * grid;
    const y = Math.round((y0 - 60 * u + sr(`by${k}`) * (y1 - y0 + 120 * u)) / grid) * grid;
    const pick = sr(`bc${k}`);
    const color = pick < 0.45 ? p.ink : pick < 0.8 ? accentAt(p, k) : p.paper;
    return <div key={k} style={{ position: "absolute", left: x, top: y, width: bw, height: bh, backgroundColor: color }} />;
  });

  // TV-off exit.
  const off = progress(frame, D - 9, 5, EASE.in);
  const offX = progress(frame, D - 4, 4, EASE.in);
  const sy = mix(1, 0.006, off);
  const sx = mix(1, 0, offX);

  const tc = (() => {
    const s = Math.floor(frame / fps);
    const f = frame % fps;
    return `00:00:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
  })();
  const subChars = Math.max(0, Math.floor((frame - 30) / 0.8));
  const subText = subtitle.toUpperCase();

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${off > 0 ? sx || 0.002 : 1}, ${sy})`, opacity: appear }}>
        {/* Split copies behind the title */}
        {I > 0.02 && (
          <>
            {block(cA, -split, 0, duo ? { opacity: 0.55 } : { opacity: 0.9 })}
            {!duo && block(cB, split, 0, { opacity: 0.9 })}
          </>
        )}
        {/* The title, sliced while glitching */}
        {I <= 0.02
          ? block(p.ink, 0, 0)
          : bands.slice(0, -1).map((b, k) => {
              const a = y0 + b * (y1 - y0);
              const z = y0 + bands[k + 1] * (y1 - y0);
              const shift = sr(`sh${k}`) < 0.45 ? 0 : (sr(`sx${k}`) * 2 - 1) * I * size * 0.5;
              return block(
                p.ink,
                shift,
                0,
                {
                  clipPath: `inset(${a}px 0 ${height - z}px 0)`,
                  opacity: flicker,
                },
                k,
              );
            })}
        {/* In dúo palettes a paper-colored copy cuts slivers out of the title */}
        {duo && I > 0.02 && block(cB, split * 0.8, 0, { clipPath: `inset(${y0 + sr("kc") * (y1 - y0) * 0.7}px 0 ${height - y1 + sr("kd") * (y1 - y0) * 0.3}px 0)` })}
        {blocks}

        {subText && (
          <div
            style={{
              ...fontCss("mono700", subSize, 0.26),
              position: "absolute",
              left: cx,
              top: top + blockH + subSize * 1.4,
              transform: "translateX(-50%)",
              paddingLeft: "0.26em",
              color: p.ink,
              opacity: I > 0.5 ? 0.4 : 1,
            }}
          >
            {subText.slice(0, subChars)}
            <span style={{ opacity: subChars < subText.length || Math.floor(frame / 8) % 2 === 0 ? 1 : 0, color: accentAt(p, 0) }}>█</span>
          </div>
        )}

        {/* Scanlines and a rolling scan bar */}
        <AbsoluteFill
          style={{
            backgroundImage: `repeating-linear-gradient(0deg, ${alpha(p.ink, 0.07)} 0 ${2 * u}px, ${alpha(p.ink, 0)} ${2 * u}px ${6 * u}px)`,
            backgroundPosition: `0 ${frame * 0.5 * u}px`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            width,
            top: ((frame * 9 * u) % (height + 300 * u)) - 150 * u,
            height: 150 * u,
            background: `linear-gradient(180deg, ${alpha(p.ink, 0)}, ${alpha(p.ink, 0.07)}, ${alpha(p.ink, 0)})`,
          }}
        />
        <div style={{ ...fontCss("mono700", 24 * ut, 0.16), position: "absolute", left: box.x, top: box.y, color: p.ink, display: "flex", alignItems: "center", gap: 12 * ut }}>
          <span style={{ display: "inline-block", width: 16 * ut, height: 16 * ut, backgroundColor: accentAt(p, 0), opacity: Math.floor(frame / 10) % 2 ? 0.25 : 1 }} />
          {I > 0.3 ? "SIN SEÑAL" : "SEÑAL OK"}
        </div>
        <div style={{ ...fontCss("mono400", 24 * ut, 0.1), position: "absolute", right: width - box.x - box.width, top: box.y, color: alpha(p.ink, 0.75) }}>{tc}</div>
      </AbsoluteFill>
      {off > 0 && offX < 1 && (
        <div
          style={{
            position: "absolute",
            left: cx - (box.width / 2) * (1 - offX),
            top: cy - 3 * u,
            width: box.width * (1 - offX) + 6 * u,
            height: 6 * u,
            backgroundColor: p.ink,
            opacity: clamp(off * 2),
          }}
        />
      )}
      <Sfx name="glitch" at={1} volume={0.6} enabled={sound} />
      <Sfx name="glitch" at={13} volume={0.4} enabled={sound} />
      <Sfx name="glitch" at={61} volume={0.3} enabled={sound} />
      <Sfx name="type" at={30} volume={0.3} enabled={sound} />
      <Sfx name="glitch" at={EXIT - 4} volume={0.45} enabled={sound} />
      <Sfx name="shutter" at={D - 9} volume={0.5} enabled={sound} />
    </AbsoluteFill>
  );
}

export const glitchEntry = defineEntry<GlitchProps>({
  id: "intro-glitch",
  category: "intros",
  title: "Glitch",
  description:
    "Título con falla digital: franjas desplazadas, copias corridas de color, líneas de barrido y bloques que titilan hasta que todo se acomoda; se apaga como un televisor viejo.",
  component: Glitch,
  defaultProps: { title: "Señal recuperada", subtitle: "Transmisión 01", sound: true },
  propsDoc: {
    title: "Título en mayúsculas condensadas (una a tres líneas).",
    subtitle: "Línea en mono que se escribe debajo, con cursor. Vacío para no mostrarla.",
    sound: "Si suenan los glitches, el tipeo y el apagado final.",
  },
  durationInFrames: 105,
  stillFrame: 9,
  palette: "neon",
  sounds: ["glitch", "type", "shutter"],
  tags: ["intro", "glitch", "digital", "falla", "tecnología", "tv"],
  tips: [
    "En paletas dúo las copias corridas se hacen con tinta y con papel (recortes), así que sigue funcionando en dos colores.",
    "Va muy bien en temas de tecnología, misterio o hackeo; combiná con «intro-terminal» para una serie.",
  ],
});
