import { Easing, interpolate, spring, type SpringConfig } from "remotion";

/** Easing curves with a premium feel. `out` is the default for things that arrive. */
export const EASE = {
  /** Fast start, long soft landing (expo-out like). */
  out: Easing.bezier(0.16, 1, 0.3, 1),
  /** Slow start and end, for moves across the frame. */
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  /** Things that leave. */
  in: Easing.bezier(0.7, 0, 0.84, 0),
  /** Overshoots a little and settles. */
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
  /** Very sharp in-out, for wipes and cuts. */
  snap: Easing.bezier(0.85, 0, 0.15, 1),
  linear: Easing.linear,
} as const;

/** 0 → 1 between `start` and `start + duration` frames (clamped). */
export function progress(frame: number, start: number, duration: number, easing: (t: number) => number = EASE.out): number {
  return interpolate(frame, [start, start + Math.max(1, duration)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
}

/**
 * In-and-out envelope: rises during `fadeIn` frames from `start`, stays at 1, falls during
 * `fadeOut` frames before `end`.
 */
export function envelope(frame: number, start: number, end: number, fadeIn: number, fadeOut: number, easing = EASE.out): number {
  const a = progress(frame, start, fadeIn, easing);
  const b = 1 - progress(frame, end - fadeOut, fadeOut, EASE.in);
  return Math.max(0, Math.min(a, b));
}

/** Seconds → frames. */
export function sec(seconds: number, fps = 30): number {
  return Math.round(seconds * fps);
}

/** A springy 0 → 1 (may overshoot slightly), starting at `delay` frames. */
export function pop(frame: number, fps: number, delay = 0, config: Partial<SpringConfig> = {}): number {
  return spring({ frame: frame - delay, fps, config: { damping: 13, stiffness: 170, mass: 0.7, ...config } });
}

/** Linear blend between a and b. */
export function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Start frame of item `i` in a staggered sequence. */
export function stagger(i: number, each: number, start = 0): number {
  return start + i * each;
}
