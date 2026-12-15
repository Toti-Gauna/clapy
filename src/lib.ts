/**
 * Public API: import Clapy's system, demo helpers and every element into your own Remotion
 * project (copy the `src` folder and `public/fonts` + `public/sfx`).
 */
export * from "./system";
export * from "./demo";
export { ALL_ENTRIES, getEntry, CATEGORIES, defineEntry, type Entry, type AnyEntry, type Category } from "./registry";
