import { useId, useMemo, type ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, mix, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, lineMetrics, tokenize, useFontsReady, type TextFont } from "../text/_shared";
import { accentRise, beatLen, fitCaption, fitWordLines, glyphs, glyphWidths, readableAccent } from "./_shared";

export type VideoTypeProps = {
  text: string;
  /** Small line under the word (empty to hide it). */
  subtitle: string;
  bpm: number;
  sound: boolean;
};

const FONT = fontSpec("condensed", true, { tracking: 0.015 });
const SUB = fontSpec("mono", true, { tracking: 0.16 });
const PITCH = 0.98;
/** Frames of the dive through the letter. */
const DIVE = 20;

type Letter = { ch: string; x: number; baseline: number; line: number; order: number };

/**
 * Finds where to dive: the point deepest inside the letters (the middle of a thick stem), near the
 * center of the word. Draws the letters on a small canvas and runs a distance transform.
 */
function diveTarget(letters: Letter[], font: TextFont, size: number, fallback: { x: number; y: number; r: number }, ready: boolean) {
  if (!ready || typeof document === "undefined" || letters.length === 0) return fallback;
  const k = Math.min(1, 160 / size);
  const minX = Math.min(...letters.map((l) => l.x)) - size;
  const maxX = Math.max(...letters.map((l) => l.x)) + 2 * size;
  const minY = Math.min(...letters.map((l) => l.baseline)) - 1.4 * size;
  const maxY = Math.max(...letters.map((l) => l.baseline)) + 0.4 * size;
  const W = Math.max(8, Math.ceil((maxX - minX) * k));
  const H = Math.max(8, Math.ceil((maxY - minY) * k));
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return fallback;
  ctx.font = `${font.weight} ${size * k}px "${font.family}"`;
  ctx.fillStyle = "#fff";
  letters.forEach((l) => ctx.fillText(l.ch, (l.x - minX) * k, (l.baseline - minY) * k));
  const data = ctx.getImageData(0, 0, W, H).data;
  // Chamfer distance to the nearest pixel outside the letters (two passes).
  const d = new Float32Array(W * H);
  const BIG = 1e6;
  for (let i = 0; i < W * H; i++) d[i] = data[i * 4 + 3] > 127 ? BIG : 0;
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[y * W + x]);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (d[i] === 0) continue;
      d[i] = Math.min(d[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414);
    }
  }
  for (let y = H - 1; y >= 0; y--) {
    for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x;
      if (d[i] === 0) continue;
      d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414);
    }
  }
  const cx = (fallback.x - minX) * k;
  const cy = (fallback.y - minY) * k;
  let best = { score: 0, x: fallback.x, y: fallback.y, r: fallback.r };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dist = d[y * W + x];
      if (dist <= 0 || dist >= BIG) continue;
      const score = dist * Math.exp(-(((x - cx) / (0.3 * W)) ** 2)) * Math.exp(-(((y - cy) / (0.6 * H)) ** 2));
      if (score > best.score) best = { score, x: x / k + minX, y: y / k + minY, r: dist / k };
    }
  }
  return best;
}

/**
 * A giant word that works as a window: the footage (children) only shows inside the letters.
 * The letters grow from their baseline on the beat, hold breathing with the music and then the
 * camera dives through a thick stem until the footage fills the frame.
 */
export function VideoType({ text, subtitle, bpm, sound, children }: VideoTypeProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, fps, palette, durationInFrames, isPortrait } = useClapy();
  const ready = useFontsReady();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const words = tokenize(text).words.map((w) => w.toUpperCase());
  const sub = String(subtitle ?? "").trim();
  const caption = useMemo(() => fitCaption(sub, SUB, ready, box.width * 0.96, 28 * ut), [sub, ready, box.width, ut]);
  const subSize = caption.size;
  const subRoom = sub ? (1.2 + 1.2 * caption.lines.length) * subSize : 0;
  const m = lineMetrics(FONT.family, 1);
  const track = FONT.tracking ?? 0;

  const { size, lines } = useMemo(
    () =>
      fitWordLines(words, FONT, ready, {
        width: box.width * (isPortrait ? 0.98 : 0.96),
        height: (box.height - subRoom) * (isPortrait ? 0.72 : 0.86),
        max: 1000 * ut,
        lineHeight: PITCH,
        maxLines: isPortrait ? 3 : 2,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(words), ready, box.width, box.height, isPortrait, ut, subRoom],
  );
  const rise = accentRise(lines[0] ?? "");
  const blockH = ((lines.length - 1) * PITCH + m.cap + rise) * size;
  const top = box.y + (box.height - blockH - subRoom) / 2;
  const cx = box.x + box.width / 2;

  // Letters one by one (no kerning), so each can grow on its own.
  const letters = useMemo(() => {
    const out: Letter[] = [];
    let order = 0;
    lines.forEach((line, li) => {
      const chars = glyphs(line);
      const w = glyphWidths(chars, FONT, ready).map((v) => (v / 100) * size);
      const total = w.reduce((a, b) => a + b, 0) + track * size * (chars.length - 1);
      let x = cx - total / 2;
      const baseline = top + (rise + m.cap + li * PITCH) * size;
      chars.forEach((ch, i) => {
        if (ch.trim()) out.push({ ch, x, baseline, line: li, order: order++ });
        x += w[i] + track * size;
      });
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(lines), size, ready, cx, top, rise]);

  const fallback = { x: cx, y: top + (rise + m.cap / 2) * size, r: 0.08 * size };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const target = useMemo(() => diveTarget(letters, FONT, size, fallback, ready), [letters, size, ready]);

  // Timeline: letters grow in on half beats, the word breathes on the beat, then the dive.
  const beat = beatLen(bpm, fps);
  const T0 = 3;
  const each = Math.min(beat / 2, (1.5 * beat) / Math.max(1, letters.length - 1));
  const diveAt = durationInFrames - DIVE - 26;
  const dive = progress(frame, diveAt, DIVE, EASE.linear);
  const diag = Math.hypot(width, height);
  const sMax = Math.max(2, (1.15 * diag) / Math.max(4, 2 * target.r));
  const e = EASE.in(dive);
  const S = Math.pow(sMax, e);
  const breathe = frame < diveAt ? 1 + 0.012 * Math.exp(-((((frame - T0) % beat) + beat) % beat) / 4) : 1;
  const px = mix(target.x, width / 2, EASE.inOut(dive));
  const py = mix(target.y, height / 2, EASE.inOut(dive));
  const zoom = `translate(${px} ${py}) scale(${S * breathe}) translate(${-target.x} ${-target.y})`;
  const revealed = dive >= 1;
  const footScale = mix(1.14, 1, EASE.inOut(dive)) * (1 + 0.02 * progress(frame, 0, diveAt, EASE.linear));

  // The bounce of the letters may not push the word out of the box (tight in 21:9, where it is as tall as it can be).
  const room = Math.max(0, top - box.y) / ((rise + m.cap) * size);
  const bounce = Math.min(1, room / 0.1);
  const grow = (l: Letter) => {
    const g = progress(frame, T0 + l.order * each, 9, EASE.back);
    return g > 1 ? 1 + (g - 1) * bounce : g;
  };
  const letterEls = (keyPrefix: string) =>
    letters.map((l) => {
      const g = grow(l);
      if (g <= 0.001) return null;
      return (
        <text
          key={`${keyPrefix}${l.order}`}
          x={l.x}
          y={l.baseline}
          fontFamily={FONT.family}
          fontWeight={FONT.weight}
          fontSize={size}
          transform={`${zoom} translate(0 ${l.baseline}) scale(1 ${g}) translate(0 ${-l.baseline})`}
        >
          {l.ch}
        </text>
      );
    });

  const ink = palette.ink;
  const outlineW = Math.max(1.5, 2.5 * u) / S;
  const outlineOp = 1 - progress(frame, diveAt, DIVE * 0.5, EASE.out);
  const subIn = progress(frame, T0 + 1.5 * beat + 6, 12, EASE.out) * (1 - progress(frame, diveAt - 6, 8, EASE.in));
  const mSub = lineMetrics(SUB.family, 1);
  const subTop = top + blockH + 0.9 * subSize;
  return (
    <AbsoluteFill>
      <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id={`kin-vt-c-${uid}`} clipPathUnits="userSpaceOnUse">
            {letterEls("c")}
          </clipPath>
          <mask id={`kin-vt-m-${uid}`} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
            <rect x={0} y={0} width={width} height={height} fill="white" />
            <g fill="black">{letterEls("m")}</g>
          </mask>
        </defs>
      </svg>
      <AbsoluteFill style={{ clipPath: revealed ? undefined : `url(#kin-vt-c-${uid})` }}>
        <AbsoluteFill style={{ transform: `scale(${footScale})` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {outlineOp > 0 && (
        <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, opacity: outlineOp }}>
          <g mask={`url(#kin-vt-m-${uid})`}>
            <g fill="none" stroke={alpha(ink, 0.9)} strokeWidth={2 * outlineW} strokeLinejoin="round">
              {letterEls("o")}
            </g>
          </g>
        </svg>
      )}
      {sub &&
        subIn > 0 &&
        caption.lines.map((line, i) => (
          <div
            key={i}
            style={{
              ...fontStyle(SUB, subSize),
              position: "absolute",
              left: cx,
              top: subTop + (i * 1.3 - mSub.capTop) * subSize + (1 - subIn) * 0.6 * subSize,
              lineHeight: `${subSize}px`,
              whiteSpace: "nowrap",
              color: palette.kind === "multi" ? readableAccent(palette, 0, palette.paper, 4.5) : ink,
              opacity: subIn,
              transform: "translateX(-50%)",
              marginLeft: ((SUB.tracking ?? 0) * subSize) / 2,
            }}
          >
            {line}
          </div>
        ))}
      <Sfx name="swish-up" at={T0} volume={0.35} enabled={sound} />
      {sub && <Sfx name="tick" at={Math.round(T0 + 1.5 * beat + 6)} volume={0.3} enabled={sound} />}
      <Sfx name="whoosh" at={diveAt} volume={0.5} enabled={sound} />
      <Sfx name="hit" at={diveAt + DIVE} volume={0.4} enabled={sound} />
    </AbsoluteFill>
  );
}

function VideoTypeDemo(props: VideoTypeProps) {
  return (
    <VideoType {...props}>
      <FakeCamera />
    </VideoType>
  );
}

export const videoTypeEntry = defineEntry<VideoTypeProps>({
  id: "kin-video-type",
  category: "kinetic",
  title: "Video dentro del texto",
  description:
    "Una palabra gigante hace de ventana: el video (children) solo se ve adentro de las letras, que crecen al ritmo y respiran en cada pulso. Al final la cámara se mete por el palo más grueso de una letra hasta que el video llena el cuadro.",
  component: VideoTypeDemo,
  defaultProps: {
    text: "Mirá",
    subtitle: "Reel de Estudio Sol",
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    text: "La palabra ventana (va en mayúsculas). Corta y gruesa deja ver más video: de 3 a 7 letras.",
    subtitle: "Renglón chico debajo de la palabra; se va antes del zoom. Vacío para ocultarlo.",
    bpm: "Pulsos por minuto: las letras crecen en medios pulsos y la palabra late en cada pulso.",
    sound: "Si suenan la subida de las letras, un tic con el subtítulo, el whoosh del zoom y un golpe al llenar el cuadro.",
  },
  durationInFrames: 150,
  stillFrame: 60,
  palette: "crema-tinta",
  sounds: ["swish-up", "tick", "whoosh", "hit"],
  tags: ["video", "máscara", "texto", "ventana", "zoom", "intro"],
  tips: [
    'Poné tu video como children: <VideoType text="Mirá">…tu video…</VideoType>. En la vitrina se ve una cámara de prueba.',
    "El zoom termina 26 cuadros antes del final: encadená tu video a pantalla completa justo después.",
    "Palabras de letras gruesas y pocas (MIRÁ, VER, HOY) muestran más video que las largas.",
  ],
});
