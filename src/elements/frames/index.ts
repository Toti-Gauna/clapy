import type { AnyEntry } from "../../registry/types";
import { browserWindowEntry } from "./BrowserWindow";
import { deviceLaptopEntry } from "./DeviceLaptop";
import { devicePhoneEntry } from "./DevicePhone";
import { deviceTvEntry } from "./DeviceTv";
import { gridCollageEntry } from "./GridCollage";
import { pipEntry } from "./Pip";
import { polaroidStackEntry } from "./PolaroidStack";
import { screenLetterboxEntry } from "./ScreenLetterbox";
import { splitScreenEntry } from "./SplitScreen";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [
  screenLetterboxEntry,
  browserWindowEntry,
  devicePhoneEntry,
  deviceLaptopEntry,
  deviceTvEntry,
  splitScreenEntry,
  pipEntry,
  gridCollageEntry,
  polaroidStackEntry,
];
