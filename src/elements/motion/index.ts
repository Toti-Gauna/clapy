import type { AnyEntry } from "../../registry/types";
import { arrowsEntry } from "./Arrows";
import { burstEntry } from "./Burst";
import { confettiEntry } from "./Confetti";
import { counterRingEntry } from "./CounterRing";
import { iconPopEntry } from "./IconPop";
import { lineDrawEntry } from "./LineDraw";
import { loadersEntry } from "./Loaders";
import { morphBlobEntry } from "./MorphBlob";
import { orbitEntry } from "./Orbit";
import { shapeGridEntry } from "./ShapeGrid";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [
  burstEntry,
  confettiEntry,
  iconPopEntry,
  lineDrawEntry,
  arrowsEntry,
  counterRingEntry,
  morphBlobEntry,
  shapeGridEntry,
  orbitEntry,
  loadersEntry,
];
