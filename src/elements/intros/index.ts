import type { AnyEntry } from "../../registry/types";
import { circleBurstEntry } from "./CircleBurst";
import { countdownEntry } from "./Countdown";
import { duoSlamEntry } from "./DuoSlam";
import { glitchEntry } from "./Glitch";
import { gridBuildEntry } from "./GridBuild";
import { kineticGateEntry } from "./KineticGate";
import { kineticTypeEntry } from "./KineticType";
import { logoOrbitEntry } from "./LogoOrbit";
import { splitRevealEntry } from "./SplitReveal";
import { stripesIntroEntry } from "./Stripes";
import { terminalEntry } from "./Terminal";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [
  kineticGateEntry,
  duoSlamEntry,
  splitRevealEntry,
  stripesIntroEntry,
  gridBuildEntry,
  countdownEntry,
  glitchEntry,
  terminalEntry,
  circleBurstEntry,
  logoOrbitEntry,
  kineticTypeEntry,
];
