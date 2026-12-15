import { TransitionSeries, type TransitionPresentation, type TransitionTiming } from "@remotion/transitions";
import { Fragment, type ReactNode } from "react";
import { AbsoluteFill, Html5Audio, interpolate, useVideoConfig } from "remotion";
import type { AnyEntry } from "../../registry/types";
import { ClapyProvider, useClapy, type SfxName } from "../../system";
import { resolveAudio } from "../audio/_shared";

/**
 * Building blocks of the recipes: a reel of scenes joined by full-screen transitions, a section
 * that flips the palette (paper ↔ ink, the "binary" look) and a music bed.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPresentation = TransitionPresentation<any>;

export type Cut = {
  /** Frames the scene lasts, counting the frames it shares with the transitions around it. */
  d: number;
  /** Transition into the next scene. */
  next?: { make: (sound: boolean) => AnyPresentation; timing: TransitionTiming };
};

const overlap = (cut: Cut, fps: number) => cut.next?.timing.getDurationInFrames({ fps }) ?? 0;

/** Start frame of every scene of the reel. */
export function cutStarts(cuts: Cut[], fps = 30): number[] {
  const starts: number[] = [];
  let at = 0;
  cuts.forEach((cut, i) => {
    starts.push(at);
    if (i < cuts.length - 1) at += cut.d - overlap(cut, fps);
  });
  return starts;
}

/** Total length of the reel: the scenes minus the frames the transitions overlap. */
export function reelLength(cuts: Cut[], fps = 30): number {
  const starts = cutStarts(cuts, fps);
  return starts[starts.length - 1] + cuts[cuts.length - 1].d;
}

/**
 * Five frames for the docs sequence strip: the middle of each scene. With fewer than five scenes the
 * longest ones get two samples; with more, five are picked evenly.
 */
export function reelTimeline(cuts: Cut[], fps = 30): number[] {
  const starts = cutStarts(cuts, fps);
  const n = cuts.length;
  if (n >= 5) {
    const mids = cuts.map((cut, i) => Math.round(starts[i] + cut.d / 2));
    return [0, 1, 2, 3, 4].map((k) => mids[Math.round((k * (n - 1)) / 4)]);
  }
  const counts = cuts.map(() => 1);
  const longest = cuts.map((_, i) => i).sort((a, b) => cuts[b].d - cuts[a].d);
  for (let k = 0; k < 5 - n; k++) counts[longest[k % n]]++;
  return cuts.flatMap((cut, i) =>
    Array.from({ length: counts[i] }, (_, j) => Math.round(starts[i] + (cut.d * (j + 1)) / (counts[i] + 1))),
  );
}

/** Plays `scenes` one after the other, with the transitions declared in `cuts`. */
export function Reel({ cuts, scenes, sound }: { cuts: Cut[]; scenes: ReactNode[]; sound: boolean }) {
  return (
    <TransitionSeries>
      {cuts.map((cut, i) => (
        <Fragment key={i}>
          <TransitionSeries.Sequence durationInFrames={cut.d} name={`escena ${i + 1}`}>
            {scenes[i]}
          </TransitionSeries.Sequence>
          {cut.next && i < cuts.length - 1 ? (
            <TransitionSeries.Transition presentation={cut.next.make(sound)} timing={cut.next.timing} />
          ) : null}
        </Fragment>
      ))}
    </TransitionSeries>
  );
}

/** A full-screen scene on the palette's paper color. */
export function Paper({ children }: { children?: ReactNode }) {
  const { palette } = useClapy();
  return <AbsoluteFill style={{ backgroundColor: palette.paper }}>{children}</AbsoluteFill>;
}

/**
 * Everything inside uses the palette flipped (ink becomes paper and the other way around), so a
 * reel can alternate light and dark scenes with the same two colors.
 */
export function Flip({ children, on = true }: { children: ReactNode; on?: boolean }) {
  const { preset, palette } = useClapy();
  if (!on) return <>{children}</>;
  return (
    <ClapyProvider preset={preset.id} palette={palette.id} invert={!palette.inverted}>
      {children}
    </ClapyProvider>
  );
}

/**
 * Background music: the synthesized demo beat on a loop, low under the effects, with a fade in
 * and out. Swap `src` for your own track (a file inside public/, e.g. "media/musica.mp3").
 */
export function MusicBed({ enabled, src, volume = 0.22 }: { enabled: boolean; src?: string; volume?: number }) {
  const { durationInFrames } = useVideoConfig();
  if (!enabled) return null;
  const end = Math.max(durationInFrames, 40);
  return (
    <Html5Audio
      src={resolveAudio(src)}
      loop
      volume={(f) =>
        interpolate(f, [0, 15, end - 40, end], [0, volume, volume, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      }
    />
  );
}

/** The sound effects of every element a recipe uses, without repeats (for the docs). */
export function soundsOf(...entries: AnyEntry[]): SfxName[] {
  return [...new Set(entries.flatMap((e) => e.sounds ?? []))];
}

/** Splits a title into 2 or 3 lines of similar length, for stacked titles ("Abrí el" / "proyecto"). */
export function stackLines(text: string): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= 2) return words;
  const n = words.length > 4 ? 3 : 2;
  const target = words.join(" ").length / n;
  const lines: string[] = [];
  let line: string[] = [];
  for (const word of words) {
    const next = [...line, word].join(" ");
    if (line.length > 0 && next.length > target * 1.15 && lines.length < n - 1) {
      lines.push(line.join(" "));
      line = [word];
    } else {
      line.push(word);
    }
  }
  if (line.length > 0) lines.push(line.join(" "));
  return lines;
}
