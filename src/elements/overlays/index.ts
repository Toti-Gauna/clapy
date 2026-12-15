import type { AnyEntry } from "../../registry/types";
import { calloutEntry } from "./Callout";
import { cardEntry } from "./Card";
import { chapterEntry } from "./Chapter";
import { checklistEntry } from "./Checklist";
import { cursorClickEntry } from "./CursorClick";
import { handleEntry } from "./Handle";
import { lowerThirdEntry } from "./LowerThird";
import { progressEntry } from "./Progress";
import { recFrameEntry } from "./RecFrame";
import { statPillEntry } from "./StatPill";
import { stickerEntry } from "./Sticker";
import { tagEntry } from "./Tag";
import { toastEntry } from "./Toast";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [
  tagEntry,
  lowerThirdEntry,
  toastEntry,
  cardEntry,
  calloutEntry,
  progressEntry,
  chapterEntry,
  checklistEntry,
  handleEntry,
  stickerEntry,
  recFrameEntry,
  statPillEntry,
  cursorClickEntry,
];
