import { accentAt, onColor, type Palette } from "../../system";
import { clamp, CLIP_NONE, r1, type Direction } from "./_shared";

/**
 * Shared helpers for the transitions of set A (graphic and geometric wipes): polygon paths and
 * clipping, lane coordinates for directional wipes, a tiny 3D toolkit (rotation + perspective
 * projection, drawn as flat SVG polygons) and palette layers that read on any background.
 */

export type Pt = [number, number];
export type V3 = [number, number, number];

// ---------------------------------------------------------------------------------------------
// Paths

/** A closed path through the points (valid in SVG `d` and inside CSS `path()`). */
export function polyPath(points: Pt[]): string {
  if (points.length < 3) return "";
  let d = `M${r1(points[0][0])} ${r1(points[0][1])}`;
  for (let i = 1; i < points.length; i++) d += `L${r1(points[i][0])} ${r1(points[i][1])}`;
  return `${d}Z`;
}

/** Several closed polygons as one path. */
export function polysPath(polys: Pt[][]): string {
  return polys.map(polyPath).join("");
}

/** CSS clip path from a path string; an empty path hides everything. */
export function pathClip(d: string): string {
  return d ? `path("${d}")` : CLIP_NONE;
}

/** SVG `points` attribute. */
export function svgPoints(points: Pt[]): string {
  return points.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ");
}

/** The frame (or any rectangle) as a polygon. */
export function rectPts(x: number, y: number, w: number, h: number): Pt[] {
  return [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
}

/** Keeps the part of a convex polygon where x·nx + y·ny ≥ d (Sutherland–Hodgman, one edge). */
export function clipHalfPlane(poly: Pt[], nx: number, ny: number, d: number): Pt[] {
  const out: Pt[] = [];
  const f = (q: Pt) => q[0] * nx + q[1] * ny - d;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const fa = f(a);
    const fb = f(b);
    if (fa >= 0) out.push(a);
    if ((fa >= 0) !== (fb >= 0)) {
      const t = fa / (fa - fb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

/** Point at distance `r` from (cx, cy) at a clock angle in degrees (0 = 12 o'clock, clockwise). */
export function clockPoint(cx: number, cy: number, r: number, deg: number): Pt {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}

/**
 * Scale a full-frame layer needs so that, turned by `deg` around the center, it still covers
 * every corner of the frame.
 */
export function coverScale(W: number, H: number, deg: number): number {
  const a = Math.abs((deg * Math.PI) / 180);
  return Math.cos(a) + (Math.max(W, H) / Math.min(W, H)) * Math.sin(a);
}

// ---------------------------------------------------------------------------------------------
// Lanes: coordinates for wipes that travel in one direction

/**
 * Lane coordinates for a wipe that travels toward `direction`: `s` runs along the travel, from 0
 * at the edge it enters through to S at the edge it leaves through; `c` runs across, from 0 to C.
 * `at(s, c)` gives the screen point.
 */
export function laneFrame(direction: Direction, W: number, H: number) {
  const horizontal = direction === "left" || direction === "right";
  const S = horizontal ? W : H;
  const C = horizontal ? H : W;
  const at = (s: number, c: number): Pt => {
    switch (direction) {
      case "right":
        return [s, c];
      case "left":
        return [W - s, c];
      case "down":
        return [c, s];
      case "up":
      default:
        return [c, H - s];
    }
  };
  return { S, C, horizontal, at };
}

// ---------------------------------------------------------------------------------------------
// Easing helpers

/** Speed of an easing curve at t (its slope), divided by the curve's top speed: 0 → 1. */
export function makeSpeed(ease: (t: number) => number): (t: number) => number {
  const h = 0.004;
  const slope = (t: number) => (ease(Math.min(1, t + h)) - ease(Math.max(0, t - h))) / (Math.min(1, t + h) - Math.max(0, t - h));
  let peak = 0;
  for (let i = 0; i <= 200; i++) peak = Math.max(peak, slope(i / 200));
  return (t: number) => clamp(slope(clamp(t)) / Math.max(1e-6, peak));
}

/** First t in [0, 1] where f(t) ≥ target (f must be non-decreasing); 1 if never. */
export function firstReach(f: (t: number) => number, target: number, steps = 400): number {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (f(t) >= target) return t;
  }
  return 1;
}

// ---------------------------------------------------------------------------------------------
// 3D: rotate in model space, project with a pinhole camera, draw as flat polygons

/** Rotates v by `angle` (radians) around the unit axis k (Rodrigues). */
export function rotAxis(v: V3, k: V3, angle: number): V3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const dot = v[0] * k[0] + v[1] * k[1] + v[2] * k[2];
  const cross: V3 = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return [
    v[0] * c + cross[0] * s + k[0] * dot * (1 - c),
    v[1] * c + cross[1] * s + k[1] * dot * (1 - c),
    v[2] * c + cross[2] * s + k[2] * dot * (1 - c),
  ];
}

/**
 * Perspective projection of a point (x, y on the screen plane, z growing away from the viewer) for a
 * camera that looks at (cx, cy) from a distance D in front of the screen.
 */
export function project(x: number, y: number, z: number, cx: number, cy: number, D: number): Pt {
  const s = D / Math.max(1e-3, D + z);
  return [cx + (x - cx) * s, cy + (y - cy) * s];
}

/** Normalizes a 3D vector. */
export function norm3(v: V3): V3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

/** Light for the 3D pieces: from the upper left, in front of the screen. */
export const LIGHT: V3 = norm3([-0.3, -0.55, -0.78]);

/**
 * Shading of a face with outward normal n (z toward the viewer is negative), relative to the same
 * face seen straight on: below 1 the face is darker, above 1 it catches the light.
 */
export function lightLevel(n: V3): number {
  const k = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
  return k / -LIGHT[2];
}

// ---------------------------------------------------------------------------------------------
// Palette

/**
 * Colors for `n` layered bands or slices. Duo palettes alternate ink and paper (so every second
 * layer reads on any background); multi palettes walk the accents starting at `from`.
 */
export function layerColors(p: Palette, n: number, from = 1): string[] {
  return Array.from({ length: n }, (_, k) => (p.kind === "duo" ? (k % 2 === 0 ? p.ink : p.paper) : accentAt(p, from + k)));
}

/** The palette color that contrasts most with `c` (ink or paper), for rims and edge lines. */
export function opposite(p: Palette, c: string): string {
  return c === p.ink ? p.paper : c === p.paper ? p.ink : onColor(p, c);
}
