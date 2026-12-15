import type { CSSProperties } from "react";
import { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { alpha, luminance, type Palette } from "../../system";
import { fontSpec, textWidth100, useFontsReady } from "../text/_shared";
import { brightest, clamp, darkest, lerp, rnd } from "./_shared";

/**
 * Helpers shared by the transitions of set B (kinetic, 3D, type and optical).
 * Generic helpers (math, palette, filters, demo) live in ./_shared.
 */

// ---------------------------------------------------------------------------------------------
// Motion

/**
 * Step response of a damped spring, 0 → 1 between t = 0 and t = 1, starting at rest. `zeta` is the
 * damping ratio (0.5 ≈ 16 % overshoot, 0.7 ≈ 5 %) and `peak` the time of the first overshoot.
 * The tiny remainder at t = 1 is faded out, so it ends exactly on 1.
 */
export function springStep(t: number, zeta = 0.6, peak = 0.45): number {
  const x = clamp(t);
  const z = clamp(zeta, 0.05, 0.95);
  const wd = Math.PI / Math.max(0.05, peak);
  const wn = wd / Math.sqrt(1 - z * z);
  const raw = (s: number) => 1 - Math.exp(-z * wn * s) * (Math.cos(wd * s) + ((z * wn) / wd) * Math.sin(wd * s));
  const end = raw(1);
  return raw(x) + (1 - end) * x * x * x;
}

/** Rate of change of `fn` at `t` (per unit of t), by central differences. */
export function slope(fn: (t: number) => number, t: number, h = 0.004): number {
  return (fn(Math.min(1, t + h)) - fn(Math.max(0, t - h))) / (Math.min(1, t + h) - Math.max(0, t - h));
}

/** Smoothstep 0 → 1 between a and b. */
export function smooth(x: number, a = 0, b = 1): number {
  const t = clamp((x - a) / Math.max(1e-6, b - a));
  return t * t * (3 - 2 * t);
}

/**
 * Camera shake after an impact: a decaying wobble (in px) for `frames` frames after `at`.
 * Deterministic: a pure function of the frame.
 */
export function impactShake(frame: number, at: number, amp: number, frames = 8, key = "shake"): { x: number; y: number } {
  const k = frame - at;
  if (k < 0 || k > frames) return { x: 0, y: 0 };
  const decay = Math.pow(1 - k / (frames + 1), 2);
  const sign = k % 2 === 0 ? 1 : -1;
  return {
    x: amp * 0.35 * decay * (rnd(key, "x", Math.round(k)) * 2 - 1),
    y: amp * decay * sign * (0.6 + 0.4 * rnd(key, "y", Math.round(k))),
  };
}

// ---------------------------------------------------------------------------------------------
// Palette

/** The color of the palette that is farthest from `bg` in luminance (paper or ink). */
export function contrastOf(p: Palette, bg: string): string {
  const l = luminance(bg);
  return Math.abs(l - luminance(p.paper)) > Math.abs(l - luminance(p.ink)) ? p.paper : p.ink;
}

/** Up to `n` accent colors for effects: the accents in multi palettes, the ink in dúo palettes. */
export function effectColors(p: Palette, n: number, offset = 0): string[] {
  return Array.from({ length: n }, (_, i) => (p.kind === "multi" ? p.accents[(i + offset) % p.accents.length] : p.ink));
}

// ---------------------------------------------------------------------------------------------
// Words (condensed type, upper case)

export const WORD_FONT = fontSpec("condensed", true);

export type Letter = { ch: string; x: number; w: number };
export type WordMetrics = { text: string; letters: Letter[]; width: number };

/** Upper-cased, trimmed word (or the fallback when it is empty). */
export function cleanWord(word: unknown, fallback: string): string {
  const w = String(word ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
  return w || fallback;
}

/**
 * Letters of a word in the condensed font, with their kerned positions (in em, from the left edge),
 * measured with the real font once it is loaded (the render waits for it).
 */
export function useWordMetrics(words: string[]): WordMetrics[] {
  const ready = useFontsReady();
  const key = words.join("\u0001");
  return useMemo(
    () =>
      words.map((text) => {
        const chars = [...text];
        const letters = chars.map((ch, i) => {
          const before = chars.slice(0, i).join("");
          const x = textWidth100(before, WORD_FONT, ready) / 100;
          return { ch, x, w: textWidth100(ch, WORD_FONT, ready) / 100 };
        });
        // The tracking adds space after every letter: the last one does not count.
        const width = Math.max(0.01, textWidth100(text, WORD_FONT, ready) / 100 - (WORD_FONT.tracking ?? 0));
        return { text, letters, width };
      }),
    // `key` holds every word.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, ready],
  );
}

/** Cap height of the condensed font, in em (Anton). */
export const WORD_CAP = 0.859;

// ---------------------------------------------------------------------------------------------
// Layers

/**
 * The surface behind scenes that move in 3D or shrink into cards: the palette's paper with a soft
 * light in the middle (it shows on dark papers) and darker edges.
 */
export function Stage({ palette }: { palette: Palette }) {
  const light = brightest(palette);
  const dark = darkest(palette);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.paper,
        backgroundImage: `radial-gradient(ellipse 85% 75% at 50% 45%, ${alpha(light, 0.17)}, ${alpha(light, 0.05)} 60%, ${alpha(light, 0)} 100%), radial-gradient(ellipse 90% 80% at 50% 50%, ${alpha(dark, 0)} 55%, ${alpha(dark, 0.35)})`,
      }}
    />
  );
}

/** Full-frame layer style (absolute, 100 %), plus extras. */
export function layer(extra: CSSProperties = {}): CSSProperties {
  return { position: "absolute", inset: 0, width: "100%", height: "100%", ...extra };
}

/** Rounds to two decimals (for transforms and opacities). */
export const r2 = (v: number) => Math.round(v * 100) / 100;
/** Rounds to three decimals (for scales). */
export const r3 = (v: number) => Math.round(v * 1000) / 1000;

/** Linear blend of two numbers with the transition progress clamped. */
export const mixClamped = (a: number, b: number, t: number) => lerp(a, b, clamp(t));
