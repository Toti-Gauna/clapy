import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, random } from "remotion";
import { alpha, luminance, useClapy, type Palette } from "../../system";
import { brightest, clamp, darkest, useSafeId } from "../transitions/_shared";

/**
 * Shared helpers for the "fx" category (effects and looks). Two kinds of elements live here:
 * - overlays drawn on top of the footage (grain, dust, light leaks, flares, bars, flashes): they
 *   render `children` underneath and also work alone, exported with a transparent background;
 * - effects that change the footage itself (duotone, threshold, grades, glow, VHS, CRT, shake,
 *   zoom): `children` goes inside a wrapper with an SVG filter (`filter: url(#id)`) or a transform.
 * Either way `children` is rendered exactly once (a copy would play its audio twice).
 */

export {
  brightest,
  clamp,
  darkest,
  farthestCorner,
  FilterDefs,
  r1,
  rgb01,
  useImageReady,
  useSafeId,
  ZoomBlurFilter,
  zoomRampUrl,
} from "../transitions/_shared";

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooth 0 → 1 between `a` and `b`. */
export function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a || 1e-6));
  return t * t * (3 - 2 * t);
}

/** A number prop that may arrive as a string or be missing (CLI, Studio), with a fallback. */
export function num(v: unknown, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

const r4 = (v: number) => Math.round(v * 1e4) / 1e4;

/** `tableValues` for feFuncR/G/B: `n` samples of `f` over 0…1 (clamped to 0…1). */
export function tableValues(n: number, f: (x: number) => number): string {
  return Array.from({ length: n }, (_, i) => r4(clamp(f(i / (n - 1))))).join(" ");
}

/** Rec. 709 luma weights, applied to the sRGB values the filters see. */
export const LUMA: [number, number, number] = [0.2126, 0.7152, 0.0722];

/** feColorMatrix values that turn a picture into its luma (gray), alpha kept. */
export const GRAY_MATRIX = [0, 1, 2].map(() => `${LUMA.join(" ")} 0 0`).join("  ") + "  0 0 0 1 0";

/** Seconds from a serializable prop (array of numbers) → sorted, unique frames. */
export function framesOf(seconds: unknown, fps: number): number[] {
  const list = Array.isArray(seconds) ? seconds : [];
  const out = list.map((s) => Number(s)).filter((s) => Number.isFinite(s) && s >= 0).map((s) => Math.round(s * fps));
  return [...new Set(out)].sort((a, b) => a - b);
}

/**
 * The two colors of a two-tone effect, dark → light.
 * - pair 0: the palette's paper and ink (the darker one takes the shadows, so an inverted palette
 *   still gives a positive picture);
 * - pair k ≥ 1 (multi palettes only): accents sorted by luminance, the k-th darkest with the k-th
 *   lightest, so every pair has as much contrast as the palette allows. Duo palettes ignore it.
 */
export function tonePair(p: Palette, pair: number): { dark: string; light: string } {
  const k = Math.max(0, Math.round(num(pair, 0)));
  if (k === 0 || p.kind === "duo" || p.accents.length < 2) return { dark: darkest(p), light: brightest(p) };
  const sorted = [...p.accents].sort((a, b) => luminance(a) - luminance(b));
  const pairs = Math.floor(sorted.length / 2);
  const i = (k - 1) % pairs;
  return { dark: sorted[i], light: sorted[sorted.length - 1 - i] };
}

/**
 * Beat envelope: 1 on each beat, decaying exponentially (`decay` frames to fall to ~37 %).
 * `offset` is the time of the first beat, in seconds.
 */
export function beatPulse(frame: number, fps: number, bpm: number, offset: number, decay: number): number {
  const beat = (60 / Math.max(20, Math.min(400, num(bpm, 120)))) * fps;
  const t = frame - num(offset, 0) * fps;
  if (t < 0) return 0;
  const since = t - Math.floor(t / beat + 1e-6) * beat;
  return Math.exp(-since / Math.max(0.5, decay));
}

// ---------------------------------------------------------------------------------------------
// Before / after comparison (for the image effects)

/**
 * Filter primitives that keep the effect (the primitive whose result is "fx") only left of
 * `reveal × width`, and the untouched source on the right: a before/after wipe inside one filter, so
 * the footage is still rendered once. Renders nothing when `reveal ≥ 1` (the effect output is final).
 */
export function RevealPrimitives({ reveal, width, height }: { reveal: number; width: number; height: number }) {
  if (reveal >= 1) return null;
  return (
    <>
      <feFlood x={0} y={0} width={Math.max(0.01, reveal * width)} height={height} result="fx-reveal-mask" />
      <feComposite in="fx" in2="fx-reveal-mask" operator="in" result="fx-revealed" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="fx-revealed" />
      </feMerge>
    </>
  );
}

/** The divider of a before/after wipe: a hairline with a round handle, while 0 < reveal < 1. */
export function RevealLine({ reveal }: { reveal: number }) {
  const { width, height, u, box, palette } = useClapy();
  if (!(reveal > 0 && reveal < 1)) return null;
  const x = reveal * width;
  const light = brightest(palette);
  const dark = darkest(palette);
  const lw = Math.max(2, 3 * u);
  const r = 30 * u;
  const cy = box.y + box.height * 0.5;
  const a = 9 * u;
  const gap = 6 * u;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
      <rect x={x - lw / 2 - 2 * u} y={0} width={lw + 4 * u} height={height} fill={alpha(dark, 0.28)} />
      <rect x={x - lw / 2} y={0} width={lw} height={height} fill={light} />
      <circle cx={x} cy={cy} r={r + 3 * u} fill={alpha(dark, 0.28)} />
      <circle cx={x} cy={cy} r={r} fill={light} />
      <path
        d={`M${x - gap} ${cy - a} L${x - gap - a * 1.1} ${cy} L${x - gap} ${cy + a} Z M${x + gap} ${cy - a} L${x + gap + a * 1.1} ${cy} L${x + gap} ${cy + a} Z`}
        fill={dark}
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------
// Layers

/** Full-frame root of every fx element (clips anything that moves past the frame). */
export function FxRoot({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return <AbsoluteFill style={{ overflow: "hidden", ...style }}>{children}</AbsoluteFill>;
}

/**
 * Animated film grain in two palette colors: light specks and dark specks, from SVG feTurbulence
 * reseeded on every frame. The noise is computed on one small seamless tile that repeats with a
 * random offset per frame, so it stays cheap in 4K.
 */
export function GrainLayer({
  frame,
  seed = 0,
  size = 1,
  amount,
  light,
  dark,
  tile = 320,
  octaves = 2,
  blend,
}: {
  frame: number;
  seed?: number;
  /** Grain size: 1 = fine. */
  size?: number;
  /** 0 to 1. */
  amount: number;
  light: string;
  dark: string;
  /** Tile size in u. */
  tile?: number;
  octaves?: number;
  blend?: CSSProperties["mixBlendMode"];
}) {
  const { u, width, height } = useClapy();
  const id = useSafeId("fxgrain");
  if (amount <= 0) return null;
  const T = Math.max(96, Math.round(tile * u));
  const grainPx = Math.max(0.55, 1.15 * u * Math.max(0.3, size));
  const ox = Math.floor(random(`fxg-x-${seed}-${frame}`) * T);
  const oy = Math.floor(random(`fxg-y-${seed}-${frame}`) * T);
  // Specks: alpha grows fast away from the noise mean (0.5), light from red, dark from green.
  const k = 4.6;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0, opacity: clamp(amount), mixBlendMode: blend }}
    >
      <defs>
        <filter id={`${id}f`} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={1 / grainPx}
            numOctaves={octaves}
            seed={(Math.abs(Math.round(seed)) * 977 + frame * 13 + 1) % 100000}
            stitchTiles="stitch"
            result="n"
          />
          <feColorMatrix in="n" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${k} 0 0 0 ${-k * 0.53}`} result="aL" />
          <feFlood floodColor={light} result="cL" />
          <feComposite in="cL" in2="aL" operator="in" result="gL" />
          <feColorMatrix in="n" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 ${-k} 0 0 ${k * 0.47}`} result="aD" />
          <feFlood floodColor={dark} result="cD" />
          <feComposite in="cD" in2="aD" operator="in" result="gD" />
          <feMerge>
            <feMergeNode in="gD" />
            <feMergeNode in="gL" />
          </feMerge>
        </filter>
        <pattern id={`${id}p`} patternUnits="userSpaceOnUse" width={T} height={T} patternTransform={`translate(${ox} ${oy})`}>
          <rect width={T} height={T} fill="black" filter={`url(#${id}f)`} />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#${id}p)`} />
    </svg>
  );
}

/**
 * 0 → 1: how well a fine pattern repeating every `period` px survives the render scale (catalog
 * previews render at a fraction of the size, through the device pixel ratio). Fine textures such as
 * scanlines fade out there instead of aliasing into moiré; at full size they are untouched.
 */
export function useFineDetail(period: number): number {
  const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  return smoothstep(1.7, 2.9, period * dpr);
}

/** Whole pixels (≥ 1), so fine line patterns stay crisp. */
export const wholePx = (v: number) => Math.max(1, Math.round(v));

/** CSS for horizontal scanlines: a dark line of `line` px every `period` px. */
export function scanlines(color: string, period: number, line: number, strength: number): CSSProperties {
  const P = Math.max(2, Math.round(period));
  const L = Math.min(P - 1, Math.max(1, Math.round(line)));
  return {
    position: "absolute",
    inset: 0,
    backgroundImage: `repeating-linear-gradient(180deg, transparent 0px, transparent ${P - L}px, ${alpha(color, strength)} ${P - L}px, ${alpha(color, strength)} ${P}px)`,
  };
}

// ---------------------------------------------------------------------------------------------
// Text

/** Average glyph width in em per family (measured), to fit short texts without measuring the DOM. */
export const EM = { display: 0.72, condensed: 0.48, ui: 0.56, mono: 0.6 } as const;

/**
 * Splits `text` in at most `maxLines` balanced lines (or keeps the user's "\n") and returns the
 * biggest size (≤ maxSize) that fits `width`, given the family's average glyph width `em`.
 */
export function fitText(text: string, width: number, maxSize: number, em: number, maxLines = 2): { lines: string[]; size: number } {
  const clean = text.trim();
  if (!clean) return { lines: [], size: maxSize };
  const sizeFor = (lines: string[]) => Math.min(maxSize, width / (Math.max(1, ...lines.map((l) => l.length)) * em));
  if (clean.includes("\n")) {
    const lines = clean.split("\n").map((l) => l.trim());
    return { lines, size: sizeFor(lines) };
  }
  const words = clean.split(/\s+/);
  let best = { lines: [clean], size: sizeFor([clean]) };
  for (let n = 2; n <= Math.min(maxLines, words.length); n++) {
    // Greedy balance: break where each line gets closest to an equal share.
    const target = clean.length / n;
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (cur && next.length > target * 1.08 && lines.length < n - 1) {
        lines.push(cur);
        cur = w;
      } else cur = next;
    }
    lines.push(cur);
    const size = sizeFor(lines);
    if (size > best.size * 1.04) best = { lines, size };
  }
  return best;
}
