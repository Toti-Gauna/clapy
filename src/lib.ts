/**
 * Public API for using Clapy in your own Remotion project (copy the `src` folder and
 * `public/fonts`, `public/sfx` and `public/audio`): the system (presets, palettes, fonts, timing,
 * sounds), the demo stand-ins, the registry, the transitions and the recipe kit.
 *
 * Import each element from its own file, e.g. `import { KineticGate } from "./elements/intros/KineticGate"`.
 */
export * from "./system";
export * from "./demo";
export { ALL_ENTRIES, getEntry, CATEGORIES, defineEntry, type Entry, type AnyEntry, type Category } from "./registry";
export {
  pixelPortal,
  pixelPortalTiming,
  circleIris,
  circleIrisTiming,
  stripes,
  stripesTiming,
  shutter,
  shutterTiming,
  split,
  splitTiming,
  pushBar,
  pushBarTiming,
  glitchCut,
  glitchCutTiming,
  flashInvert,
  flashInvertTiming,
  mosaic,
  mosaicTiming,
  inkBlob,
  inkBlobTiming,
  shapeWipe,
  shapeWipeTiming,
  whipPan,
  whipPanTiming,
  lightSweep,
  lightSweepTiming,
  zoomThrough,
  zoomThroughTiming,
} from "./elements/transitions";
export { Reel, Paper, Flip, MusicBed, reelLength, cutStarts, stackLines, type Cut } from "./elements/recipes/_kit";
export { TR } from "./elements/recipes/_transitions";
