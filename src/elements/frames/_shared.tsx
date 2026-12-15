import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { accentAt, alpha, EASE, luminance, progress, useClapy, type Palette } from "../../system";

/**
 * Shared helpers for the frames & layouts category: content slots, scaled content, the dotted
 * backdrop of the device demos, title fitting and the headline block.
 */

/** Average glyph width in em of each family (measured), to fit titles without measuring the DOM. */
export const EM = {
  display: 0.72,
  displayCaps: 0.84,
  condensed: 0.48,
  ui: 0.56,
  uiCaps: 0.68,
  mono: 0.6,
} as const;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** A frame that never comes (interpolate() needs finite numbers, so not Infinity). */
export const NEVER = 1e9;

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Accent number `i` that still reads on `palette.paper` (skips accents too close to the paper,
 * e.g. yellow on cream in an inverted multi palette). In dúo palettes it is the ink.
 */
export function accentOn(p: Palette, i: number, bg: string = p.paper): string {
  for (let k = 0; k < p.accents.length; k++) {
    const c = accentAt(p, i + k);
    if (contrast(c, bg) >= 2.2) return c;
  }
  return p.ink;
}

/** The darker of paper and ink (for shading that must darken in every palette, even inverted). */
export function darkest(p: Palette): string {
  return luminance(p.paper) <= luminance(p.ink) ? p.paper : p.ink;
}

/**
 * A 3D tilt as transform functions, only while it shows: near 0° it returns "" so the layer goes
 * back to 2D (Chrome draws 3D layers in tiles that can show 1px seams on clean, flat edges).
 */
export function tilt3d(perspective: number, axis: "X" | "Y", deg: number): string {
  return Math.abs(deg) < 0.25 ? "" : `perspective(${perspective}px) rotate${axis}(${deg}deg) `;
}

/** Elapsed / remaining helpers: 0 → 1 on the way in, 0 → 1 on the way out (end of the sequence). */
export function useLife(inDur: number, outDur: number, { delay = 0, exit = true }: { delay?: number; exit?: boolean } = {}) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const enter = progress(frame, delay, inDur, EASE.out);
  const leave = exit ? progress(frame, durationInFrames - outDur, outDur, EASE.in) : 0;
  return { frame, enter, leave, durationInFrames, exitAt: exit ? durationInFrames - outDur : NEVER };
}

/**
 * Splits a title in 1…maxLines balanced lines (or keeps the user's own "\n" breaks) and returns the
 * biggest font size that fits `width` (and `maxHeight`, if given).
 */
export function fitLines(
  text: string,
  {
    width,
    maxSize,
    em,
    maxLines = 3,
    maxHeight,
    lineHeight = 1.05,
  }: { width: number; maxSize: number; em: number; maxLines?: number; maxHeight?: number; lineHeight?: number },
): { lines: string[]; size: number } {
  const sizeFor = (lines: string[]) => {
    const longest = Math.max(1, ...lines.map((l) => l.length));
    let size = Math.min(maxSize, width / (longest * em));
    if (maxHeight) size = Math.min(size, maxHeight / (lines.length * lineHeight));
    return size;
  };
  const clean = text.trim();
  if (clean.includes("\n")) {
    const lines = clean.split("\n").map((l) => l.trim());
    return { lines, size: sizeFor(lines) };
  }
  const words = clean.split(/\s+/).filter(Boolean);
  let best = { lines: [clean], size: sizeFor([clean]) };
  for (let n = 2; n <= Math.min(maxLines, words.length); n++) {
    const lines = balance(words, n);
    const size = sizeFor(lines);
    if (size > best.size * 1.04) best = { lines, size };
  }
  return best;
}

/** Splits words in `n` lines minimizing the longest line (brute force, titles are short). */
function balance(words: string[], n: number): string[] {
  let best: string[] = [words.join(" ")];
  let bestLen = Infinity;
  const recurse = (start: number, left: number, acc: string[]) => {
    if (left === 1) {
      const lines = [...acc, words.slice(start).join(" ")];
      const len = Math.max(...lines.map((l) => l.length));
      if (len < bestLen) {
        bestLen = len;
        best = lines;
      }
      return;
    }
    for (let i = start + 1; i <= words.length - left + 1; i++) {
      recurse(i, left - 1, [...acc, words.slice(start, i).join(" ")]);
    }
  };
  recurse(0, n, []);
  return best;
}

/** A box that clips its content (a video, an image, a demo screen) to a rounded shape. */
export function Slot({ style, radius = 0, children }: { style?: CSSProperties; radius?: number; children?: ReactNode }) {
  return (
    <div style={{ position: "absolute", overflow: "hidden", borderRadius: radius, isolation: "isolate", ...style }}>
      {children}
    </div>
  );
}

/**
 * Renders `children` as if the frame were `vw × vh` px and scales it to cover (or fit) a
 * `width × height` box. Useful for content sized in `u` (like DemoScene) inside small tiles.
 */
export function Scaled({
  width,
  height,
  vw,
  vh,
  mode = "cover",
  children,
}: {
  width: number;
  height: number;
  vw: number;
  vh: number;
  mode?: "cover" | "contain";
  children?: ReactNode;
}) {
  const s = mode === "cover" ? Math.max(width / vw, height / vh) : Math.min(width / vw, height / vh);
  return (
    <div
      style={{
        position: "absolute",
        left: (width - vw * s) / 2,
        top: (height - vh * s) / 2,
        width: vw,
        height: vh,
        transform: `scale(${s})`,
        transformOrigin: "0 0",
      }}
    >
      {children}
    </div>
  );
}

/** Subtle dotted backdrop used behind the device demos (drifts slowly). */
export function DotBackdrop({ strength = 0.14, spacing = 38, drift = 0.35 }: { strength?: number; spacing?: number; drift?: number }) {
  const frame = useCurrentFrame();
  const { palette, u } = useClapy();
  const s = spacing * u;
  const off = (frame * drift * u) % s;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.paper,
        backgroundImage: `radial-gradient(circle, ${alpha(palette.ink, strength)} ${1.8 * u}px, transparent ${2.3 * u}px)`,
        backgroundSize: `${s}px ${s}px`,
        backgroundPosition: `${off}px ${off * 0.5}px`,
      }}
    />
  );
}

/** One line of text that slides out of a mask (enter `p` 0→1, exit `out` 0→1). */
export function MaskLine({ p, out = 0, children, style }: { p: number; out?: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ overflow: "hidden", padding: "0.1em 0.06em 0.16em", margin: "-0.1em -0.06em -0.16em", ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 115 - out * 115}%)`, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
}

/** Sizes of a Headline block, so a layout can place things around it before drawing it. */
export function layoutHeadline({
  kicker,
  title,
  width,
  maxSize,
  maxHeight,
  maxLines = 3,
  ut,
}: {
  kicker?: string;
  title: string;
  width: number;
  maxSize: number;
  maxHeight?: number;
  maxLines?: number;
  ut: number;
}) {
  const kickerSize = Math.min(24 * ut, maxSize * 0.42);
  const kickerH = kicker ? kickerSize * 2.1 : 0;
  const fit = fitLines(title, {
    width,
    maxSize,
    em: EM.display,
    maxLines,
    maxHeight: maxHeight ? maxHeight - kickerH : undefined,
    lineHeight: 1.08,
  });
  const titleH = title.trim() ? fit.lines.length * fit.size * 1.08 : 0;
  const longest = Math.max(0, ...fit.lines.map((l) => l.length));
  const kickerW = kicker ? kicker.length * kickerSize * (EM.mono + 0.24) + kickerSize * 2.2 : 0;
  /** Estimated width actually used by the text (≤ width). */
  const usedWidth = Math.min(width, Math.max(kickerW, title.trim() ? longest * fit.size * EM.display : 0));
  return { kickerSize, kickerH, lines: title.trim() ? fit.lines : [], size: fit.size, height: kickerH + titleH, usedWidth };
}

export type HeadlineProps = {
  kicker?: string;
  title: string;
  width: number;
  maxSize: number;
  maxHeight?: number;
  maxLines?: number;
  align?: "left" | "center";
  start?: number;
  exitAt?: number;
  color?: string;
};

/**
 * Kicker (small mono label) + big title with masked line reveals. Fits the title in `width`
 * (and `maxHeight`), enters at `start` and leaves at `exitAt`.
 */
export function Headline({ kicker, title, width, maxSize, maxHeight, maxLines = 3, align = "left", start = 0, exitAt = NEVER, color }: HeadlineProps) {
  const frame = useCurrentFrame();
  const { ut, palette, font } = useClapy();
  const ink = color ?? palette.ink;
  const L = layoutHeadline({ kicker, title, width, maxSize, maxHeight, maxLines, ut });
  const kIn = progress(frame, start, 16, EASE.out);
  const kOut = progress(frame, exitAt, 10, EASE.in);
  const bar = progress(frame, start + 6, 18, EASE.out);
  return (
    <div style={{ width, display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start", color: ink }}>
      {kicker ? (
        <div
          style={{
            height: L.kickerH,
            display: "flex",
            alignItems: "flex-start",
            gap: L.kickerSize * 0.6,
            opacity: kIn * (1 - kOut),
            transform: `translateX(${(1 - kIn) * -24 * ut}px)`,
          }}
        >
          <div
            style={{
              width: L.kickerSize * 1.6 * bar * (1 - kOut),
              height: L.kickerSize * 0.22,
              marginTop: L.kickerSize * 0.42,
              backgroundColor: accentOn(palette, 0),
            }}
          />
          <div
            style={{
              fontFamily: font.mono,
              fontWeight: 700,
              fontSize: L.kickerSize,
              lineHeight: 1.1,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {kicker}
          </div>
        </div>
      ) : null}
      <div
        style={{
          fontFamily: font.display,
          fontWeight: 800,
          fontSize: L.size,
          lineHeight: 1.08,
          letterSpacing: "-0.02em",
          textAlign: align,
        }}
      >
        {L.lines.map((line, i) => (
          <MaskLine
            key={i}
            p={progress(frame, start + 4 + i * 4, 18, EASE.out)}
            out={progress(frame, exitAt + i * 3, 12, EASE.in)}
            style={{ display: "flex", justifyContent: align === "center" ? "center" : "flex-start" }}
          >
            {line}
          </MaskLine>
        ))}
      </div>
    </div>
  );
}
