import type { AnyEntry } from "../../registry/types";
import { lanzamientoEntry } from "./Lanzamiento";
import { podcastEntry } from "./Podcast";
import { presentacionEntry } from "./Presentacion";
import { shortEntry } from "./Short";
import { showreelEntry } from "./Showreel";
import { tutorialEntry } from "./Tutorial";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [presentacionEntry, shortEntry, lanzamientoEntry, podcastEntry, tutorialEntry, showreelEntry];
