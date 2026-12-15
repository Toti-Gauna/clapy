import type { AnyEntry } from "../../registry/types";
import { binaryEntry } from "./Binary";
import { cameraShakeEntry } from "./CameraShake";
import { cineBarsEntry } from "./CineBars";
import { colorGradeEntry } from "./ColorGrade";
import { crtEntry } from "./Crt";
import { duotoneEntry } from "./Duotone";
import { dustEntry } from "./Dust";
import { filmGrainEntry } from "./FilmGrain";
import { flareEntry } from "./Flare";
import { glowEntry } from "./Glow";
import { lightLeakEntry } from "./LightLeak";
import { rgbSplitEntry } from "./RgbSplit";
import { strobeEntry } from "./Strobe";
import { vhsEntry } from "./Vhs";
import { zoomPunchEntry } from "./ZoomPunch";

/** Entries of this category, in the order they appear in the docs. */
export const entries: AnyEntry[] = [filmGrainEntry, lightLeakEntry, dustEntry, duotoneEntry, binaryEntry, colorGradeEntry, rgbSplitEntry, glowEntry, vhsEntry, crtEntry, cameraShakeEntry, zoomPunchEntry, cineBarsEntry, flareEntry, strobeEntry];
