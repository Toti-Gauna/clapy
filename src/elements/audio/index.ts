import type { AnyEntry } from "../../registry/types";
import { audiogramEntry } from "./Audiogram";
import { pulseRingEntry } from "./PulseRing";
import { waveformEntry } from "./Waveform";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [waveformEntry, pulseRingEntry, audiogramEntry];
