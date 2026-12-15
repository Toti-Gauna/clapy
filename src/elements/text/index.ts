import type { AnyEntry } from "../../registry/types";
import { bigNumberEntry } from "./BigNumber";
import { captionsEntry } from "./Captions";
import { lettersScatterEntry } from "./LettersScatter";
import { markerHighlightEntry } from "./MarkerHighlight";
import { marqueeEntry } from "./Marquee";
import { quoteEntry } from "./Quote";
import { splitFlapEntry } from "./SplitFlap";
import { stackedTitleEntry } from "./StackedTitle";
import { typewriterEntry } from "./Typewriter";
import { wordPopEntry } from "./WordPop";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [
  wordPopEntry,
  typewriterEntry,
  markerHighlightEntry,
  bigNumberEntry,
  quoteEntry,
  marqueeEntry,
  stackedTitleEntry,
  lettersScatterEntry,
  captionsEntry,
  splitFlapEntry,
];
