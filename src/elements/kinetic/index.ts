import type { AnyEntry } from "../../registry/types";
import { beatLyricsEntry } from "./BeatLyrics";
import { echoEntry } from "./Echo";
import { fillEntry } from "./Fill";
import { flipWordsEntry } from "./FlipWords";
import { justifiedEntry } from "./Justified";
import { orbitEntry } from "./Orbit";
import { posterGridEntry } from "./PosterGrid";
import { rotatorEntry } from "./Rotator";
import { scrambleEntry } from "./Scramble";
import { slicesEntry } from "./Slices";
import { stretchEntry } from "./Stretch";
import { tunnelEntry } from "./Tunnel";
import { videoTypeEntry } from "./VideoType";
import { waveEntry } from "./Wave";
import { wordSlamEntry } from "./WordSlam";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [
  wordSlamEntry,
  justifiedEntry,
  scrambleEntry,
  waveEntry,
  rotatorEntry,
  orbitEntry,
  stretchEntry,
  echoEntry,
  posterGridEntry,
  tunnelEntry,
  slicesEntry,
  beatLyricsEntry,
  flipWordsEntry,
  fillEntry,
  videoTypeEntry,
];
