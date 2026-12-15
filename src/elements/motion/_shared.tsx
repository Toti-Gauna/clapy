import { useId } from "react";
import { useClapy } from "../../system";

/** Shared helpers for the motion graphics. */

/** A unique id that is safe inside `url(#...)`. */
export function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Positive modulo (also for negative numbers). */
export function mod(v: number, m: number): number {
  return ((v % m) + m) % m;
}

/** Eased 0 → 1 while `t` goes from `a` to `b` (fractions, not frames). */
export function seg(t: number, a: number, b: number, ease: (x: number) => number = (x) => x): number {
  return ease(clamp((t - a) / (b - a), 0, 1));
}

export type Pt = [number, number];

/** Point at `angle` (radians) and distance `r` from (cx, cy). */
export function polar(cx: number, cy: number, r: number, angle: number): Pt {
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
}

const f = (n: number) => Math.round(n * 100) / 100;

/**
 * Smooth path through points (Catmull-Rom → cubic Bézier). `closed` joins the end to the start
 * with the same smoothness, for blobs.
 */
export function smoothPath(points: Pt[], closed = false, tension = 1): string {
  const n = points.length;
  if (n < 2) return "";
  const at = (i: number): Pt => (closed ? points[mod(i, n)] : points[clamp(i, 0, n - 1)]);
  let d = `M ${f(points[0][0])} ${f(points[0][1])}`;
  const segments = closed ? n : n - 1;
  for (let i = 0; i < segments; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: Pt = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension];
    const c2: Pt = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension];
    d += ` C ${f(c1[0])} ${f(c1[1])}, ${f(c2[0])} ${f(c2[1])}, ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? `${d} Z` : d;
}

/** Small uppercase mono caption used in the showcases (like a spec label). */
export function Caption({ children, opacity = 0.7, size = 20 }: { children: string; opacity?: number; size?: number }) {
  const { ut, palette, font } = useClapy();
  return (
    <div
      style={{
        fontFamily: font.mono,
        fontWeight: 700,
        fontSize: size * ut,
        letterSpacing: "0.24em",
        textTransform: "uppercase",
        color: palette.ink,
        opacity,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
}
