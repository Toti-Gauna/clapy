import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * The four type families (all SIL Open Font License, files in public/fonts):
 * - display: Unbounded — wide, round, for names, logos and big titles.
 * - condensed: Anton — tall and narrow, for slams and poster titles.
 * - ui: Inter — interface text, labels, toasts, lower thirds.
 * - mono: JetBrains Mono — code, terminals, tags, small captions.
 */
export const FONT = {
  display: "Unbounded",
  condensed: "Anton",
  ui: "Inter",
  mono: "JetBrains Mono",
} as const;

const FILES: Array<[family: string, slug: string, weight: number]> = [
  ["Unbounded", "unbounded", 500],
  ["Unbounded", "unbounded", 700],
  ["Unbounded", "unbounded", 800],
  ["Anton", "anton", 400],
  ["Inter", "inter", 400],
  ["Inter", "inter", 600],
  ["Inter", "inter", 800],
  ["JetBrains Mono", "jetbrains-mono", 400],
  ["JetBrains Mono", "jetbrains-mono", 700],
];

let started = false;

/** Loads all fonts once. Rendering waits for them (loadFont uses delayRender). */
export function loadClapyFonts(): void {
  if (started) return;
  started = true;
  for (const [family, slug, weight] of FILES) {
    loadFont({
      family,
      url: staticFile(`fonts/${slug}-latin-${weight}-normal.woff2`),
      weight: String(weight),
      format: "woff2",
    }).catch((err) => {
      console.error(`Clapy: could not load ${family} ${weight}`, err);
    });
  }
}
