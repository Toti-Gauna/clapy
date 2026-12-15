import type { AnyEntry } from "../../registry/types";
import { auraEntry } from "./Aura";
import { dotsEntry } from "./Dots";
import { gradientMeshEntry } from "./GradientMesh";
import { gridFloorEntry } from "./GridFloor";
import { halftoneEntry } from "./Halftone";
import { noiseEntry } from "./Noise";
import { particlesEntry } from "./Particles";
import { ringsEntry } from "./Rings";
import { stripesEntry } from "./Stripes";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [
  auraEntry,
  gradientMeshEntry,
  gridFloorEntry,
  dotsEntry,
  halftoneEntry,
  stripesEntry,
  ringsEntry,
  particlesEntry,
  noiseEntry,
];
