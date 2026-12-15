import type { AnyEntry } from "../../registry/types";
import { barcodeEntry } from "./Barcode";
import { blinds3DEntry } from "./Blinds3D";
import { cardStackEntry } from "./CardStack";
import { chevronsEntry } from "./Chevrons";
import { circleIrisEntry } from "./CircleIris";
import { clockWipeEntry } from "./ClockWipe";
import { cubeEntry } from "./Cube";
import { doorsEntry } from "./Doors";
import { dropBounceEntry } from "./DropBounce";
import { elasticSlideEntry } from "./ElasticSlide";
import { filmRollEntry } from "./FilmRoll";
import { flashInvertEntry } from "./FlashInvert";
import { flip3dEntry } from "./Flip3D";
import { glitchCutEntry } from "./GlitchCut";
import { gridFlipEntry } from "./GridFlip";
import { halftoneEntry } from "./Halftone";
import { hexagonsEntry } from "./Hexagons";
import { inkBlobEntry } from "./InkBlob";
import { lightLeakEntry } from "./LightLeak";
import { lightSweepEntry } from "./LightSweep";
import { mosaicEntry } from "./Mosaic";
import { pageTurnEntry } from "./PageTurn";
import { paperTearEntry } from "./PaperTear";
import { pinwheelEntry } from "./Pinwheel";
import { pixelPortalEntry } from "./PixelPortal";
import { pixelSortEntry } from "./PixelSort";
import { pushBarEntry } from "./PushBar";
import { rgbSplitEntry } from "./RgbSplit";
import { rippleEntry } from "./Ripple";
import { shapeWipeEntry } from "./ShapeWipe";
import { shutterEntry } from "./Shutter";
import { spinEntry } from "./Spin";
import { splitEntry } from "./Split";
import { stripesEntry } from "./Stripes";
import { tvOffEntry } from "./TvOff";
import { typeMaskEntry } from "./TypeMask";
import { whipPanEntry } from "./WhipPan";
import { wordWipeEntry } from "./WordWipe";
import { zigzagEntry } from "./Zigzag";
import { zoomThroughEntry } from "./ZoomThrough";

export * from "./factories";

/** Entries of this category, in the order they appear in the docs. */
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
  clockWipeEntry,
  chevronsEntry,
  blinds3DEntry,
  gridFlipEntry,
  cubeEntry,
  pageTurnEntry,
  pinwheelEntry,
  paperTearEntry,
  halftoneEntry,
  zigzagEntry,
  barcodeEntry,
  rippleEntry,
  hexagonsEntry,
  typeMaskEntry,
  wordWipeEntry,
  cardStackEntry,
  flip3dEntry,
  doorsEntry,
  spinEntry,
  elasticSlideEntry,
  dropBounceEntry,
  rgbSplitEntry,
  pixelSortEntry,
  tvOffEntry,
  lightLeakEntry,
  filmRollEntry,
];
