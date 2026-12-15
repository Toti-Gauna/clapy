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
// Every transition, each with its timing, defaults and options type.
export * from "./elements/transitions/factories";
export { Reel, Paper, Flip, MusicBed, reelLength, cutStarts, stackLines, type Cut } from "./elements/recipes/_kit";
export { TR } from "./elements/recipes/_transitions";
