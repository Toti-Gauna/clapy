import { useId } from "react";
import { random } from "remotion";
import { accentAt, luminance, type Palette } from "../../system";
import { lineMetrics, textWidth100, type TextFont } from "../text/_shared";

/**
 * Shared helpers for the kinetic typography elements: beat timing, deterministic randomness,
 * small motion curves (wobble, hump, camera shake), readable accents and text metrics helpers
 * built on top of the text helpers (`../text/_shared`).
 */

/** Frames per beat at `bpm` (clamped to 40–240 BPM). At 120 BPM and 30 fps a beat is 15 frames. */
export function beatLen(bpm: number, fps: number): number {
  const b = Number.isFinite(bpm) && bpm > 0 ? Math.min(240, Math.max(40, bpm)) : 120;
  return (60 / b) * fps;
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Deterministic random number in [a, b). */
export function rr(seed: string | number, a = 0, b = 1): number {
  return a + random(seed) * (b - a);
}

/** A damped oscillation that starts at `amp` when dt = 0 (squash, recoil, settle). */
export function wobble(dt: number, amp: number, tau = 3, omega = 0.9): number {
  if (dt < 0) return 0;
  return amp * Math.exp(-dt / tau) * Math.cos(omega * dt);
}

/** 0 → 1 → 0 bump between `start` and `start + dur` (sine shaped). */
export function hump(frame: number, start: number, dur: number): number {
  const t = (frame - start) / Math.max(1, dur);
  if (t <= 0 || t >= 1) return 0;
  return Math.sin(Math.PI * t);
}

/**
 * Camera shake after each impact: decaying random offsets in px and a small rotation in degrees.
 * Each impact has its own strength (`amp` in px).
 */
export function shake(
  frame: number,
  impacts: Array<{ at: number; amp: number }>,
  seed: string,
  decay = 3,
): { x: number; y: number; r: number } {
  let x = 0;
  let y = 0;
  let r = 0;
  const f = Math.floor(frame);
  for (const { at, amp } of impacts) {
    const dt = frame - at;
    if (dt < 0 || dt > decay * 5) continue;
    const e = Math.exp(-dt / decay);
    x += (random(`${seed}-x-${at}-${f}`) * 2 - 1) * amp * e;
    y += (random(`${seed}-y-${at}-${f}`) * 2 - 1) * amp * e;
    r += (random(`${seed}-r-${at}-${f}`) * 2 - 1) * 0.9 * e * Math.min(1, amp / 20);
  }
  return { x, y, r };
}

/** WCAG contrast ratio between two colors (1 to 21). */
export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Accent number `i` that still reads on `bg` (skips accents too close to it, like yellow on cream
 * in an inverted multi palette). In dúo palettes it is always the ink.
 */
export function readableAccent(p: Palette, i: number, bg: string = p.paper, min = 2.2): string {
  for (let k = 0; k < p.accents.length; k++) {
    const c = accentAt(p, i + k);
    if (contrast(c, bg) >= min) return c;
  }
  return p.ink;
}

/**
 * Accents that read on `bg`, to give one color per item. When fewer than two qualify (an inverted
 * multi palette on cream), the ink joins the cycle so the items still alternate.
 */
export function readableCycle(p: Palette, min = 3, bg: string = p.paper): string[] {
  const list = p.accents.filter((c) => contrast(c, bg) >= min);
  if (list.length < 2) list.push(p.ink);
  return list;
}

/**
 * Hollow text without seams. `-webkit-text-stroke` also strokes the inner, overlapping contours of
 * fonts like Unbounded or Inter (lines show up inside E, R, D…); here the stroke is drawn twice as
 * wide and masked by the filled text, so only the outer edge of the letters remains.
 * Drawn in SVG around (0, 0): `y` is the baseline and `anchor` the horizontal alignment at `x`.
 * Optionally fills the letters with `fill` under the outline.
 */
export function HollowText({
  text,
  font,
  size,
  color,
  stroke,
  fill,
  x = 0,
  y = 0,
  anchor = "middle",
}: {
  text: string;
  font: TextFont;
  size: number;
  color: string;
  stroke: number;
  fill?: string;
  x?: number;
  y?: number;
  anchor?: "start" | "middle" | "end";
}) {
  const id = `kin-hollow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const t = font.uppercase ? text.toUpperCase() : text;
  const props = {
    x,
    y,
    textAnchor: anchor,
    fontFamily: font.family,
    fontWeight: font.weight,
    fontSize: size,
    style: { letterSpacing: font.tracking ? `${font.tracking * size}px` : undefined, whiteSpace: "pre" as const },
  };
  // Generous area for the mask: wider than any line of this text can be.
  const reach = ([...t].length + 2) * size * 1.2 + stroke * 4;
  return (
    <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <mask
          id={id}
          maskUnits="userSpaceOnUse"
          x={x - reach}
          y={y - 2 * size - stroke * 2}
          width={2 * reach}
          height={3 * size + stroke * 4}
        >
          <rect x={x - reach} y={y - 2 * size - stroke * 2} width={2 * reach} height={3 * size + stroke * 4} fill="white" />
          <text {...props} fill="black">
            {t}
          </text>
        </mask>
      </defs>
      {fill && (
        <text {...props} fill={fill}>
          {t}
        </text>
      )}
      {stroke > 0 && (
        <text {...props} fill="none" stroke={color} strokeWidth={2 * stroke} strokeLinejoin="round" mask={`url(#${id})`}>
          {t}
        </text>
      )}
    </svg>
  );
}

/** Characters of a text (code points, so "Ñ" or "É" are one character). */
export function glyphs(text: string): string[] {
  return [...String(text ?? "")];
}

/**
 * Width at 100px of every character on its own (no kerning between them, exactly like a row of
 * per-letter spans). The font's tracking is left out: add it yourself between letters.
 */
export function glyphWidths(chars: string[], font: TextFont, ready: boolean): number[] {
  const plain = { ...font, tracking: 0 };
  return chars.map((c) => textWidth100(c, plain, ready));
}

/**
 * Vertical metrics of a font for a line box of 1em (lineHeight = font size): where the top of the
 * capitals and the baseline sit, in em from the top of the box, and the cap height.
 */
export function capMetrics(family: string): { capTop: number; baseline: number; cap: number; desc: number } {
  const m = lineMetrics(family, 1);
  return { capTop: m.capTop, baseline: m.baseline, cap: m.cap, desc: m.desc };
}

/** Capitals with a mark above them (Á, Ñ, Ü…). */
export const MARKED = /[ÁÉÍÓÚÑÜÀÈÌÒÙÂÊÎÔÛÄËÏÖ]/;

/** How far above the capitals the marks of accented capitals reach, in em (0 when there are none). */
export function accentRise(text: string, uppercase = true): number {
  return MARKED.test(uppercase ? text.toUpperCase() : text) ? 0.27 : 0;
}

/**
 * Splits `words` into `n` consecutive lines with the narrowest widest line (balanced lines).
 * `width(a, b)` is the width of words a..b-1 set on one line.
 */
export function balanceLines(count: number, n: number, width: (a: number, b: number) => number): number[][] {
  const lines = Math.max(1, Math.min(n, count));
  const memo = new Map<string, { cost: number; cuts: number[] }>();
  const solve = (from: number, left: number): { cost: number; cuts: number[] } => {
    const key = `${from}:${left}`;
    const hit = memo.get(key);
    if (hit) return hit;
    let best = { cost: Infinity, cuts: [] as number[] };
    if (left === 1) {
      best = { cost: width(from, count), cuts: [] };
    } else {
      for (let end = from + 1; end <= count - left + 1; end++) {
        const rest = solve(end, left - 1);
        const cost = Math.max(width(from, end), rest.cost);
        if (cost < best.cost) best = { cost, cuts: [end, ...rest.cuts] };
      }
    }
    memo.set(key, best);
    return best;
  };
  const { cuts } = solve(0, lines);
  const out: number[][] = [];
  let at = 0;
  for (const c of [...cuts, count]) {
    out.push(Array.from({ length: c - at }, (_, k) => at + k));
    at = c;
  }
  return out;
}

/**
 * Fits words in a box: tries 1 to `maxLines` balanced lines and keeps the one with the biggest
 * type (an extra line has to win by 5 %). Sizes in px; `lineHeight` is the line pitch in em.
 */
export function fitWordLines(
  words: string[],
  font: TextFont,
  ready: boolean,
  o: { width: number; height: number; max: number; lineHeight: number; maxLines?: number },
): { size: number; lines: string[] } {
  if (words.length === 0) return { size: o.max, lines: [""] };
  const cache = new Map<string, number>();
  const w100 = (a: number, b: number) => {
    const key = `${a}-${b}`;
    let v = cache.get(key);
    if (v === undefined) {
      v = textWidth100(words.slice(a, b).join(" "), font, ready);
      cache.set(key, v);
    }
    return v;
  };
  const maxLines = Math.max(1, Math.min(o.maxLines ?? 3, words.length));
  let best = { size: 0, lines: [words.join(" ")] };
  for (let n = 1; n <= maxLines; n++) {
    const parts = balanceLines(words.length, n, w100);
    const widest = Math.max(...parts.map((p) => w100(p[0], p[p.length - 1] + 1)));
    const size = Math.min(o.max, (o.width / Math.max(1, widest)) * 100, o.height / (n * o.lineHeight));
    if (size > best.size * (n === 1 ? 1 : 1.05)) best = { size, lines: parts.map((p) => p.map((i) => words[i]).join(" ")) };
  }
  return best;
}

/**
 * A small caption that has to fit `width`: one line, shrinking down to 72% of `max`; longer than
 * that, it breaks into two balanced lines (and shrinks again only if a line still does not fit).
 */
export function fitCaption(text: string, font: TextFont, ready: boolean, width: number, max: number): { size: number; lines: string[] } {
  if (!text) return { size: max, lines: [] };
  const whole = Math.max(1, textWidth100(text, font, ready));
  const one = Math.min(max, (width / whole) * 100);
  const words = text.split(/\s+/).filter(Boolean);
  if (one >= 0.72 * max || words.length < 2) return { size: one, lines: [text] };
  let best: string[] = [text];
  let bestW = whole;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const w = Math.max(textWidth100(a, font, ready), textWidth100(b, font, ready));
    if (w < bestW) {
      bestW = w;
      best = [a, b];
    }
  }
  return { size: Math.min(max, (width / Math.max(1, bestW)) * 100), lines: best };
}
