import type { CSSProperties } from "react";
import { random } from "remotion";
import { FONT } from "../../system/fonts";
import { luminance } from "../../system/palettes";
import { charWidth, fitSize, textWidth, VMETRICS, type FontKey } from "./_metrics";

/**
 * Helpers shared by the intros and outros: text metrics and fitting (no DOM measuring), cap-height
 * positioning, line balancing, deterministic randomness and small motion utilities.
 */
export { charWidth, fitSize, textWidth, VMETRICS, type FontKey };

const FAMILY: Record<FontKey, [string, number]> = {
  display500: [FONT.display, 500],
  display700: [FONT.display, 700],
  display800: [FONT.display, 800],
  condensed: [FONT.condensed, 400],
  ui400: [FONT.ui, 400],
  ui600: [FONT.ui, 600],
  ui800: [FONT.ui, 800],
  mono400: [FONT.mono, 400],
  mono700: [FONT.mono, 700],
};

/**
 * CSS for text set in `key` at `size` px, with line-height 1 (so `capTopOf` / `baselineOf` give
 * exact positions) and letter-spacing in em.
 */
export function fontCss(key: FontKey, size: number, letterSpacing = 0): CSSProperties {
  const [fontFamily, fontWeight] = FAMILY[key];
  return {
    fontFamily,
    fontWeight,
    fontSize: size,
    lineHeight: 1,
    letterSpacing: letterSpacing ? `${letterSpacing}em` : undefined,
    whiteSpace: "pre",
  };
}

/** With line-height 1: px from the top of the line box to the baseline. */
export function baselineOf(key: FontKey, size: number): number {
  const m = VMETRICS[key];
  return ((1000 + m.asc - m.desc) / 2000) * size;
}

/** With line-height 1: px from the top of the line box to the top of the capitals. */
export function capTopOf(key: FontKey, size: number): number {
  return baselineOf(key, size) - (VMETRICS[key].cap / 1000) * size;
}

/** Height of the capitals in px. */
export function capHeightOf(key: FontKey, size: number): number {
  return (VMETRICS[key].cap / 1000) * size;
}

/** Splits `words` into `n` consecutive lines with the narrowest widest line. */
function balance(words: string[], n: number, key: FontKey, ls: number): string[] {
  const w = (a: number, b: number) => textWidth(words.slice(a, b).join(" "), key, 1, ls);
  const memo = new Map<string, { cost: number; cuts: number[] }>();
  const solve = (from: number, left: number): { cost: number; cuts: number[] } => {
    const k = `${from}:${left}`;
    const hit = memo.get(k);
    if (hit) return hit;
    let best = { cost: Infinity, cuts: [] as number[] };
    if (left === 1) {
      best = { cost: w(from, words.length), cuts: [] };
    } else {
      for (let end = from + 1; end <= words.length - left + 1; end++) {
        const rest = solve(end, left - 1);
        const cost = Math.max(w(from, end), rest.cost);
        if (cost < best.cost) best = { cost, cuts: [end, ...rest.cuts] };
      }
    }
    memo.set(k, best);
    return best;
  };
  const { cuts } = solve(0, n);
  const lines: string[] = [];
  let at = 0;
  for (const c of [...cuts, words.length]) {
    lines.push(words.slice(at, c).join(" "));
    at = c;
  }
  return lines;
}

/**
 * Fits a title in a `width` × `height` px box: tries 1 to `maxLines` balanced lines and keeps the
 * layout with the biggest type (a line more must win by 6 %). `lineHeight` is in em.
 */
export function fitBlock(
  text: string,
  key: FontKey,
  width: number,
  height: number,
  opts: { max: number; lineHeight?: number; letterSpacing?: number; maxLines?: number },
): { size: number; lines: string[] } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { size: opts.max, lines: [""] };
  const lh = opts.lineHeight ?? 1;
  const ls = opts.letterSpacing ?? 0;
  const maxLines = Math.max(1, Math.min(opts.maxLines ?? 3, words.length));
  let best = { size: 0, lines: [words.join(" ")] };
  for (let n = 1; n <= maxLines; n++) {
    const lines = balance(words, n, key, ls);
    const widest = Math.max(...lines.map((l) => textWidth(l, key, 1, ls)));
    const size = Math.min(opts.max, width / widest, height / (n * lh));
    if (size > best.size * (n === 1 ? 1 : 1.06)) best = { size, lines };
  }
  return best;
}

/** Initials of a name, for when no monogram is given ("Martina Sol" → "MS"). */
export function initials(name: string, max = 2): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** Deterministic random number in [a, b). */
export function rr(seed: string | number, a = 0, b = 1): number {
  return a + random(seed) * (b - a);
}

/** Random value that holds for `step` frames, then jumps (for glitches and flickers). */
export function stepRand(seed: string, frame: number, step: number): number {
  return random(`${seed}-${Math.floor(frame / Math.max(1, step))}`);
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** A damped wobble that starts at `amp` when dt = 0 (squash, recoil, shake). */
export function wobble(dt: number, amp: number, tau = 3, omega = 0.9): number {
  if (dt < 0) return 0;
  return amp * Math.exp(-dt / tau) * Math.cos(omega * dt);
}

/** 0 → 1 → 0 hump between `start` and `start + dur` (sine shaped). */
export function hump(frame: number, start: number, dur: number): number {
  const t = (frame - start) / Math.max(1, dur);
  if (t <= 0 || t >= 1) return 0;
  return Math.sin(Math.PI * t);
}

/** Camera shake: decaying random offsets (px) and a small rotation (radians) after each impact frame. */
export function shake(frame: number, impacts: number[], amp: number, seed = "shake", decay = 5, rot = 0.012): { x: number; y: number; r: number } {
  let x = 0;
  let y = 0;
  let r = 0;
  for (const at of impacts) {
    const dt = frame - at;
    if (dt < 0 || dt > decay * 4) continue;
    const e = Math.exp(-dt / decay);
    const f = Math.floor(frame);
    x += (random(`${seed}-x-${at}-${f}`) * 2 - 1) * amp * e;
    y += (random(`${seed}-y-${at}-${f}`) * 2 - 1) * amp * e;
    r += (random(`${seed}-r-${at}-${f}`) * 2 - 1) * rot * e;
  }
  return { x, y, r };
}

/** True when two palette colors are far enough apart in brightness to read on each other. */
export function contrasts(a: string, b: string, min = 0.12): boolean {
  return Math.abs(luminance(a) - luminance(b)) > min;
}

/** Letters of a string as an array, with spaces turned into non-breaking spaces (for per-letter spans). */
export function letters(text: string): string[] {
  return [...text].map((c) => (c === " " ? " " : c));
}

/**
 * clip-path polygon that keeps one side of a straight edge crossing the frame. The edge is
 * perpendicular to the direction `theta` (radians) at signed distance `edge` px from the center:
 * "behind" keeps what the edge has already passed (smaller distances), "ahead" the rest.
 */
export function halfPlane(width: number, height: number, theta: number, edge: number, keep: "behind" | "ahead"): string {
  const dx = Math.cos(theta);
  const dy = Math.sin(theta);
  const L = Math.hypot(width, height) * 2;
  const pt = (s: number, k: number) => `${width / 2 + s * dx - k * dy}px ${height / 2 + s * dy + k * dx}px`;
  const far = keep === "behind" ? edge - L : edge + L;
  return `polygon(${pt(edge, -L)}, ${pt(edge, L)}, ${pt(far, L)}, ${pt(far, -L)})`;
}

/**
 * Hazard stripes (two colors at 45°) as CSS background props. The pattern is a seamless square
 * tile, so it can be scrolled with `backgroundPosition` without seams. `stripe` is the width of
 * one color band in px.
 */
export function hazard(a: string, b: string, stripe: number): { backgroundImage: string; backgroundSize: string } {
  const tile = Math.max(4, Math.round(stripe * 2 * Math.SQRT2));
  const s = tile / Math.SQRT2 / 2; // exact band width for this tile (two periods per tile)
  return {
    backgroundImage: `repeating-linear-gradient(45deg, ${a} 0 ${s}px, ${b} ${s}px ${s * 2}px)`,
    backgroundSize: `${tile}px ${tile}px`,
  };
}
