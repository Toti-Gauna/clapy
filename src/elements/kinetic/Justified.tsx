import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, matchHighlights, textWidth100, tokenize, useFontsReady, type TextFont } from "../text/_shared";
import { accentRise, balanceLines, beatLen, capMetrics } from "./_shared";

export type JustifiedProps = {
  text: string;
  /** Words or phrases whose line turns into an inverted band. */
  highlight: string[];
  font: "mixed" | "condensed" | "display";
  bpm: number;
  sound: boolean;
};

type Row = { text: string; font: TextFont; size: number; width: number; capTop: number; hl: boolean; group: number };

const CONDENSED = fontSpec("condensed", true, { tracking: 0.01 });
const DISPLAY = fontSpec("display", true, { tracking: -0.01 });
/** Space between two lines, in em of the smaller one. */
const GAP = 0.19;
/** Band padding above and below the caps, in em of its line. */
const PAD_Y = 0.08;

/** Space between two lines; next to a band there is always some air between the band and the other line. */
function gapBetween(a: { size: number; hl: boolean }, b: { size: number; hl: boolean }): number {
  const small = Math.min(a.size, b.size);
  const band = Math.max(a.hl ? a.size : 0, b.hl ? b.size : 0) * PAD_Y;
  return Math.max(GAP * small, band > 0 ? band + 0.08 * small : 0);
}
/** Sideways step of the zigzag, as a share of the block width. */
const ZIG = 0.04;

/**
 * Picks where to break the phrase so that, with every line scaled to the full width, the block fills
 * the box: enough lines to be big, sizes that vary, lines of one to three words.
 */
function planRows(
  words: string[],
  lit: boolean[],
  fontOf: (line: number) => TextFont,
  ready: boolean,
  W: number,
  H: number,
  maxCap: number,
): Array<{ from: number; to: number; size: number; width: number; hl: boolean }> {
  const n = words.length;
  if (n === 0) return [];
  const cache = new Map<string, number>();
  const w100 = (a: number, b: number, k: number) => {
    const key = `${a}-${b}-${k % 2}`;
    let v = cache.get(key);
    if (v === undefined) {
      v = Math.max(1, textWidth100(words.slice(a, b).join(" "), fontOf(k), ready));
      cache.set(key, v);
    }
    return v;
  };
  const evaluate = (cuts: number[]) => {
    const bounds = [0, ...cuts, n];
    const rows = bounds.slice(0, -1).map((a, k) => {
      const b = bounds[k + 1];
      const f = fontOf(k);
      const cap = capMetrics(f.family).cap;
      const justify = (W / w100(a, b, k)) * 100;
      const size = Math.min(justify, maxCap / cap);
      const rise = accentRise(words.slice(a, b).join(" "));
      const hl = lit.slice(a, b).some(Boolean);
      return { from: a, to: b, size, width: (w100(a, b, k) * size) / 100, cap: cap * size, rise: rise * size, hl };
    });
    let h = 0;
    rows.forEach((r, k) => {
      h += r.cap;
      if (k > 0) h += gapBetween(rows[k - 1], r) + r.rise;
    });
    h += rows[0].rise;
    const shrink = h > H ? 1 - H / h : 0;
    const fill = Math.min(h, H) / H;
    const narrow = rows.reduce((s, r) => s + (1 - r.width / W), 0) / rows.length;
    const k = rows.length;
    const linePenalty = k < 3 ? (3 - k) * 0.12 : k > 6 ? (k - 6) * 0.15 : 0;
    const crowd = rows.reduce((s, r) => s + Math.max(0, r.to - r.from - 3) * 0.2, 0);
    const sizes = rows.map((r) => r.size);
    const spread = Math.max(...sizes) / Math.min(...sizes);
    const flat = spread < 1.25 ? (1.25 - spread) * 0.3 : 0;
    const score = fill - 1.5 * shrink - 4 * narrow - linePenalty - crowd - flat;
    return { score, rows, scale: shrink > 0 ? H / h : 1 };
  };
  let best: ReturnType<typeof evaluate> | null = null;
  if (n <= 12) {
    for (let mask = 0; mask < 1 << (n - 1); mask++) {
      const cuts: number[] = [];
      for (let j = 0; j < n - 1; j++) if (mask & (1 << j)) cuts.push(j + 1);
      const r = evaluate(cuts);
      if (!best || r.score > best.score) best = r;
    }
  } else {
    for (let k = 2; k <= Math.min(n, 9); k++) {
      const parts = balanceLines(n, k, (a, b) => w100(a, b, 0));
      const r = evaluate(parts.slice(1).map((p) => p[0]));
      if (!best || r.score > best.score) best = r;
    }
  }
  const b = best!;
  return b.rows.map((r) => ({ from: r.from, to: r.to, size: r.size * b.scale, width: r.width * b.scale, hl: r.hl }));
}

/** The phrase as a justified block: every line scaled to the same width, sliding in from alternate sides. */
export function Justified({ text, highlight, font: fontMode, bpm, sound }: JustifiedProps) {
  const frame = useCurrentFrame();
  const { box, u, fps, width, palette, durationInFrames, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const { words } = tokenize(text);
  const groups = matchHighlights(words, highlight);
  const fontOf = (k: number): TextFont =>
    fontMode === "display" ? DISPLAY : fontMode === "condensed" ? CONDENSED : k % 2 === 0 ? CONDENSED : DISPLAY;
  // Leave room on both sides for the zigzag step, so no line ever leaves the safe area.
  const W = (isPortrait ? box.width : isSquare ? box.width * 0.9 : Math.min(box.width, box.height * 1.3 * (1 + 2 * ZIG))) / (1 + 2 * ZIG);
  const H = box.height * (isPortrait ? 0.84 : 0.9);
  const maxCap = H * (isPortrait ? 0.24 : 0.34);

  const rows: Row[] = useMemo(() => {
    const plan = planRows(
      words,
      groups.map((g) => g >= 0),
      fontOf,
      ready,
      W,
      H,
      maxCap,
    );
    let y = 0;
    const out = plan.map((p, k) => {
      const f = fontOf(k);
      const line = words.slice(p.from, p.to).join(" ");
      const rise = accentRise(line) * p.size;
      if (k > 0) y += gapBetween(plan[k - 1], p);
      y += rise;
      const row = {
        text: line,
        font: f,
        size: p.size,
        width: p.width,
        capTop: y,
        hl: groups.slice(p.from, p.to).some((g) => g >= 0),
        group: Math.max(0, ...groups.slice(p.from, p.to)),
      };
      y += capMetrics(f.family).cap * p.size;
      return row;
    });
    const top = box.y + (box.height - y) / 2;
    return out.map((r) => ({ ...r, capTop: r.capTop + top }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(words), JSON.stringify(groups), fontMode, ready, W, H, maxCap, box.y, box.height]);

  const beat = beatLen(bpm, fps);
  const left = box.x + (box.width - W) / 2;
  const T0 = 4;
  const enterAt = (k: number) => T0 + k * (beat / 2);
  const n = rows.length;
  const settled = enterAt(n - 1) + 12;
  const shiftA = Math.round(settled + beat * 0.5);
  const shiftB = Math.round(shiftA + beat);
  const outAt = durationInFrames - 18;
  const exitAt = (k: number) => outAt + k * 1.6;
  const ruleH = Math.max(2, 3 * u);
  const blockTop = rows.length ? rows[0].capTop - accentRise(rows[0].text) * rows[0].size : 0;
  const last = rows[n - 1];
  const blockBottom = last ? last.capTop + capMetrics(last.font.family).cap * last.size : 0;
  // Hairlines sit half a gap away from the block, or clear of the band when the edge line has one.
  const edgeGap = (r?: Row) => (r ? Math.max(0.5 * GAP, r.hl ? PAD_Y + 0.07 : 0) * r.size : 0);

  // Zigzag shift: on one beat the lines step aside in alternate directions, on the next they snap back.
  const zig = progress(frame, shiftA, 6, EASE.snap) - progress(frame, shiftB, 6, EASE.snap);
  const band = progress(frame, shiftA, 9, EASE.snap) * (1 - progress(frame, outAt - 4, 10, EASE.in));

  return (
    <AbsoluteFill>
      {rows.map((r, k) => {
        const side = k % 2 === 0 ? -1 : 1;
        const inP = progress(frame, enterAt(k), 13, EASE.out);
        const outP = progress(frame, exitAt(k), 11, EASE.in);
        const travel = width * 1.1;
        const dx = side * (1 - inP) * travel - side * outP * travel + side * zig * ZIG * W;
        const skew = side * (16 * (1 - inP) + 12 * outP);
        const m = capMetrics(r.font.family);
        const x = left + (W - r.width) / 2;
        const slab = accentAt(palette, r.group);
        const lit = r.hl ? band : 0;
        const padY = PAD_Y * r.size;
        const rise = accentRise(r.text) * r.size;
        const slabX = left - 0.06 * r.size;
        const slabY = r.capTop - padY - rise;
        const textStyle = (color: string, ox: number, oy: number) => ({
          ...fontStyle(r.font, r.size),
          position: "absolute" as const,
          left: x - ox,
          top: r.capTop - m.capTop * r.size - oy,
          lineHeight: `${r.size}px`,
          color,
          transform: `skewX(${skew}deg)`,
          transformOrigin: `50% ${(m.capTop + m.cap / 2) * 100}%`,
        });
        // The band wipes in from the side the line came from; the text inside it is drawn inverted
        // with the same clip, so the inversion follows the edge of the wipe.
        const wipe = side < 0 ? `inset(-1px ${(1 - lit) * 100}% -1px 0)` : `inset(-1px 0 -1px ${(1 - lit) * 100}%)`;
        return (
          <div key={k} style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${dx}px)` }}>
            <div style={textStyle(palette.ink, 0, 0)}>{r.text}</div>
            {r.hl && lit > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: slabX,
                  top: slabY,
                  width: W + 0.12 * r.size,
                  height: m.cap * r.size + 2 * padY + rise,
                  backgroundColor: slab,
                  clipPath: wipe,
                }}
              >
                <div style={textStyle(onColor(palette, slab), slabX, slabY)}>{r.text}</div>
              </div>
            )}
          </div>
        );
      })}
      {/* Hairlines above and below the block, drawn from the side the first and last lines come from. */}
      {[
        { y: blockTop - edgeGap(rows[0]), k: 0 },
        { y: blockBottom + edgeGap(last), k: n - 1 },
      ].map(({ y, k }, i) =>
        n > 0 ? (
          <div
            key={i}
            style={{
              position: "absolute",
              left,
              top: y - ruleH / 2,
              width: W,
              height: ruleH,
              backgroundColor: alpha(palette.ink, 0.9),
              transform: `translateX(${zig * (i === 0 ? -1 : 1) * 0.02 * W}px) scaleX(${progress(frame, enterAt(k) - 4, 14, EASE.out) * (1 - progress(frame, exitAt(k) + 2, 10, EASE.in))})`,
              transformOrigin: k % 2 === 0 ? "left center" : "right center",
            }}
          />
        ) : null,
      )}
      {rows.map((_, k) => (
        <Sfx key={k} name="swoosh" at={Math.max(0, enterAt(k) - 2)} volume={0.32} enabled={sound} />
      ))}
      <Sfx name={rows.some((r) => r.hl) ? "hit" : "tick"} at={shiftA} volume={0.55} enabled={sound} />
      <Sfx name="tick" at={shiftB} volume={0.45} enabled={sound} />
      <Sfx name="whoosh" at={outAt - 3} volume={0.45} enabled={sound} />
    </AbsoluteFill>
  );
}

export const justifiedEntry = defineEntry<JustifiedProps>({
  id: "kin-justified",
  category: "kinetic",
  title: "Bloque justificado",
  description:
    "La frase se parte en líneas y cada una se agranda o se achica hasta ocupar el mismo ancho: un bloque justificado de tamaños distintos. Las líneas entran desde lados alternados, el bloque hace un zigzag al ritmo y sale.",
  component: Justified,
  defaultProps: {
    text: "Hacé que tus ideas ocupen todo el espacio",
    highlight: ["ideas"],
    font: "mixed",
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    text: "La frase. Las líneas se arman solas para que el bloque llene el cuadro: frases de 5 a 10 palabras quedan mejor.",
    highlight: "Palabras o frases cuya línea se vuelve una banda invertida en el golpe del zigzag.",
    font: "Tipografía: mixed (alterna Anton y Unbounded, línea por línea), condensed (todo Anton) o display (todo Unbounded).",
    bpm: "Pulsos por minuto: las líneas entran cada medio pulso y el zigzag cae en los pulsos siguientes.",
    sound: "Si suena un swoosh por línea, un golpe en el zigzag y un whoosh al salir.",
  },
  durationInFrames: 120,
  stillFrame: 66,
  palette: "crema-tinta",
  sounds: ["swoosh", "hit", "tick", "whoosh"],
  tags: ["justificado", "bloque", "afiche", "editorial", "líneas", "tipografía"],
  tips: [
    "Las palabras cortas juntas en una línea salen enormes y las líneas largas salen chicas: ese contraste es la gracia. Probá cambiar el orden de las palabras.",
    "En vertical el bloque se arma con más líneas y más grandes; en horizontal queda un bloque compacto en el centro.",
    "Resaltá una sola palabra: su línea se invierte en el golpe y se vuelve el centro del bloque.",
  ],
});
