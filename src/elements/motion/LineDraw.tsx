import { evolvePath, reversePath } from "@remotion/paths";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, progress, Sfx, useClapy } from "../../system";
import { Caption, smoothPath, type Pt } from "./_shared";

export type LineShape = "underline" | "circle" | "arrow" | "zigzag" | "check";

type Stroke = { d: string; from: number; to: number };

/** A hand-drawn loop that goes around a bit more than once and spirals slightly inward. */
function scribble(): string {
  const pts: Pt[] = [];
  const steps = 46;
  for (let k = 0; k <= steps; k++) {
    const s = k / steps;
    const a = -2.55 + s * 1.13 * Math.PI * 2;
    const wobble = 1 + 0.035 * Math.sin(a * 3 + 0.7);
    const drift = 1 - 0.07 * s;
    pts.push([100 + 93 * Math.cos(a) * wobble * drift + 3 * s, 50 + 41 * Math.sin(a) * wobble * drift - 2 * s]);
  }
  return smoothPath(pts);
}

function arrowHead(end: Pt, from: Pt, length: number): string {
  const a = Math.atan2(end[1] - from[1], end[0] - from[0]);
  const spread = (148 * Math.PI) / 180;
  const p1: Pt = [end[0] + length * Math.cos(a + spread), end[1] + length * Math.sin(a + spread)];
  const p2: Pt = [end[0] + length * Math.cos(a - spread), end[1] + length * Math.sin(a - spread)];
  return `M ${p1[0].toFixed(2)} ${p1[1].toFixed(2)} L ${end[0]} ${end[1]} L ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
}

/** Shapes drawn in a 200 × 100 box. `from`/`to`: when each stroke draws, as a fraction of the duration. */
const SHAPES: Record<LineShape, Stroke[]> = {
  underline: [
    { d: "M 8 56 C 56 48, 132 45, 194 51", from: 0, to: 0.64 },
    { d: "M 46 74 C 86 68, 130 67, 166 71", from: 0.42, to: 1 },
  ],
  circle: [{ d: scribble(), from: 0, to: 1 }],
  arrow: [
    { d: "M 14 84 C 44 36, 104 20, 172 36", from: 0, to: 0.72 },
    { d: arrowHead([172, 36], [104, 20], 26), from: 0.64, to: 1 },
  ],
  zigzag: [{ d: "M 8 64 L 31 36 L 54 64 L 77 36 L 100 64 L 123 36 L 146 64 L 169 36 L 192 64", from: 0, to: 1 }],
  check: [{ d: "M 40 54 L 78 86 L 162 12", from: 0, to: 1 }],
};

export type LineDrawProps = {
  shape: LineShape;
  /** Center of the shape box, 0 to 1 across the frame. */
  x: number;
  /** Center of the shape box, 0 to 1 down the frame. */
  y: number;
  /** Width of the shape box in u (its height is half of it). */
  width: number;
  /** Line thickness in u. */
  strokeWidth: number;
  /** Frame where the drawing starts. */
  delay: number;
  /** Frames it takes to draw. */
  duration: number;
  /** Frames it stays drawn before erasing itself (-1 = it stays). */
  hold: number;
  /** Accent number for the line color in multi palettes. */
  accent: number;
  sound: boolean;
};

/**
 * Draws a hand-made line (underline, circle scribble, arrow, zigzag or check) with evolvePath:
 * each stroke follows the last one, the shape settles with a tiny bump, and it can erase itself
 * from the start, like a marker.
 */
export function LineDraw({
  shape = "underline",
  x = 0.5,
  y = 0.5,
  width = 520,
  strokeWidth = 12,
  delay = 0,
  duration = 24,
  hold = -1,
  accent = 0,
  sound = true,
}: Partial<LineDrawProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, palette } = useClapy();
  const strokes = SHAPES[shape] ?? SHAPES.underline;
  const wPx = Math.max(20, width) * u;
  const hPx = wPx / 2;
  const sw = (strokeWidth * u * 200) / wPx;
  const color = palette.kind === "duo" ? palette.ink : accentAt(palette, accent);
  const end = delay + duration;
  const erasing = hold >= 0 && frame >= end + hold;
  const settle = 1 + 0.035 * Math.sin(Math.PI * progress(frame, end - 4, 12, EASE.out));
  return (
    <>
      <svg
        viewBox="0 0 200 100"
        width={wPx}
        height={hPx}
        style={{
          position: "absolute",
          left: W * x - wPx / 2,
          top: H * y - hPx / 2,
          overflow: "visible",
          transform: `scale(${settle})`,
        }}
      >
        {strokes.map((s, i) => {
          const start = delay + s.from * duration;
          const len = (s.to - s.from) * duration;
          const draw = progress(frame, start, len, EASE.inOut);
          if (draw <= 0) return null;
          let dash: { strokeDasharray: string; strokeDashoffset: number };
          if (erasing) {
            const e = progress(frame, end + hold + s.from * duration * 0.7, len * 0.7, EASE.in);
            if (e >= 1) return null;
            dash = evolvePath(1 - e, reversePath(s.d));
            return (
              <path
                key={i}
                d={reversePath(s.d)}
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={dash.strokeDasharray}
                strokeDashoffset={dash.strokeDashoffset}
              />
            );
          }
          dash = evolvePath(draw, s.d);
          return (
            <path
              key={i}
              d={s.d}
              fill="none"
              stroke={color}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={dash.strokeDasharray}
              strokeDashoffset={dash.strokeDashoffset}
            />
          );
        })}
      </svg>
      <Sfx name="swoosh" at={delay} volume={0.35} enabled={sound} />
    </>
  );
}

const WORDS: Record<LineShape, { word: string; label: string }> = {
  underline: { word: "clave", label: "Subrayado" },
  circle: { word: "esto", label: "Círculo" },
  arrow: { word: "acá", label: "Flecha" },
  zigzag: { word: "ojo", label: "Zigzag" },
  check: { word: "listo", label: "Tilde" },
};
const ORDER: LineShape[] = ["underline", "circle", "arrow", "zigzag", "check"];

/** A word with its annotation, laid out inside a cell (px). */
function AnnotatedWord({
  shape,
  cx,
  cy,
  cellW,
  cellH,
  delay,
  hold,
  index,
  stroke,
  sound,
}: {
  shape: LineShape;
  cx: number;
  cy: number;
  cellW: number;
  cellH: number;
  delay: number;
  hold: number;
  index: number;
  /** Line thickness in u. */
  stroke: number;
  sound: boolean;
}) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, palette, font } = useClapy();
  const { word } = WORDS[shape];
  const fs = Math.min(cellW * 0.17, cellH * 0.24);
  const estW = word.length * 0.74 * fs;
  const shifted = shape === "arrow" || shape === "check";
  const wordX = cx + (shifted ? cellW * 0.13 : 0);
  const wordLeft = wordX - estW / 2;
  const appear = progress(frame, delay - 8, 14, EASE.out);
  const leave = progress(frame, delay + 24 + hold + 10, 12, EASE.in);
  // Shape box (px): width and center for each annotation.
  let bw = cellW * 0.6;
  let bx = cx;
  let by = cy;
  if (shape === "underline") {
    bw = Math.max(estW * 1.35, cellW * 0.46);
    by = cy + 0.62 * fs - 0.05 * (bw / 2);
  } else if (shape === "circle") {
    bw = Math.max(estW * 1.9, cellW * 0.6);
  } else if (shape === "zigzag") {
    bw = Math.max(estW * 1.25, cellW * 0.34);
    by = cy + 0.9 * fs;
  } else if (shape === "arrow") {
    bw = cellW * 0.42;
    const endX = wordLeft - cellW * 0.06;
    const endY = cy + fs * 0.05;
    bx = endX - 0.86 * bw + bw / 2;
    by = endY - 0.36 * (bw / 2) + bw / 4;
  } else if (shape === "check") {
    bw = cellW * 0.26;
    bx = wordLeft - cellW * 0.04 - bw / 2;
    by = cy - fs * 0.05;
  }
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: wordX,
          top: cy,
          transform: `translate(-50%, -50%) translateY(${(1 - appear) * 18 * u}px)`,
          opacity: appear * (1 - leave),
          fontFamily: font.display,
          fontWeight: 700,
          fontSize: fs,
          lineHeight: 1,
          color: palette.ink,
          whiteSpace: "nowrap",
        }}
      >
        {word}
      </div>
      <LineDraw
        shape={shape}
        x={bx / W}
        y={by / H}
        width={bw / u}
        strokeWidth={stroke}
        delay={delay}
        duration={24}
        hold={hold}
        accent={index}
        sound={sound}
      />
    </>
  );
}

type LineDrawDemoProps = { shape: LineShape | "all"; strokeWidth: number; sound: boolean };

function LineDrawDemo({ shape, strokeWidth, sound }: LineDrawDemoProps) {
  const { box, u, palette, isLandscape } = useClapy();
  const end = 118;
  if (shape !== "all") {
    return (
      <AbsoluteFill>
        <AnnotatedWord
          shape={shape}
          cx={box.x + box.width / 2}
          cy={box.y + box.height / 2}
          cellW={box.width * 0.9}
          cellH={box.height * 0.7}
          delay={12}
          hold={end - 36}
          index={0}
          stroke={strokeWidth * 1.6}
          sound={sound}
        />
      </AbsoluteFill>
    );
  }
  const cols = isLandscape ? 3 : 2;
  const rows = Math.ceil(ORDER.length / cols);
  const cellW = box.width / cols;
  const cellH = box.height / rows;
  const line = alpha(palette.ink, 0.16);
  return (
    <AbsoluteFill>
      {Array.from({ length: cols - 1 }, (_, i) => (
        <div key={`v${i}`} style={{ position: "absolute", left: box.x + cellW * (i + 1), top: box.y, width: 1.5 * u, height: box.height, backgroundColor: line }} />
      ))}
      {Array.from({ length: rows - 1 }, (_, i) => (
        <div key={`h${i}`} style={{ position: "absolute", left: box.x, top: box.y + cellH * (i + 1), width: box.width, height: 1.5 * u, backgroundColor: line }} />
      ))}
      {ORDER.map((s, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const left = box.x + col * cellW;
        const top = box.y + row * cellH;
        const delay = 10 + i * 8;
        return (
          <div key={s}>
            <div style={{ position: "absolute", left: left + 22 * u, top: top + 20 * u }}>
              <Caption size={18}>{`0${i + 1} · ${WORDS[s].label}`}</Caption>
            </div>
            <AnnotatedWord
              shape={s}
              cx={left + cellW / 2}
              cy={top + cellH / 2 + 8 * u}
              cellW={cellW}
              cellH={cellH}
              delay={delay}
              hold={end - delay - 24}
              index={i}
              stroke={strokeWidth}
              sound={sound && i === 0}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

export const lineDrawEntry = defineEntry<LineDrawDemoProps>({
  id: "mg-line-draw",
  category: "motion",
  title: "Trazos a mano",
  description:
    "Líneas que se dibujan solas para señalar: subrayado, círculo a mano, flecha, zigzag y tilde. Se trazan con evolvePath y se pueden borrar solas desde el comienzo, como un marcador.",
  component: LineDrawDemo,
  defaultProps: { shape: "all", strokeWidth: 12, sound: true },
  propsDoc: {
    shape: "Qué trazo: underline, circle, arrow, zigzag o check («all» muestra los cinco en la demo).",
    strokeWidth: "Grosor de la línea en unidades u.",
    sound: "Si suena un «swoosh» suave al empezar a dibujar.",
  },
  durationInFrames: 150,
  stillFrame: 80,
  palette: "azul-blanco",
  sounds: ["swoosh"],
  tags: ["trazo", "subrayado", "flecha", "círculo", "tilde", "anotación", "dibujo"],
  tips: [
    "Usá LineDraw con x, y y width para marcar una palabra de un título o una parte de una grabación de pantalla.",
    "Dibujá en 20–28 cuadros: más rápido parece un error, más lento aburre.",
    "Con hold ≥ 0 se borra solo: ideal para señalar algo y despejar la pantalla.",
  ],
});
