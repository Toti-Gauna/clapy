import { useMemo } from "react";
import { AbsoluteFill, interpolateColors, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, progress, Sfx, useClapy, type Palette } from "../../system";

export type SplitFlapProps = {
  /** Text to reveal ("\n" for more rows). Letters, numbers and spaces. */
  text: string;
  /** Small header above the board. Empty to hide it. */
  label: string;
  /** Minimum flips of each tile before it lands. */
  flips: number;
  sound: boolean;
};

const GLYPHS = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789";
/** Frames per flip. */
const FLIP = 3;
const START = 10;

type Cell = { target: string; seq: string[]; start: number; row: number; col: number };

/** Tile color: a step from paper toward ink, opaque so the flaps hide what is behind them. */
function tileColor(p: Palette, amount: number): string {
  return interpolateColors(amount, [0, 1], [p.paper, p.ink]);
}

function Half({ ch, part, cellW, cellH, color, bg, fontFamily }: { ch: string; part: "top" | "bottom"; cellW: number; cellH: number; color: string; bg: string; fontFamily: string }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: cellW, height: cellH / 2, overflow: "hidden", backgroundColor: bg }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: part === "top" ? 0 : -cellH / 2,
          width: cellW,
          height: cellH,
          lineHeight: `${cellH}px`,
          textAlign: "center",
          fontFamily,
          fontWeight: 700,
          fontSize: cellW * 1.22,
          color,
        }}
      >
        {ch}
      </div>
    </div>
  );
}

/**
 * Board rows: "\n" always breaks. A long row also breaks between words when that makes the tiles
 * clearly bigger (a phrase on a vertical screen), so the board fills the frame in any format.
 */
function boardRows(text: string, fit: (cols: number, rows: number) => number): string[] {
  const given = text
    .toUpperCase()
    .split("\n")
    .map((r) => r.trimEnd())
    .filter((r, i, all) => r.length > 0 || i < all.length - 1);
  const len = (r: string) => [...r].length;
  // Words of one or two letters ("A", "DE", "7") stay with a neighbour, so no row is left with just "A".
  const glue = (ws: string[]) => {
    const out: string[] = [];
    ws.forEach((w) => {
      if (len(w) <= 2 && out.length > 0) out[out.length - 1] += ` ${w}`;
      else out.push(w);
    });
    if (out.length > 1 && len(out[0]) <= 2) out.splice(0, 2, `${out[0]} ${out[1]}`);
    return out;
  };
  const words = given.map((r) => glue(r.split(/\s+/).filter(Boolean)));
  const longestWord = Math.max(1, ...words.flat().map(len));
  const longestRow = Math.max(1, ...given.map(len));
  let best = given;
  let bestSize = fit(longestRow, Math.max(1, given.length));
  for (let limit = longestRow - 1; limit >= longestWord; limit--) {
    const rows: string[] = [];
    words.forEach((ws) => {
      let line = "";
      ws.forEach((w) => {
        const next = line ? `${line} ${w}` : w;
        if (!line || len(next) <= limit) line = next;
        else {
          rows.push(line);
          line = w;
        }
      });
      rows.push(line);
    });
    const size = fit(Math.max(1, ...rows.map(len)), rows.length);
    if (size > bestSize * 1.08) {
      best = rows;
      bestSize = size;
    }
  }
  return best;
}

/** A split-flap departure board: every tile flips through letters until it lands on the text. */
export function SplitFlap({ text, label, flips, sound }: SplitFlapProps) {
  const frame = useCurrentFrame();
  const { box, u, ut, palette, font, durationInFrames, isPortrait, isSquare } = useClapy();
  const maxW = box.width * (isPortrait ? 1 : isSquare ? 0.92 : 0.86);
  const labelH = label ? 70 * ut : 0;
  const pitchX = 1.1;
  const pitchY = 1.62;
  const fit = (c: number, r: number) => Math.min(132 * ut, maxW / (c * pitchX - 0.1), (box.height * 0.8 - labelH) / (r * pitchY));
  const rows = boardRows(String(text ?? ""), fit);
  const cols = Math.max(1, ...rows.map((r) => [...r].length));
  const cellW = fit(cols, rows.length);
  const cellH = cellW * 1.48;
  const gapX = cellW * (pitchX - 1);
  const gapY = cellW * (pitchY - 1.48);
  const outStart = durationInFrames - 26;

  const cells = useMemo(() => {
    const list: Cell[] = [];
    rows.forEach((row, r) => {
      const chars = [...row.padEnd(cols, " ")];
      chars.forEach((target, c) => {
        const n = Math.max(1, Math.round(flips)) + Math.floor(random(`sf-n-${r}-${c}`) * 6);
        const seq = [" "];
        for (let i = 1; i < n; i++) seq.push(GLYPHS[Math.floor(random(`sf-g-${r}-${c}-${i}`) * GLYPHS.length)]);
        seq.push(target);
        list.push({ target, seq, start: START + c * 1.5 + r * 4, row: r, col: c });
      });
    });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(rows), cols, flips]);

  // Exit: every tile flips twice more and lands on blank.
  const exitSeq = (cell: Cell) => [cell.target, GLYPHS[Math.floor(random(`sf-x-${cell.row}-${cell.col}`) * GLYPHS.length)], " "];
  const exitStart = (cell: Cell) => outStart + cell.col * 0.8 + cell.row * 2;

  // Clicks: one per frame where some tile starts a flip, at most one every 2 frames.
  const clicks = useMemo(() => {
    const starts = new Set<number>();
    cells.forEach((c) => {
      for (let i = 0; i < c.seq.length - 1; i++) starts.add(Math.round(c.start + i * FLIP));
      for (let i = 0; i < 2; i++) starts.add(Math.round(exitStart(c) + i * FLIP));
    });
    const list: number[] = [];
    let last = -10;
    [...starts].sort((a, b) => a - b).forEach((f) => {
      if (f - last >= 2) {
        list.push(f);
        last = f;
      }
    });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cells, outStart]);

  const tile = tileColor(palette, palette.kind === "duo" ? 0.13 : 0.16);
  const tileDark = tileColor(palette, palette.kind === "duo" ? 0.07 : 0.1);
  const ink = palette.ink;
  const boardW = cols * cellW + (cols - 1) * gapX;
  const boardH = rows.length * cellH + (rows.length - 1) * gapY;
  const head = progress(frame, 0, 16, EASE.out) * (1 - progress(frame, outStart + 10, 12, EASE.in));

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: box.x + (box.width - boardW) / 2,
          top: box.y + (box.height - boardH - labelH) / 2,
          width: boardW,
        }}
      >
        {label && (
          <div
            style={{
              height: labelH,
              display: "flex",
              alignItems: "flex-start",
              gap: 16 * ut,
              fontFamily: font.mono,
              fontWeight: 700,
              fontSize: 26 * ut,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: ink,
              opacity: head,
              transform: `translateY(${(1 - head) * 20 * u}px)`,
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            <div style={{ width: 0.5 * 26 * ut, height: 0.5 * 26 * ut, marginTop: 0.32 * 26 * ut, backgroundColor: accentAt(palette, 0), flexShrink: 0 }} />
            {label}
          </div>
        )}
        <div style={{ position: "relative", height: boardH }}>
          {cells.map((cell, i) => {
            const appear = progress(frame, cell.col * 0.7 + cell.row * 2, 10, EASE.out);
            const fade = progress(frame, outStart + 10 + cell.col * 0.4, 8, EASE.in);
            const exiting = frame >= exitStart(cell);
            const seq = exiting ? exitSeq(cell) : cell.seq;
            const local = (frame - (exiting ? exitStart(cell) : cell.start)) / FLIP;
            const k = Math.floor(local);
            const ph = local - k;
            let current: string;
            let next: string | null = null;
            if (local < 0) current = seq[0];
            else if (k >= seq.length - 1) current = seq[seq.length - 1];
            else {
              current = seq[k];
              next = seq[k + 1];
            }
            const angle = next !== null ? EASE.inOut(ph) * 180 : 0;
            const shade = next !== null ? Math.sin((angle / 180) * Math.PI) * 0.5 : 0;
            const common = { cellW, cellH, color: ink, fontFamily: font.mono };
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: cell.col * (cellW + gapX),
                  top: cell.row * (cellH + gapY),
                  width: cellW,
                  height: cellH,
                  borderRadius: cellW * 0.09,
                  overflow: "hidden",
                  opacity: appear * (1 - fade),
                  transform: `scale(${0.86 + 0.14 * appear})`,
                  perspective: cellH * 4,
                }}
              >
                {/* Static halves: the next letter on top, the current one below. */}
                <Half ch={next ?? current} part="top" bg={tile} {...common} />
                <div style={{ position: "absolute", left: 0, top: cellH / 2, width: cellW, height: cellH / 2 }}>
                  <Half ch={current} part="bottom" bg={tileDark} {...common} />
                </div>
                {next !== null && angle < 90 && (
                  <div style={{ position: "absolute", left: 0, top: 0, width: cellW, height: cellH / 2, transformOrigin: "bottom", transform: `rotateX(${-angle}deg)` }}>
                    <Half ch={current} part="top" bg={tile} {...common} />
                    <div style={{ position: "absolute", inset: 0, backgroundColor: alpha(palette.paper, shade) }} />
                  </div>
                )}
                {next !== null && angle >= 90 && (
                  <div
                    style={{ position: "absolute", left: 0, top: cellH / 2, width: cellW, height: cellH / 2, transformOrigin: "top", transform: `rotateX(${180 - angle}deg)` }}
                  >
                    <Half ch={next} part="bottom" bg={tileDark} {...common} />
                    <div style={{ position: "absolute", inset: 0, backgroundColor: alpha(palette.paper, shade) }} />
                  </div>
                )}
                {/* Split line and hinges. */}
                <div style={{ position: "absolute", left: 0, right: 0, top: cellH / 2 - Math.max(1, cellW * 0.014), height: Math.max(2, cellW * 0.028), backgroundColor: palette.paper }} />
                <div style={{ position: "absolute", left: 0, top: cellH / 2 - cellW * 0.07, width: cellW * 0.05, height: cellW * 0.14, backgroundColor: alpha(ink, 0.35) }} />
                <div style={{ position: "absolute", right: 0, top: cellH / 2 - cellW * 0.07, width: cellW * 0.05, height: cellW * 0.14, backgroundColor: alpha(ink, 0.35) }} />
              </div>
            );
          })}
        </div>
      </div>
      {clicks.map((f, i) => (
        <Sfx key={i} name="click" at={f} volume={0.22 + 0.16 * random(`sfc-${i}`)} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

export const splitFlapEntry = defineEntry<SplitFlapProps>({
  id: "txt-split-flap",
  category: "text",
  title: "Cartel de aeropuerto",
  description:
    "Un tablero de paletas como los de las estaciones: cada letra gira mostrando caracteres al azar hasta caer en la palabra, con el clic de las paletas. Para anuncios, destinos, cuentas regresivas o revelar un nombre.",
  component: SplitFlap,
  defaultProps: { text: "LANZAMIENTO", label: "Próxima salida", flips: 6, sound: true },
  propsDoc: {
    text: "Texto a revelar (se pasa a mayúsculas). Usá \\n para cortar filas; si no, una frase larga se reparte sola en filas para que las fichas queden grandes. Letras, números y espacios.",
    label: "Encabezado chico arriba del tablero. Vacío para ocultarlo.",
    flips: "Vueltas mínimas de cada paleta antes de caer en su letra (cada una suma algunas al azar).",
    sound: "Si suena el clic de las paletas.",
  },
  durationInFrames: 120,
  stillFrame: 80,
  palette: "menta-tinta",
  sounds: ["click"],
  tags: ["split flap", "aeropuerto", "tablero", "letras", "revelar"],
  tips: [
    "Hasta 12 caracteres por fila se leen bien en vertical; para más, dividí en dos filas con \\n.",
    "Subí flips para un suspenso más largo; con 3 o 4 revela casi de inmediato.",
    "Queda muy bien antes de un corte: el último clic marca el tiempo para la escena siguiente.",
  ],
});
