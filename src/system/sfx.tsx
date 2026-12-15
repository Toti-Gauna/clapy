import { Html5Audio, Sequence, staticFile } from "remotion";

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
  if (!enabled) return null;
  return (
    <Sequence from={Math.round(at)} layout="none" name={`sfx:${name}`}>
      <Html5Audio src={sfxUrl(name)} volume={volume} />
    </Sequence>
  );
}

/** An 8-second synthesized beat (120 BPM) to demo audio-reactive elements. */
export function demoBeatUrl(): string {
  return staticFile("audio/demo-beat.wav");
}
