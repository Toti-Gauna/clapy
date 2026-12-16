import { Html5Audio, Sequence, staticFile, useVideoConfig } from "remotion";

/**
 * Sound effects synthesized by `npm run sfx` (tools/sfx.mjs) into public/sfx.
 * They are generated from scratch, so they are free to use in any video.
 */
export const SFX_NAMES = [
  "whoosh",
  "whoosh-reverse",
  "swoosh",
  "swish-up",
  "hit",
  "impact",
  "bass-drop",
  "tick",
  "click",
  "pop",
  "ding",
  "sparkle",
  "glitch",
  "riser",
  "shutter",
  "type",
] as const;

export type SfxName = (typeof SFX_NAMES)[number];

/**
 * Length of each file in seconds (as written by tools/sfx.mjs). Each <Sfx> unmounts when its sound
 * ends: an audio tag left mounted until the end of the video piles up with the next ones, and the
 * Player stops with an error once more tags are mounted at once than it allows.
 */
export const SFX_SECONDS: Record<SfxName, number> = {
  whoosh: 1,
  "whoosh-reverse": 1,
  swoosh: 0.45,
  "swish-up": 0.6,
  hit: 0.9,
  impact: 1.4,
  "bass-drop": 1.8,
  tick: 0.07,
  click: 0.04,
  pop: 0.2,
  ding: 1.5,
  sparkle: 1,
  glitch: 0.6,
  riser: 2.2,
  shutter: 0.3,
  type: 1.2,
};

export function sfxUrl(name: SfxName): string {
  return staticFile(`sfx/${name}.wav`);
}

/** Plays a sound effect at frame `at` (relative to the parent Sequence). */
export function Sfx({
  name,
  at = 0,
  volume = 0.8,
  enabled = true,
}: {
  name: SfxName;
  at?: number;
  volume?: number;
  enabled?: boolean;
}) {
  const { fps } = useVideoConfig();
  if (!enabled) return null;
  return (
    <Sequence from={Math.round(at)} durationInFrames={Math.ceil(SFX_SECONDS[name] * fps) + 2} layout="none" name={`sfx:${name}`}>
      <Html5Audio src={sfxUrl(name)} volume={volume} />
    </Sequence>
  );
}

/** An 8-second synthesized beat (120 BPM) to demo audio-reactive elements. */
export function demoBeatUrl(): string {
  return staticFile("audio/demo-beat.wav");
}
