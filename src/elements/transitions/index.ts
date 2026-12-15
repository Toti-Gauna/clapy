import type { AnyEntry } from "../../registry/types";
import { circleIrisEntry } from "./CircleIris";
import { flashInvertEntry } from "./FlashInvert";
import { glitchCutEntry } from "./GlitchCut";
import { inkBlobEntry } from "./InkBlob";
import { lightSweepEntry } from "./LightSweep";
import { mosaicEntry } from "./Mosaic";
import { pixelPortalEntry } from "./PixelPortal";
import { pushBarEntry } from "./PushBar";
import { shapeWipeEntry } from "./ShapeWipe";
import { shutterEntry } from "./Shutter";
import { splitEntry } from "./Split";
import { stripesEntry } from "./Stripes";
import { whipPanEntry } from "./WhipPan";
import { zoomThroughEntry } from "./ZoomThrough";

// Every transition is a @remotion/transitions presentation factory plus its recommended timing:
//   <TransitionSeries.Transition presentation={pixelPortal({ seed: { x: 0.3, y: 0.6 } })} timing={pixelPortalTiming} />
export { pixelPortal, pixelPortalTiming, PIXEL_PORTAL_DEFAULTS, type PixelPortalOptions } from "./PixelPortal";
export { circleIris, circleIrisTiming, CIRCLE_IRIS_DEFAULTS, type CircleIrisOptions } from "./CircleIris";
export { stripes, stripesTiming, STRIPES_DEFAULTS, type StripesOptions } from "./Stripes";
export { shutter, shutterTiming, SHUTTER_DEFAULTS, type ShutterOptions } from "./Shutter";
export { split, splitTiming, SPLIT_DEFAULTS, type SplitOptions } from "./Split";
export { pushBar, pushBarTiming, PUSH_BAR_DEFAULTS, type PushBarOptions } from "./PushBar";
export { glitchCut, glitchCutTiming, GLITCH_CUT_DEFAULTS, type GlitchCutOptions } from "./GlitchCut";
export { flashInvert, flashInvertTiming, FLASH_INVERT_DEFAULTS, type FlashInvertOptions } from "./FlashInvert";
export { mosaic, mosaicTiming, MOSAIC_DEFAULTS, type MosaicOptions } from "./Mosaic";
export { inkBlob, inkBlobTiming, INK_BLOB_DEFAULTS, type InkBlobOptions } from "./InkBlob";
export { shapeWipe, shapeWipeTiming, SHAPE_WIPE_DEFAULTS, type ShapeWipeOptions, type ShapeWipeShape } from "./ShapeWipe";
export { whipPan, whipPanTiming, WHIP_PAN_DEFAULTS, type WhipPanOptions } from "./WhipPan";
export { lightSweep, lightSweepTiming, LIGHT_SWEEP_DEFAULTS, type LightSweepOptions } from "./LightSweep";
export { zoomThrough, zoomThroughTiming, ZOOM_THROUGH_DEFAULTS, type ZoomThroughOptions } from "./ZoomThrough";

export const entries: AnyEntry[] = [
  pixelPortalEntry,
  circleIrisEntry,
  stripesEntry,
  shutterEntry,
  splitEntry,
  pushBarEntry,
  glitchCutEntry,
  flashInvertEntry,
  mosaicEntry,
  inkBlobEntry,
  shapeWipeEntry,
  whipPanEntry,
  lightSweepEntry,
  zoomThroughEntry,
];
