import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, progress, Sfx, useClapy } from "../../system";
import { capTopOf, fitSize, fontCss, textWidth } from "./_shared";

export type GridBuildProps = {
  title: string;
  subtitle: string;
  sound: boolean;
};

/** 5×7 pixel font: 7 rows of 5 bits per character. */
const PIXEL: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 17, 25, 21, 19, 17, 17],
  Ñ: [14, 0, 17, 25, 21, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  "0": [14, 17, 19, 21, 25, 17, 14],
  "1": [4, 12, 4, 4, 4, 4, 14],
  "2": [14, 17, 1, 2, 4, 8, 31],
  "3": [31, 2, 4, 2, 1, 17, 14],
  "4": [2, 6, 10, 18, 31, 2, 2],
  "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [6, 8, 16, 30, 17, 17, 14],
  "7": [31, 1, 2, 4, 8, 8, 8],
  "8": [14, 17, 17, 14, 17, 17, 14],
  "9": [14, 17, 17, 15, 1, 2, 12],
  "!": [4, 4, 4, 4, 4, 0, 4],
  "¡": [4, 0, 4, 4, 4, 4, 4],
  "?": [14, 17, 1, 2, 4, 0, 4],
  "¿": [4, 0, 4, 8, 16, 17, 14],
  ".": [0, 0, 0, 0, 0, 12, 12],
  ",": [0, 0, 0, 0, 12, 4, 8],
  "-": [0, 0, 0, 31, 0, 0, 0],
  ":": [0, 12, 12, 0, 12, 12, 0],
};

type Cell = { col: number; row: number };

function pixelLine(text: string): { cells: Cell[]; cols: number } {
  const cells: Cell[] = [];
  let x = 0;
  const chars = [...text.toUpperCase()].map((c) => (PIXEL[c] ? c : c === "Ñ" ? c : c.normalize("NFD")[0]));
  chars.forEach((c, i) => {
    if (i > 0) x += 1;
    const g = PIXEL[c];
    if (!g) {
      x += 2; // space or unknown: a narrow gap
      return;
    }
    g.forEach((bits, row) => {
      for (let b = 0; b < 5; b++) if (bits & (16 >> b)) cells.push({ col: x + b, row });
    });
    x += 5;
  });
  return { cells, cols: x };
}

/** Splits the title into 1–3 lines of pixel text and picks the biggest cell size that fits. */
function pixelLayout(text: string, w: number, h: number) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  let best = { cell: 0, lines: [text] };
  for (let n = 1; n <= Math.min(3, Math.max(1, words.length)); n++) {
    const per = Math.ceil(words.length / n);
    const lines: string[] = [];
    for (let i = 0; i < words.length; i += per) lines.push(words.slice(i, i + per).join(" "));
    const cols = Math.max(...lines.map((l) => pixelLine(l).cols));
    const rows = lines.length * 7 + (lines.length - 1) * 3;
    const cell = Math.min(w / cols, h / rows);
    if (cell > best.cell * 1.08) best = { cell, lines };
  }
  return best;
}

/** A binary pixel grid builds the title cell by cell, then it resolves into real type. */
export function GridBuild({ title, subtitle, sound }: GridBuildProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, palette: p, isPortrait, durationInFrames: D } = useClapy();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const text = title.toUpperCase();
  const { cell: rawCell, lines } = pixelLayout(text, box.width * 0.88, box.height * (isPortrait ? 0.46 : 0.5));
  const cell = Math.floor(Math.min(rawCell, 120 * u));
  const rowsTotal = lines.length * 7 + (lines.length - 1) * 3;
  const blockH = rowsTotal * cell;
  const subSize = Math.max(28 * ut, Math.min(cell * 0.8, 44 * ut));
  const top = Math.round(cy - (blockH + (subtitle ? subSize * 2.6 : 0)) / 2);
  const laid = lines.map((l, li) => {
    const { cells, cols } = pixelLine(l);
    const left = Math.round(cx - (cols * cell) / 2);
    return { cells, cols, left, top: top + li * 10 * cell };
  });
  const gridX = ((laid[0]?.left ?? 0) % cell) - cell;
  const gridY = (top % cell) - cell;
  const maxCols = Math.max(...laid.map((l) => l.cols));
  const duo = p.kind === "duo";

  // Timeline.
  const BUILD = 4;
  const SPAN = 28;
  const LOCK = BUILD + SPAN + 8;
  const RESOLVE = LOCK + 6;
  const EXIT = D - 14;
  const scanX = laid.length ? Math.min(...laid.map((l) => l.left)) - 2 * cell + progress(frame, BUILD - 2, SPAN + 6, EASE.inOut) * (maxCols + 4) * cell : 0;
  const resolveP = EASE.inOut(progress(frame, RESOLVE, 16, (x) => x));
  const exitP = EASE.in(progress(frame, EXIT, 12, (x) => x));
  const gridOn = progress(frame, 0, 10) * (1 - exitP);

  // Random "data" cells flickering around while it builds.
  const noise = Array.from({ length: 70 }, (_, i) => {
    const c = Math.floor(random(`gx${i}`) * (width / cell + 2));
    const r = Math.floor(random(`gy${i}`) * (height / cell + 2));
    const on = random(`go${i}`) * (SPAN + 4) + BUILD;
    const len = 3 + random(`gl${i}`) * 8;
    return { x: gridX + c * cell, y: gridY + r * cell, on, off: on + len, k: i };
  });

  // Real type, sized to the width of each pixel line.
  const typeLines = laid.map((l, li) => {
    const size = Math.min(fitSize(lines[li], "display800", l.cols * cell, Infinity), (7 * cell) / 0.75);
    return { size, w: textWidth(lines[li], "display800", size) };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      {/* Dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle at ${cell / 2}px ${cell / 2}px, ${alpha(p.ink, 0.22)} ${Math.max(1.2, cell * 0.06)}px, ${alpha(p.ink, 0)} ${Math.max(1.8, cell * 0.06 + 0.8)}px)`,
          backgroundSize: `${cell}px ${cell}px`,
          backgroundPosition: `${gridX}px ${gridY}px`,
          opacity: gridOn,
        }}
      />
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {noise.map((n) =>
          frame >= n.on && frame < n.off && frame < LOCK ? (
            <rect key={n.k} x={n.x + cell * 0.08} y={n.y + cell * 0.08} width={cell * 0.84} height={cell * 0.84} fill={alpha(duo ? p.ink : accentAt(p, n.k), 0.28)} />
          ) : null,
        )}
        {laid.map((l, li) =>
          l.cells.map((c, ci) => {
            const start = BUILD + (c.col / Math.max(1, maxCols)) * SPAN + random(`d${li}-${ci}`) * 5;
            const pop = EASE.back(progress(frame, start, 7, (x) => x));
            if (pop <= 0) return null;
            const flash = frame >= LOCK && frame < LOCK + 3;
            // While resolving, each cell shrinks into a dot along a left-to-right wave.
            const wave = progress(frame, RESOLVE + (c.col / Math.max(1, maxCols)) * 8, 8, EASE.inOut);
            const s = pop * (1 - wave * 0.86) * 0.9;
            if (s <= 0.01) return null;
            const color = duo || flash || frame >= LOCK ? p.ink : accentAt(p, c.row + li * 7);
            const x = l.left + c.col * cell + (cell * (1 - s)) / 2;
            const y = l.top + c.row * cell + (cell * (1 - s)) / 2;
            return <rect key={`${li}-${ci}`} x={x} y={y} width={cell * s} height={cell * s} fill={color} opacity={1 - wave * 0.75} />;
          }),
        )}
        {frame < LOCK + 4 && frame >= BUILD - 2 && (
          <rect x={scanX} y={top - cell} width={cell * 0.5} height={blockH + 2 * cell} fill={duo ? p.ink : accentAt(p, 1)} opacity={0.9 * (1 - progress(frame, LOCK, 4))} />
        )}
      </svg>

      {/* Real type */}
      {laid.map((l, li) => {
        const t = typeLines[li];
        const reveal = l.left + resolveP * (l.cols * cell + 2 * cell) - cell;
        return (
          <div
            key={li}
            style={{
              ...fontCss("display800", t.size),
              position: "absolute",
              left: cx - t.w / 2,
              top: l.top + 3.5 * cell - (0.75 * t.size) / 2 - capTopOf("display800", t.size),
              color: p.ink,
              clipPath: `inset(-20% ${Math.max(0, cx + t.w / 2 - reveal)}px -20% 0)`,
              opacity: 1 - exitP,
              transform: `translateY(${exitP * -30 * u}px)`,
            }}
          >
            {lines[li]}
          </div>
        );
      })}

      {subtitle && (
        <div
          style={{
            ...fontCss("mono700", subSize, 0.24),
            position: "absolute",
            left: cx,
            top: top + blockH + subSize * 1.4,
            transform: "translateX(-50%)",
            paddingLeft: "0.24em",
            color: alpha(p.ink, 0.8),
            opacity: 1 - exitP,
          }}
        >
          {subtitle.toUpperCase().slice(0, Math.max(0, Math.floor((frame - RESOLVE - 8) / 0.8)))}
        </div>
      )}

      <Sfx name="sparkle" at={BUILD} volume={0.45} enabled={sound} />
      <Sfx name="riser" at={Math.max(0, LOCK - 58)} volume={0.3} enabled={sound} />
      <Sfx name="click" at={LOCK} volume={0.55} enabled={sound} />
      <Sfx name="hit" at={RESOLVE + 4} volume={0.55} enabled={sound} />
      {subtitle && <Sfx name="type" at={RESOLVE + 8} volume={0.35} enabled={sound} />}
    </AbsoluteFill>
  );
}

export const gridBuildEntry = defineEntry<GridBuildProps>({
  id: "intro-grid-build",
  category: "intros",
  title: "Grilla de píxeles",
  description:
    "Una grilla binaria arma el título en píxeles gigantes con una ola de celdas y un cabezal que barre, y después los píxeles se resuelven en la tipografía real.",
  component: GridBuild,
  defaultProps: { title: "Hola", subtitle: "Bienvenidos al canal", sound: true },
  propsDoc: {
    title: "Texto que se arma en píxeles (letras, números y ¡!¿?.,:-). Corto queda mejor: de 2 a 8 letras.",
    subtitle: "Línea en mono que se escribe debajo cuando aparece la tipografía. Vacío para no mostrarla.",
    sound: "Si suenan el brillo de las celdas, la subida, el «clic» de bloqueo y el golpe final.",
  },
  durationInFrames: 105,
  stillFrame: 34,
  palette: "lima-negro",
  sounds: ["sparkle", "riser", "click", "hit", "type"],
  tags: ["intro", "píxeles", "grilla", "binario", "8 bits", "título"],
  tips: [
    "Ideal para canales de tecnología, juegos o datos. En paletas multicolor cada fila de píxeles toma un acento.",
    "Con títulos largos parte el texto en líneas; más de 10 letras por línea achica mucho los píxeles.",
  ],
});
