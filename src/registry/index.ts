import { entries as audio } from "../elements/audio";
import { entries as backgrounds } from "../elements/backgrounds";
import { entries as frames } from "../elements/frames";
import { entries as fx } from "../elements/fx";
import { entries as intros } from "../elements/intros";
import { entries as kinetic } from "../elements/kinetic";
import { entries as motion } from "../elements/motion";
import { entries as outros } from "../elements/outros";
import { entries as overlays } from "../elements/overlays";
import { entries as recipes } from "../elements/recipes";
import { entries as text } from "../elements/text";
import { entries as transitions } from "../elements/transitions";
import type { AnyEntry } from "./types";

export * from "./types";

/** Every element in the catalog, in docs order. */
export const ALL_ENTRIES: AnyEntry[] = [
  ...intros,
  ...transitions,
  ...text,
  ...kinetic,
  ...overlays,
  ...frames,
  ...fx,
  ...backgrounds,
  ...motion,
  ...audio,
  ...outros,
  ...recipes,
];

const BY_ID = new Map<string, AnyEntry>();
for (const entry of ALL_ENTRIES) {
  if (BY_ID.has(entry.id)) throw new Error(`Clapy: duplicate element id "${entry.id}"`);
  BY_ID.set(entry.id, entry);
}

export function getEntry(id: string): AnyEntry {
  const entry = BY_ID.get(id);
  if (!entry) throw new Error(`Clapy: no element with id "${id}"`);
  return entry;
}
