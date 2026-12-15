import type { AnyEntry } from "../../registry/types";
import { cineticaEntry } from "./Cinetica";
import { lanzamientoEntry } from "./Lanzamiento";
import { looksEntry } from "./Looks";
import { podcastEntry } from "./Podcast";
import { presentacionEntry } from "./Presentacion";
import { shortEntry } from "./Short";
import { showreelEntry } from "./Showreel";
import { transicionesEntry } from "./Transiciones";
import { tutorialEntry } from "./Tutorial";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [
  presentacionEntry,
  shortEntry,
  lanzamientoEntry,
  podcastEntry,
  tutorialEntry,
  showreelEntry,
  looksEntry,
  cineticaEntry,
  transicionesEntry,
];
