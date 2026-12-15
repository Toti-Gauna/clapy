import { getLength } from "@remotion/paths";
import type { CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, onColor, progress, Sfx, useClapy, type Palette, type SfxName } from "../../system";
import { baselineOf, capTopOf, clamp, contrasts, fitSize, fontCss, hump, initials, letters, textWidth, wobble, type FontKey } from "./_shared";

/* ------------------------------------------------------------------------------------------------
 * Monoline glyphs: a small geometric alphabet drawn as strokes (cap height = 100 units), so the
 * monogram can be "written" stroke by stroke. Each glyph is a list of strokes in drawing order.
 * --------------------------------------------------------------------------------------------- */
type Glyph = { w: number; s: string[] };

const GLYPHS: Record<string, Glyph> = {
  A: { w: 70, s: ["M0 100 L35 0 L70 100", "M14 62 H56"] },
  B: { w: 62, s: ["M0 100 V0", "M0 0 H34 A23 23 0 0 1 34 46 H0", "M0 46 H36 A27 27 0 0 1 36 100 H0"] },
  C: { w: 86, s: ["M85.36 14.64 A50 50 0 1 0 85.36 85.36"] },
  D: { w: 84, s: ["M0 100 V0", "M0 0 H34 A50 50 0 0 1 34 100 H0"] },
  E: { w: 60, s: ["M60 0 H0 V100 H60", "M0 50 H48"] },
  F: { w: 60, s: ["M60 0 H0 V100", "M0 50 H48"] },
  G: { w: 100, s: ["M85.36 14.64 A50 50 0 1 0 100 50", "M100 50 H56"] },
  H: { w: 68, s: ["M0 0 V100", "M68 0 V100", "M0 50 H68"] },
  I: { w: 0, s: ["M0 100 V0"] },
  J: { w: 52, s: ["M52 0 V74 A26 26 0 0 1 0 74"] },
  K: { w: 64, s: ["M0 0 V100", "M62 0 L0 62", "M24 38 L64 100"] },
  L: { w: 56, s: ["M0 0 V100 H56"] },
  M: { w: 84, s: ["M0 100 V0 L42 72 L84 0 V100"] },
  N: { w: 70, s: ["M0 100 V0 L70 100 V0"] },
  Ñ: { w: 70, s: ["M0 100 V0 L70 100 V0", "M12 -22 H58"] },
  O: { w: 100, s: ["M50 0 A50 50 0 1 0 50 100 A50 50 0 1 0 50 0"] },
  P: { w: 60, s: ["M0 100 V0", "M0 0 H32 A26 26 0 0 1 32 52 H0"] },
  Q: { w: 100, s: ["M50 0 A50 50 0 1 0 50 100 A50 50 0 1 0 50 0", "M66 66 L100 100"] },
  R: { w: 62, s: ["M0 100 V0", "M0 0 H32 A26 26 0 0 1 32 52 H0", "M30 52 L62 100"] },
  S: { w: 50, s: ["M46.65 12.5 A25 25 0 1 0 25 50 A25 25 0 1 1 3.35 87.5"] },
  T: { w: 68, s: ["M0 0 H68", "M34 0 V100"] },
  U: { w: 66, s: ["M0 0 V67 A33 33 0 0 0 66 67 V0"] },
  V: { w: 70, s: ["M0 0 L35 100 L70 0"] },
  W: { w: 100, s: ["M0 0 L25 100 L50 22 L75 100 L100 0"] },
  X: { w: 66, s: ["M0 0 L66 100", "M66 0 L0 100"] },
  Y: { w: 68, s: ["M0 0 L34 50 L68 0", "M34 50 V100"] },
  Z: { w: 64, s: ["M0 0 H64 L0 100 H64"] },
  "0": { w: 64, s: ["M32 0 A32 50 0 1 0 32 100 A32 50 0 1 0 32 0"] },
  "1": { w: 30, s: ["M0 20 L30 0 V100"] },
  "2": { w: 60, s: ["M2 28 A28 28 0 1 1 54.25 42 L0 100 H60"] },
  "3": { w: 58, s: ["M2 0 H56 L24 40 A30 30 0 1 1 2 88"] },
  "4": { w: 64, s: ["M46 100 V0 L0 66 H64"] },
  "5": { w: 60, s: ["M56 0 H6 L2 44 A30 29 0 1 1 0 90"] },
  "6": { w: 64, s: ["M48 0 L10 52", "M32 36 A32 32 0 1 0 32 100 A32 32 0 1 0 32 36"] },
  "7": { w: 62, s: ["M0 0 H62 L20 100"] },
  "8": { w: 60, s: ["M30 46 A24 23 0 1 1 30 0 A24 23 0 1 1 30 46 A30 27 0 1 0 30 100 A30 27 0 1 0 30 46"] },
  "9": { w: 64, s: ["M16 100 L54 48", "M32 64 A32 32 0 1 0 32 0 A32 32 0 1 0 32 64"] },
};

/** Stroke width, letter gap and the dot (the ball) in glyph units. */
const SW = 13;
const GAP = 30;
const DOT_R = 10.5;
const DOT_Y = -31;

const LENGTHS = new Map<string, number[]>();
function strokeLengths(ch: string, g: Glyph): number[] {
  let l = LENGTHS.get(ch);
  if (!l) {
    l = g.s.map((d) => getLength(d));
    LENGTHS.set(ch, l);
  }
  return l;
}

export type MonoGlyph = { ch: string; g: Glyph; x: number; lens: number[]; total: number };
export type MonoLayout = { glyphs: MonoGlyph[]; width: number };

/** Lays out a monogram (unknown characters are skipped; falls back to "C"). */
export function layoutMonogram(text: string): MonoLayout {
  const chars = [...text.toUpperCase()].filter((c) => GLYPHS[c]);
  const list = chars.length ? chars : ["C"];
  let x = 0;
  const glyphs = list.map((ch, i) => {
    const g = GLYPHS[ch];
    if (i > 0) x += GAP;
    const lens = strokeLengths(ch, g);
    const item = { ch, g, x, lens, total: lens.reduce((a, b) => a + b, 0) };
    x += g.w;
    return item;
  });
  return { glyphs, width: x };
}

/** Draws the monogram strokes. `draw[i]` is how much of letter i is written (0 to 1). */
export function MonoStrokes({ layout, draw, color }: { layout: MonoLayout; draw: number[]; color: string }) {
  return (
    <>
      {layout.glyphs.map((gl, i) => {
        const p = clamp(draw[i] ?? 1);
        if (p <= 0) return null;
        let left = p * gl.total;
        return (
          <g key={i} transform={`translate(${gl.x} 0)`}>
            {gl.g.s.map((d, j) => {
              const len = gl.lens[j];
              const shown = Math.min(len, Math.max(0, left));
              left -= len;
              if (shown <= 0.01) return null;
              return (
                <path
                  key={j}
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={SW}
                  strokeLinecap="butt"
                  strokeLinejoin="round"
                  strokeDasharray={shown >= len ? undefined : `${len} ${len}`}
                  strokeDashoffset={shown >= len ? undefined : len - shown}
                />
              );
            })}
          </g>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Lockup layout: monogram on top, the name in one or two lines, a mono subtitle. Shared with the
 * signature outro so both end on exactly the same picture.
 * --------------------------------------------------------------------------------------------- */
const NAME_KEY: FontKey = "display700";
const SUB_KEY: FontKey = "mono700";
const SUB_LS = 0.22;

export type LockupLayout = ReturnType<typeof useLockupLayout>;

export function useLockupLayout(name: string, subtitle: string, monogram: string) {
  const c = useClapy();
  const { box, u, ut, isPortrait } = c;
  const words = name.trim().split(/\s+/).filter(Boolean);
  const lines = words.length > 1 ? [words[0], words.slice(1).join(" ")] : [words[0] ?? ""];
  const mono = layoutMonogram(monogram.trim() || initials(name));
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;

  // Name size: fits the widest line, capped, and so the whole lockup stays in ~80 % of the box height.
  const maxLineW = box.width * (isPortrait ? 0.9 : 0.62);
  let S = Math.min(isPortrait ? 150 * ut : 132 * ut, ...lines.map((l) => fitSize(l, NAME_KEY, maxLineW, Infinity)));
  const subText = subtitle.trim().toUpperCase();
  const lockupH = (s: number) => s * (0.6 * 1.36 + 0.5 + 0.75 + (lines.length > 1 ? 0.36 + 0.75 : 0) + (subText ? 0.5 + 0.2 : 0));
  S = Math.min(S, (box.height * 0.8) / (lockupH(1) || 1));

  // Monogram: big while it forms, small in the lockup.
  const monoRatio = (mono.width + SW) / 100;
  const bigH = Math.min(box.height * (isPortrait ? 0.27 : 0.34), (box.width * 0.72) / monoRatio, 380 * u);
  const smallH = S * 0.6;

  let subSize = Math.max(22 * ut, S * 0.24);
  if (subText) subSize = Math.min(subSize, fitSize(subText, SUB_KEY, box.width * 0.92, Infinity, SUB_LS));

  // Vertical stack (cap-height based), centered in the safe box.
  const dotExtra = (-(DOT_Y - DOT_R) / 100) * smallH; // the dot sits above the monogram
  const g1 = S * 0.5;
  const g2 = S * 0.36;
  const g3 = S * 0.5;
  const capH = 0.75 * S;
  const total = dotExtra + smallH + g1 + capH + (lines.length > 1 ? g2 + capH : 0) + (subText ? g3 + 0.73 * subSize : 0);
  const top = cy - total / 2;
  const monoTop = top + dotExtra;
  const line1Cap = monoTop + smallH + g1;
  const lineCaps = [line1Cap, line1Cap + capH + g2];
  const subCap = lineCaps[lines.length - 1] + capH + g3;

  return {
    cx,
    cy,
    S,
    lines,
    lineCaps,
    mono,
    bigH,
    smallH,
    big: { x: cx, y: cy },
    small: { x: cx, y: monoTop + smallH / 2 },
    sub: { text: subText, size: subSize, cap: subCap },
  };
}

/** Where the dot (the ball) sits for a monogram drawn `h` px tall, centered at (mx, my). */
export function dotPosition(layout: MonoLayout, mx: number, my: number, h: number) {
  const s = h / 100;
  const first = layout.glyphs[0];
  return {
    x: mx + (first.x + first.g.w / 2 - layout.width / 2) * s,
    y: my + (DOT_Y - 50) * s,
    r: DOT_R * s,
    baseline: my + 50 * s,
  };
}

export type LockupColors = { fg: string; accent: string; dot: string; outlineSecond: boolean };

/** Lockup colors for a palette: name in ink, second word in an accent (outlined in dúo palettes). */
export function lockupColors(p: Palette): LockupColors {
  const accent = accentAt(p, 0);
  const duo = p.kind === "duo";
  return { fg: p.ink, accent, dot: duo ? p.ink : accent, outlineSecond: duo };
}

export type LockupAnim = {
  /** Monogram center and cap height in px. */
  mono: { x: number; y: number; h: number };
  /** How much of each monogram letter is written. */
  draw: number[];
  /** Per-letter state of the name (index across both lines): 0 hidden → 1 in place. */
  letter: (i: number) => number;
  /** Per-letter exit (0 in place → 1 gone). */
  letterOut?: (i: number) => number;
  /** Subtitle characters shown (fractional ok) and its opacity. */
  subChars: number;
  subOpacity?: number;
  /** Typing cursor opacity. */
  cursor: number;
  /** Ball/dot: offset from its rest spot and squash, plus a scale (0 hides it). */
  dot?: { dx: number; dy: number; sx: number; sy: number; scale: number };
};

/** The finished lockup (monogram + name + subtitle) at any stage of its animation. */
export function Lockup({ lay, anim, colors }: { lay: LockupLayout; anim: LockupAnim; colors: LockupColors }) {
  const { width, height } = useClapy();
  const mono = lay.mono;
  const h = anim.mono.h;
  const s = h / 100;
  const dp = dotPosition(mono, anim.mono.x, anim.mono.y, h);
  const d = anim.dot ?? { dx: 0, dy: 0, sx: 1, sy: 1, scale: 1 };
  let idx = 0;
  return (
    <AbsoluteFill>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${anim.mono.x - (mono.width / 2) * s} ${anim.mono.y - 50 * s}) scale(${s})`}>
          <MonoStrokes layout={mono} draw={anim.draw} color={colors.fg} />
        </g>
        {d.scale > 0.001 && (
          <ellipse
            cx={dp.x + d.dx}
            cy={dp.y + d.dy + dp.r * (1 - d.sy) * d.scale}
            rx={dp.r * d.sx * d.scale}
            ry={dp.r * d.sy * d.scale}
            fill={colors.dot}
          />
        )}
      </svg>
      {lay.lines.map((line, li) => {
        const chars = letters(line);
        const second = li === 1;
        const style: CSSProperties = {
          ...fontCss(NAME_KEY, lay.S),
          position: "absolute",
          left: lay.cx,
          top: lay.lineCaps[li] - capTopOf(NAME_KEY, lay.S),
          transform: "translateX(-50%)",
          display: "flex",
          color: second ? (colors.outlineSecond ? "transparent" : colors.accent) : colors.fg,
          WebkitTextStroke: second && colors.outlineSecond ? `${Math.max(1.5, lay.S * 0.024)}px ${colors.fg}` : undefined,
        };
        return (
          <div key={li} style={style}>
            {chars.map((ch, ci) => {
              const i = idx++;
              const p = clamp(anim.letter(i));
              const out = clamp(anim.letterOut?.(i) ?? 0);
              const pin = EASE.back(p);
              const y = (1 - pin) * 0.5 * lay.S + EASE.in(out) * 0.35 * lay.S;
              const rot = (1 - pin) * (i % 2 ? 10 : -10) + out * (i % 2 ? -8 : 8);
              const op = clamp(p * 3) * (1 - EASE.in(out));
              return (
                <span
                  key={ci}
                  style={{
                    display: "inline-block",
                    opacity: op,
                    transform: `translateY(${y}px) rotate(${rot}deg) scale(${mix(0.6, 1, pin)})`,
                    transformOrigin: "50% 80%",
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        );
      })}
      {lay.sub.text && anim.subChars > 0 && (
        <SubtitleLine lay={lay} chars={anim.subChars} cursor={anim.cursor} opacity={anim.subOpacity ?? 1} colors={colors} />
      )}
    </AbsoluteFill>
  );
}

function SubtitleLine({ lay, chars, cursor, opacity, colors }: { lay: LockupLayout; chars: number; cursor: number; opacity: number; colors: LockupColors }) {
  const { size, text, cap } = lay.sub;
  const fullW = textWidth(text, SUB_KEY, size, SUB_LS);
  const shown = text.slice(0, Math.floor(chars));
  const cw = textWidth("M", SUB_KEY, size, SUB_LS);
  return (
    <div
      style={{
        ...fontCss(SUB_KEY, size, SUB_LS),
        position: "absolute",
        left: lay.cx - fullW / 2 + (SUB_LS * size) / 2,
        top: cap - capTopOf(SUB_KEY, size),
        color: alpha(colors.fg, 0.78),
        opacity,
      }}
    >
      {shown}
      <span
        style={{
          position: "absolute",
          left: textWidth(shown, SUB_KEY, size, SUB_LS),
          top: capTopOf(SUB_KEY, size) - size * 0.12,
          width: cw * 0.62,
          height: baselineOf(SUB_KEY, size) - capTopOf(SUB_KEY, size) + size * 0.24,
          backgroundColor: colors.accent,
          opacity: cursor,
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * The kinetic gate intro.
 * --------------------------------------------------------------------------------------------- */
export type KineticGateProps = {
  name: string;
  subtitle: string;
  monogram: string;
  /** 1 = normal; 2 = twice as fast. */
  speed: number;
  sound: boolean;
};

type Wipe = { start: number; dur: number; ox: number; oy: number; bg: string; fg: string; dot: string; ring: string; gap: boolean };

const NAME_STEP = 1.4;
const SUB_STEP = 0.6;

/** Ball timeline (design frames at speed 1). */
const B = { drop: 3, land1: 13, off1: 15, land2: 24, off2: 25.5, land3: 31, crouch: 33, launch: 37, arrive: 47 };

/** Timeline of the gate for a monogram of `n` letters (design frames). */
export function gateTimeline(n: number, duo: boolean) {
  const letterWipe = (k: number) => (k === 0 ? 42 : 39 + k * 15);
  const settle = !duo || n % 2 === 0;
  const afterLetters = letterWipe(n - 1) + 15;
  const settleStart = afterLetters;
  const finalStart = settle ? settleStart + 13 : afterLetters + 2;
  const nameStart = finalStart + 8;
  return { letterWipe, settle, settleStart, finalStart, shrinkStart: finalStart - 8, nameStart, drawDone: letterWipe(n - 1) + 14 };
}

function wipeColors(p: Palette, n: number, settle: boolean): Omit<Wipe, "start" | "dur" | "ox" | "oy">[] {
  const out: Omit<Wipe, "start" | "dur" | "ox" | "oy">[] = [];
  const duo = p.kind === "duo";
  const total = n + (settle ? 1 : 0) + 1;
  const a0 = accentAt(p, 0);
  for (let j = 0; j < total; j++) {
    let bg: string;
    let ring: string;
    if (duo) {
      bg = (total - 1 - j) % 2 === 0 ? p.paper : p.ink;
      ring = bg;
    } else if (j < n) {
      bg = accentAt(p, 2 * j);
      ring = accentAt(p, 2 * j + 1);
    } else if (j < total - 1) {
      bg = p.ink;
      ring = accentAt(p, 2 * n);
    } else {
      bg = p.paper;
      ring = accentAt(p, 2 * n + 1);
    }
    const fg = onColor(p, bg);
    const dot = duo ? fg : bg !== a0 && contrasts(a0, bg, 0.1) ? a0 : fg;
    out.push({ bg, fg, dot, ring, gap: duo });
  }
  return out;
}

export function KineticGate({ name, subtitle, monogram, speed, sound }: KineticGateProps) {
  const frame = useCurrentFrame();
  const { width, height, palette: p, u } = useClapy();
  const lay = useLockupLayout(name, subtitle, monogram);
  const sp = Math.max(0.1, speed || 1);
  const T = frame * sp;
  const at = (t: number) => Math.round(t / sp);
  const n = lay.mono.glyphs.length;
  const duo = p.kind === "duo";
  const tl = gateTimeline(n, duo);
  const colors = lockupColors(p);

  // Monogram geometry: big at the center while it forms, then shrinks up into the lockup.
  const big = dotPosition(lay.mono, lay.big.x, lay.big.y, lay.bigH);
  const shrink = EASE.inOut(progress(T, tl.shrinkStart, 24, (x) => x));
  const pop = 0.07 * hump(T, tl.drawDone - 1, 9);
  const monoH = mix(lay.bigH, lay.smallH, shrink) * (1 + pop * (1 - shrink));
  const monoX = mix(lay.big.x, lay.small.x, shrink);
  const monoY = mix(lay.big.y, lay.small.y, shrink);
  const draw = lay.mono.glyphs.map((_, k) => {
    if (k === 0) return EASE.out(progress(T, B.launch, B.arrive - B.launch, (x) => x));
    const s = tl.letterWipe(k) + 2;
    return EASE.inOut(progress(T, s, 12, (x) => x));
  });

  // Name, subtitle and the final hop of the dot.
  const nLetters = [...lay.lines.join("")].length;
  const subStart = tl.nameStart + nLetters * NAME_STEP - 1;
  const typed = subStart + lay.sub.text.length * SUB_STEP;
  const hopStart = lay.sub.text ? typed + 2 : tl.nameStart + nLetters * NAME_STEP + 6;

  // Ball: drop, three bounces, crouch, then it shoots up and becomes the dot.
  const rb = big.r;
  const ground = big.baseline;
  const restY = ground - rb;
  const startY = -rb * 3;
  let by = restY;
  let sx = 1;
  let sy = 1;
  let anchored = false; // squash against the ground
  if (T < B.land1) {
    const s = clamp((T - B.drop) / (B.land1 - B.drop));
    by = mix(startY, restY, s * s);
    sy = 1 + 0.38 * s;
    sx = 1 - 0.16 * s;
  } else if (T < B.off1) {
    const q = Math.sin((Math.PI * (T - B.land1)) / (B.off1 - B.land1 + 0.6));
    sy = 1 - 0.45 * q;
    sx = 1 + 0.42 * q;
    anchored = true;
  } else if (T < B.land2) {
    const s = (T - B.off1) / (B.land2 - B.off1);
    by = restY - lay.bigH * 0.42 * 4 * s * (1 - s);
    const v = Math.abs(1 - 2 * s);
    sy = 1 + 0.22 * v;
    sx = 1 - 0.1 * v;
  } else if (T < B.off2) {
    const q = Math.sin((Math.PI * (T - B.land2)) / (B.off2 - B.land2 + 0.5));
    sy = 1 - 0.3 * q;
    sx = 1 + 0.28 * q;
    anchored = true;
  } else if (T < B.land3) {
    const s = (T - B.off2) / (B.land3 - B.off2);
    by = restY - lay.bigH * 0.12 * 4 * s * (1 - s);
    const v = Math.abs(1 - 2 * s);
    sy = 1 + 0.1 * v;
    sx = 1 - 0.05 * v;
  } else if (T < B.launch) {
    const settle = wobble(T - B.land3, 0.16, 1.6, 1.4);
    const crouch = EASE.out(progress(T, B.crouch, B.launch - B.crouch, (x) => x));
    sy = 1 - settle - 0.32 * crouch;
    sx = 1 + settle * 0.8 + 0.26 * crouch;
    anchored = true;
  }
  const launched = T >= B.launch;
  // After the launch the ball is the dot of the monogram: drawn by the lockup in every layer.
  const rise = EASE.back(progress(T, B.launch, B.arrive - B.launch, (x) => x));
  const riseLin = clamp((T - B.launch) / (B.arrive - B.launch));
  const dotNow = dotPosition(lay.mono, monoX, monoY, monoH);
  const flyY = mix(restY, big.y, rise);
  const dotAnim = (() => {
    if (!launched) return { dx: 0, dy: 0, sx: 1, sy: 1, scale: 0 };
    if (riseLin < 1) {
      const st = (1 - riseLin) * (1 - riseLin);
      return { dx: big.x - dotNow.x, dy: flyY - dotNow.y, sx: 1 - 0.3 * st, sy: 1 + 0.65 * st, scale: 1 };
    }
    // Lands on its spot, then a small hop at the end of the intro.
    const land = wobble(T - B.arrive, 0.22, 1.6, 1.3);
    const hopT = (T - hopStart) / 10;
    const hop = hopT > 0 && hopT < 1 ? 4 * hopT * (1 - hopT) : 0;
    const hopLand = wobble(T - (hopStart + 10), 0.25, 1.5, 1.4);
    return {
      dx: 0,
      dy: -hop * dotNow.r * 3.2,
      sx: 1 + (land + hopLand) * 0.8 - hop * 0.12,
      sy: 1 - land - hopLand + hop * 0.18,
      scale: 1,
    };
  })();

  // Wipes.
  const cols = wipeColors(p, n, tl.settle);
  const origins: { x: number; y: number }[] = [];
  const starts: number[] = [];
  for (let k = 0; k < n; k++) {
    // Each gate opens around its letter (the first one as the ball reaches the top).
    const g = lay.mono.glyphs[k];
    const s = lay.bigH / 100;
    origins.push({ x: lay.big.x + (g.x + g.g.w / 2 - lay.mono.width / 2) * s, y: lay.big.y + (k === 0 ? 8 * s : 0) });
    starts.push(tl.letterWipe(k));
  }
  if (tl.settle) {
    origins.push({ x: big.x, y: big.y });
    starts.push(tl.settleStart);
  }
  origins.push({ x: lay.cx, y: lay.cy });
  starts.push(tl.finalStart);
  const wipes: Wipe[] = cols.map((c, j) => ({ ...c, start: starts[j], dur: j === cols.length - 1 ? 20 : 18, ox: origins[j].x, oy: origins[j].y }));
  const farthest = (x: number, y: number) => Math.max(Math.hypot(x, y), Math.hypot(width - x, y), Math.hypot(x, height - y), Math.hypot(width - x, height - y));
  const radii = wipes.map((w) => {
    const far = farthest(w.ox, w.oy);
    const t = progress(T, w.start, w.dur, (x) => x);
    return t <= 0 ? -1 : mix(0, far * 1.02, EASE.inOut(t) * 0.92 + EASE.in(t) * 0.08);
  });
  const fullAt = radii.map((r, j) => r >= farthest(wipes[j].ox, wipes[j].oy));
  let firstVisible = -1; // -1 = base layer
  fullAt.forEach((f, j) => {
    if (f) firstVisible = j;
  });

  const finalIdx = wipes.length - 1;
  const nameLetter = (i: number) => progress(T, tl.nameStart + i * NAME_STEP, 12, (x) => x);
  const subChars = Math.max(0, (T - subStart) / SUB_STEP);
  const cursor = T < subStart ? 0 : T < typed ? 1 : (Math.floor((T - typed) / 6) % 2 === 0 ? 1 : 0.15) * (1 - progress(T, typed + 9, 5));

  const layerContent = (j: number) => {
    const c = j < 0 ? null : wipes[j];
    const fg = c ? c.fg : p.ink;
    const dot = c ? c.dot : accentAt(p, 0);
    const isFinal = j === finalIdx;
    return (
      <Lockup
        lay={lay}
        colors={{ ...colors, fg, dot }}
        anim={{
          mono: { x: monoX, y: monoY, h: monoH },
          draw,
          letter: isFinal ? nameLetter : () => 0,
          subChars: isFinal ? subChars : 0,
          cursor,
          dot: dotAnim,
        }}
      />
    );
  };

  // Ground line, impact ticks and the falling ball (only on the base layer, before the gate opens).
  const groundW = rb * 6.4 * EASE.out(progress(T, 0, 10, (x) => x)) * (1 - EASE.in(progress(T, B.launch, 6, (x) => x)));
  const ticks = [
    { at: B.land1, k: 1 },
    { at: B.land2, k: 0.7 },
    { at: B.land3, k: 0.45 },
    { at: B.launch, k: 0.8 },
  ];
  const ballY = anchored ? ground - rb * sy : by;

  const sfx: { name: SfxName; t: number; v: number }[] = [
    { name: "pop", t: B.land1, v: 0.55 },
    { name: "tick", t: B.land2, v: 0.6 },
    { name: "tick", t: B.land3, v: 0.4 },
    { name: "swish-up", t: B.launch - 12, v: 0.35 },
    { name: "click", t: B.arrive, v: 0.5 },
    ...wipes.map((w, j) => ({ name: (j === finalIdx ? "whoosh" : "swoosh") as SfxName, t: j === finalIdx ? w.start - 10 : w.start - 3, v: j === finalIdx ? 0.45 : 0.4 })),
    ...lay.mono.glyphs.slice(1).map((_, k) => ({ name: "tick" as SfxName, t: tl.letterWipe(k + 1) + 3, v: 0.5 })),
    { name: "pop", t: tl.drawDone, v: 0.45 },
    ...Array.from({ length: Math.ceil(nLetters / 2) }, (_, i) => ({ name: "tick" as SfxName, t: tl.nameStart + i * NAME_STEP * 2 + 2, v: 0.22 })),
    { name: "ding", t: subStart, v: 0.4 },
    { name: "tick", t: hopStart + 10, v: 0.35 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      {firstVisible < 0 && (
        <AbsoluteFill>
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            {groundW > 0.5 && (
              <line
                x1={big.x - groundW / 2}
                x2={big.x + groundW / 2}
                y1={ground + rb * 0.09}
                y2={ground + rb * 0.09}
                stroke={alpha(p.ink, 0.4)}
                strokeWidth={rb * 0.18}
                strokeLinecap="round"
              />
            )}
            {ticks.map(({ at: t0, k }, ti) => {
              const q = (T - t0) / 7;
              if (q < 0 || q > 1) return null;
              const e = EASE.out(q);
              return [-1, 1].flatMap((side) =>
                [22, 52].map((deg, di) => {
                  const a = (deg * Math.PI) / 180;
                  const r1 = rb * (1.35 + 1.7 * e) * (di ? 0.9 : 1);
                  const len = rb * 1.25 * k * (1 - e);
                  const ux = side * Math.cos(a);
                  const uy = -Math.sin(a);
                  return (
                    <line
                      key={`${ti}-${side}-${di}`}
                      x1={big.x + ux * r1}
                      y1={ground - rb * 0.25 + uy * r1}
                      x2={big.x + ux * (r1 + len)}
                      y2={ground - rb * 0.25 + uy * (r1 + len)}
                      stroke={p.ink}
                      strokeWidth={rb * 0.22}
                      strokeLinecap="round"
                    />
                  );
                }),
              );
            })}
            {!launched && T >= B.drop && <ellipse cx={big.x} cy={ballY} rx={rb * sx} ry={rb * sy} fill={accentAt(p, 0)} />}
          </svg>
          {launched && layerContent(-1)}
        </AbsoluteFill>
      )}
      {wipes.map((w, j) => {
        const r = radii[j];
        if (r < 0 || j < firstVisible) return null;
        const ringW = Math.min(110 * u, Math.max(6 * u, r * 0.13));
        const gap = w.gap ? Math.min(40 * u, r * 0.07 + 3 * u) : 0;
        return (
          <AbsoluteFill key={j}>
            {!fullAt[j] && (
              <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
                <circle cx={w.ox} cy={w.oy} r={r + gap + ringW / 2} fill="none" stroke={w.ring} strokeWidth={ringW} />
              </svg>
            )}
            <AbsoluteFill style={{ clipPath: fullAt[j] ? undefined : `circle(${Math.max(0, r)}px at ${w.ox}px ${w.oy}px)` }}>
              <AbsoluteFill style={{ backgroundColor: w.bg }} />
              {layerContent(j)}
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })}
      {sfx.map((s, i) => (
        <Sfx key={i} name={s.name} at={at(s.t)} volume={s.v} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

export const kineticGateEntry = defineEntry<KineticGateProps>({
  id: "intro-kinetic-gate",
  category: "intros",
  title: "Portal cinético",
  description:
    "La intro insignia: una pelotita cae, rebota y se abre en círculos de color que escriben el monograma trazo a trazo; después el nombre se arma letra por letra con una línea en mono abajo.",
  component: KineticGate,
  defaultProps: { name: "Martina Sol", subtitle: "Directora creativa", monogram: "MS", speed: 1, sound: true },
  propsDoc: {
    name: "Nombre completo. La primera palabra va en el color principal y el resto en un acento (en paletas dúo, calado).",
    subtitle: "Línea chica en mono debajo del nombre (rol, canal o lema). Vacío para no mostrarla.",
    monogram: "Iniciales que se dibujan trazo a trazo (letras A–Z y números). Vacío usa las iniciales del nombre. Cada letra extra suma medio segundo.",
    speed: "Velocidad: 1 es normal, 1.5 más rápido, 0.8 más pausado. Ajustá la duración del video en la misma proporción.",
    sound: "Si suenan los rebotes, los barridos, las letras y el «ding» final.",
  },
  durationInFrames: 135,
  stillFrame: 66,
  palette: "cinetica",
  sounds: ["pop", "tick", "swish-up", "click", "swoosh", "whoosh", "ding"],
  tags: ["intro", "nombre", "monograma", "círculos", "rebote", "firma"],
  tips: [
    "Pensada para abrir un video personal o de portfolio: en «cinetica» cada barrido cambia de color; en una paleta dúo alterna tinta y papel.",
    "Termina quieta con el nombre armado: cortá directo al contenido o encadená con una transición. Para cerrar con el mismo look usá «Firma» (outro-signature).",
    "Con monogramas de 1 o 2 letras queda más limpia; con 3 sumá 15 cuadros a la duración.",
  ],
});
