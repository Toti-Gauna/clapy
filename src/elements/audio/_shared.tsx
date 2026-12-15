import type { ReactElement } from "react";
import { useAudioData, visualizeAudio, type MediaUtilsAudioData } from "@remotion/media-utils";
import { staticFile } from "remotion";
import { demoBeatUrl } from "../../system";

/**
 * Shared audio analysis for the audio-reactive elements. Everything is a pure function of the
 * frame (no state between frames), so every frame renders the same in any order or tab.
 */

/** Audio prop → URL. Empty: the demo beat. A path relative to public/: staticFile. URLs as they are. */
export function resolveAudio(src: string | undefined): string {
  if (!src) return demoBeatUrl();
  if (/^(https?:|data:|blob:|\/)/.test(src)) return src;
  return staticFile(src);
}

/** Loads the audio for analysis (null while loading: draw an idle state). */
export function useAudio(src: string | undefined): MediaUtilsAudioData | null {
  return useAudioData(resolveAudio(src));
}

/** FFT bins for the spectrum (a 2048-sample window: good bass resolution at 30 fps). */
const SPECTRUM_BINS = 1024;
/** Smaller FFT for the bass level (faster, used many times per frame for onsets and peaks). */
const BASS_BINS = 512;

const cache = new Map<string, number[]>();
function memo(key: string, make: () => number[]): number[] {
  const hit = cache.get(key);
  if (hit) return hit;
  if (cache.size > 4000) cache.clear();
  const value = make();
  cache.set(key, value);
  return value;
}

function magnitudes(data: MediaUtilsAudioData, frame: number, fps: number, bins: number, smoothing: boolean): number[] {
  if (frame < 0 || frame / fps > data.durationInSeconds) return new Array(bins).fill(0);
  return memo(`${data.resultId}|${frame}|${fps}|${bins}|${smoothing ? 1 : 0}`, () =>
    visualizeAudio({ audioData: data, frame, fps, numberOfSamples: bins, optimizeFor: "speed", smoothing }),
  );
}

export type SpectrumOptions = {
  /** Lowest and highest frequency shown, in Hz. */
  low?: number;
  high?: number;
  /** dB mapped to 0 and to 1. */
  floorDb?: number;
  ceilDb?: number;
  /** Extra dB per octave above 100 Hz, so highs are visible next to the bass. */
  tilt?: number;
  /** Curve applied after mapping (more than 1: calmer quiet parts, punchier hits). */
  gamma?: number;
};

/**
 * `count` values from 0 to 1, low to high frequencies on a log scale, in dB. Tuned so speech and
 * music fill the bars without pinning them. Zeros while the audio loads.
 */
export function spectrumAt(data: MediaUtilsAudioData | null, frame: number, fps: number, count: number, opts: SpectrumOptions = {}): number[] {
  const n = Math.max(1, Math.round(count));
  if (!data) return new Array(n).fill(0);
  const { low = 40, high = 9000, floorDb = -56, ceilDb = -8, tilt = 4.5, gamma = 1.5 } = opts;
  const mags = magnitudes(data, frame, fps, SPECTRUM_BINS, true);
  const binHz = data.sampleRate / (SPECTRUM_BINS * 2);
  const out: number[] = [];
  for (let b = 0; b < n; b++) {
    const f0 = low * Math.pow(high / low, b / n);
    const f1 = low * Math.pow(high / low, (b + 1) / n);
    const i0 = f0 / binHz;
    const i1 = f1 / binHz;
    let m: number;
    if (Math.floor(i1) - Math.floor(i0) < 1) {
      // Narrower than a bin: interpolate at the band center.
      const c = (i0 + i1) / 2;
      const k = Math.floor(c);
      const t = c - k;
      m = (mags[k] ?? 0) * (1 - t) + (mags[k + 1] ?? 0) * t;
    } else {
      m = 0;
      for (let k = Math.floor(i0); k < Math.ceil(i1) && k < mags.length; k++) m = Math.max(m, mags[k]);
    }
    const db = 20 * Math.log10(m + 1e-9) + tilt * Math.log2(Math.max(1, (f0 + f1) / 2 / 100));
    const v = Math.max(0, Math.min(1, (db - floorDb) / (ceilDb - floorDb)));
    out.push(Math.pow(v, gamma));
  }
  return out;
}

/** Bass level from 0 to 1 (30–160 Hz, in dB). 0 while the audio loads. */
export function bassAt(data: MediaUtilsAudioData | null, frame: number, fps: number): number {
  if (!data) return 0;
  const mags = magnitudes(data, frame, fps, BASS_BINS, false);
  const binHz = data.sampleRate / (BASS_BINS * 2);
  let m = 0;
  for (let k = Math.floor(30 / binHz); k < Math.ceil(160 / binHz); k++) m = Math.max(m, mags[k] ?? 0);
  const db = 20 * Math.log10(m + 1e-9);
  return Math.max(0, Math.min(1, (db + 40) / 30));
}

/**
 * Beats (onsets) of the bass between `from` and `to` frames: frames where the bass jumps up, and
 * the jump is the biggest within ±3 frames. `strength` is the bass level a moment after.
 */
export function onsetsBetween(data: MediaUtilsAudioData | null, from: number, to: number, fps: number): { frame: number; strength: number }[] {
  if (!data) return [];
  const out: { frame: number; strength: number }[] = [];
  const rise = (f: number) => bassAt(data, f, fps) - bassAt(data, f - 1, fps);
  // bassAt() is 0 before frame 0, so a hit right at the start counts too.
  for (let f = Math.max(0, Math.floor(from)); f <= to; f++) {
    const r = rise(f);
    if (r < 0.16) continue;
    let isPeak = true;
    for (let g = f - 3; g <= f + 3 && isPeak; g++) {
      if (g !== f && g >= 0 && rise(g) > r) isPeak = false;
    }
    if (isPeak) out.push({ frame: f, strength: Math.max(bassAt(data, f, fps), bassAt(data, f + 1, fps), bassAt(data, f + 2, fps)) });
  }
  return out;
}

/** Peak-hold values: the highest recent value of each bar, falling `fall` per frame. */
export function peaksAt(data: MediaUtilsAudioData | null, frame: number, fps: number, count: number, hold = 14, fall = 0.035, opts?: SpectrumOptions): number[] {
  const peaks = new Array(Math.max(1, Math.round(count))).fill(0);
  if (!data) return peaks;
  for (let g = Math.max(0, frame - hold); g <= frame; g++) {
    const v = spectrumAt(data, g, fps, count, opts);
    const drop = (frame - g) * fall;
    for (let i = 0; i < peaks.length; i++) peaks[i] = Math.max(peaks[i], v[i] - drop);
  }
  return peaks;
}

/** Seconds → "m:ss". */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export type BarStyle = "rounded" | "square" | "segments";

/**
 * Draws spectrum bars as SVG. `values` and `peaks` go from 0 to 1; `grow` (0→1 per bar) scales
 * them for enter/exit; `color(i)` paints bar `i`. Mirrored bars grow up and down from the middle.
 */
export function SpectrumBars({
  values,
  peaks,
  width,
  height,
  mirrored,
  barStyle,
  color,
  peakColor,
  grow = () => 1,
  fill = 0.62,
  minBar = 0,
}: {
  values: number[];
  peaks?: number[];
  width: number;
  height: number;
  mirrored: boolean;
  barStyle: BarStyle;
  color: (i: number) => string;
  peakColor?: string;
  grow?: (i: number) => number;
  /** Share of each slot covered by its bar. */
  fill?: number;
  /** Minimum bar length in px (so silence still shows a row of dots). */
  minBar?: number;
}) {
  const n = values.length;
  const slot = width / n;
  const bw = slot * fill;
  const mid = height / 2;
  const full = mirrored ? height / 2 : height;
  const parts: ReactElement[] = [];
  for (let i = 0; i < n; i++) {
    const g = Math.max(0, grow(i));
    if (g <= 0) continue;
    const x = i * slot + (slot - bw) / 2;
    const len = Math.max(minBar, values[i] * full) * g;
    const c = color(i);
    if (barStyle === "segments") {
      const seg = Math.max(bw * 0.42, 2);
      const step = seg * 1.65;
      const count = Math.max(1, Math.floor(len / step));
      for (let k = 0; k < count; k++) {
        const off = k * step;
        if (mirrored) {
          parts.push(<rect key={`${i}-u${k}`} x={x} y={mid - off - seg - step * 0.18} width={bw} height={seg} rx={seg * 0.2} fill={c} />);
          parts.push(<rect key={`${i}-d${k}`} x={x} y={mid + off + step * 0.18} width={bw} height={seg} rx={seg * 0.2} fill={c} />);
        } else {
          parts.push(<rect key={`${i}-${k}`} x={x} y={height - off - seg} width={bw} height={seg} rx={seg * 0.2} fill={c} />);
        }
      }
    } else {
      const rx = barStyle === "rounded" ? bw / 2 : Math.min(bw * 0.08, 3);
      const h = Math.max(len, barStyle === "rounded" ? bw : 1);
      if (mirrored) parts.push(<rect key={i} x={x} y={mid - h} width={bw} height={h * 2} rx={rx} fill={c} />);
      else parts.push(<rect key={i} x={x} y={height - h} width={bw} height={h} rx={rx} fill={c} />);
    }
    if (peaks && peakColor && g >= 1) {
      const p = Math.max(values[i], peaks[i]) * full;
      const capH = Math.max(2, bw * 0.24);
      const gap = Math.max(2, bw * 0.3);
      if (p > len + gap) {
        if (mirrored) {
          parts.push(<rect key={`${i}-pu`} x={x} y={mid - p - capH} width={bw} height={capH} rx={capH / 2} fill={peakColor} />);
          parts.push(<rect key={`${i}-pd`} x={x} y={mid + p} width={bw} height={capH} rx={capH / 2} fill={peakColor} />);
        } else {
          parts.push(<rect key={`${i}-p`} x={x} y={height - p - capH} width={bw} height={capH} rx={capH / 2} fill={peakColor} />);
        }
      }
    }
  }
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible", display: "block" }}>
      {parts}
    </svg>
  );
}
