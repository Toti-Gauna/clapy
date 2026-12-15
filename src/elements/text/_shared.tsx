import { measureText } from "@remotion/layout-utils";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useDelayRender } from "remotion";
import { FONT } from "../../system";

/**
 * Shared helpers for the text elements (and the overlays that need to measure text):
 * - `useFontsReady()`: waits (with delayRender) until Clapy's fonts are loaded, so text is
 *   measured with the real font and never with the fallback.
 * - `textWidth100()`: width of a text set at 100px.
 * - `useWordLayout()`: breaks words into lines and finds the biggest size that fits a box.
 * - `tokenize()`, `matchHighlights()`: words, forced line breaks and highlighted phrases.
 */

export type FontName = "display" | "condensed" | "ui" | "mono";

export type TextFont = {
  family: string;
  weight: number;
  /** Letter spacing in em. */
  tracking?: number;
  uppercase?: boolean;
};

const WEIGHT: Record<FontName, number> = { display: 800, condensed: 400, ui: 800, mono: 700 };
const TRACKING: Record<FontName, number> = { display: -0.01, condensed: 0.01, ui: -0.02, mono: 0 };

/** A font name of Clapy turned into a full spec (family, heaviest loaded weight, tracking). */
export function fontSpec(name: FontName, uppercase = false, overrides: Partial<TextFont> = {}): TextFont {
  return { family: FONT[name], weight: WEIGHT[name], tracking: TRACKING[name], uppercase, ...overrides };
}

/** Vertical metrics of each family, in em (cap height, ascender, descender). */
const METRICS: Record<string, { cap: number; asc: number; desc: number }> = {
  [FONT.display]: { cap: 0.75, asc: 0.995, desc: 0.245 },
  [FONT.condensed]: { cap: 0.859, asc: 1.176, desc: 0.329 },
  [FONT.ui]: { cap: 0.728, asc: 0.969, desc: 0.241 },
  [FONT.mono]: { cap: 0.73, asc: 1.02, desc: 0.3 },
};

/**
 * Where the glyphs sit inside a line box of `lineHeight` em: top of the capitals, baseline and
 * bottom of the descenders, all in em from the top of the line box.
 */
export function lineMetrics(family: string, lineHeight: number) {
  const m = METRICS[family] ?? METRICS[FONT.ui];
  const baseline = (lineHeight - m.asc - m.desc) / 2 + m.asc;
  return { capTop: baseline - m.cap, baseline, descBottom: baseline + m.desc, cap: m.cap, desc: m.desc };
}

/** Capitals with a mark above them (Á, Ñ, Ü…): the mark rises about a quarter em over the capitals. */
const MARKED_CAPS = /[ÁÉÍÓÚÑÜÀÈÌÒÙÂÊÎÔÛÄËÏÖ]/;

/**
 * How far above the capitals, in em, a block behind `text` has to start: `base`, or more when a
 * capital has an accent, so the accent stays on the block instead of vanishing against the background.
 */
export function blockRoom(text: string, uppercase: boolean | undefined, base: number): number {
  return MARKED_CAPS.test(uppercase ? text.toUpperCase() : text) ? Math.max(base, 0.33) : base;
}

/** CSS for a text in a font spec at a size in px. */
export function fontStyle(f: TextFont, size: number): CSSProperties {
  return {
    fontFamily: f.family,
    fontWeight: f.weight,
    fontSize: size,
    letterSpacing: f.tracking ? `${f.tracking}em` : undefined,
    textTransform: f.uppercase ? "uppercase" : undefined,
    whiteSpace: "pre",
  };
}

const FACES: Array<[string, string]> = [
  [FONT.display, "500"],
  [FONT.display, "700"],
  [FONT.display, "800"],
  [FONT.condensed, "400"],
  [FONT.ui, "400"],
  [FONT.ui, "600"],
  [FONT.ui, "800"],
  [FONT.mono, "400"],
  [FONT.mono, "700"],
];

function clapyFontsLoaded(): boolean {
  if (typeof document === "undefined" || !document.fonts) return true;
  const loaded = new Set<string>();
  document.fonts.forEach((face) => {
    if (face.status === "loaded") loaded.add(`${face.family.replace(/["']/g, "")}|${face.weight}`);
  });
  return FACES.every(([family, weight]) => loaded.has(`${family}|${weight}`));
}

/**
 * True once the Clapy fonts are loaded. Until then the render waits (delayRender), so a layout
 * measured with these fonts is always the final one. Gives up after 5 s (fonts missing).
 */
export function useFontsReady(): boolean {
  const { delayRender, continueRender } = useDelayRender();
  const [ready, setReady] = useState(clapyFontsLoaded);
  const [handle] = useState(() => (ready ? null : delayRender("Clapy: esperando las fuentes para medir el texto")));
  useEffect(() => {
    if (ready) return;
    const started = Date.now();
    let timer = 0;
    const check = () => {
      if (clapyFontsLoaded() || Date.now() - started > 5000) setReady(true);
      else timer = window.setTimeout(check, 20);
    };
    check();
    return () => window.clearTimeout(timer);
  }, [ready]);
  useEffect(() => {
    if (ready && handle !== null) continueRender(handle);
  }, [ready, handle, continueRender]);
  useEffect(
    () => () => {
      if (handle !== null) continueRender(handle);
    },
    [handle, continueRender],
  );
  return ready;
}

/** Rough average advance per character, used only before the fonts are ready. */
const ESTIMATE: Record<string, number> = { [FONT.display]: 0.82, [FONT.condensed]: 0.46, [FONT.ui]: 0.6, [FONT.mono]: 0.6 };

/** Width in px of `text` set at 100px. Exact once `ready`, a rough estimate before. */
export function textWidth100(text: string, f: TextFont, ready: boolean): number {
  if (!text) return 0;
  if (!ready || typeof document === "undefined") {
    return [...text].length * ((ESTIMATE[f.family] ?? 0.6) + (f.tracking ?? 0)) * 100;
  }
  return measureText({
    text,
    fontFamily: f.family,
    fontWeight: f.weight,
    fontSize: 100,
    letterSpacing: f.tracking ? `${f.tracking}em` : undefined,
    textTransform: f.uppercase ? "uppercase" : undefined,
  }).width;
}

/** Biggest font size (≤ `max`) at which `text` fits in `width` px on one line. */
export function fitSize(text: string, f: TextFont, width: number, max: number, ready: boolean): number {
  const w = textWidth100(text, f, ready);
  if (w <= 0) return max;
  return Math.min(max, (width / w) * 100);
}

export type Line = { items: number[]; width: number };

/** Greedy line breaking: `widths` and `space` in px, `forced` = items that start a new line. */
export function breakLines(widths: number[], space: number, maxWidth: number, forced?: Set<number>): Line[] {
  const lines: Line[] = [];
  let items: number[] = [];
  let width = 0;
  widths.forEach((w, i) => {
    const next = items.length === 0 ? w : width + space + w;
    if (items.length > 0 && (next > maxWidth || forced?.has(i))) {
      lines.push({ items, width });
      items = [i];
      width = w;
    } else {
      items.push(i);
      width = next;
    }
  });
  if (items.length > 0) lines.push({ items, width });
  return lines;
}

export type FitOptions = {
  maxWidth: number;
  maxHeight: number;
  /** Height of one line, in em. */
  lineHeight: number;
  maxSize: number;
  minSize?: number;
  maxLines?: number;
  /** Even out line lengths (like `text-wrap: balance`). */
  balance?: boolean;
  forced?: Set<number>;
  /**
   * Keep the author's lines (only forced breaks) if that still allows a size of at least this
   * many px; below it, long lines wrap.
   */
  noWrapMin?: number;
};

/** Biggest size at which the items (widths at 100px) fit the box, and the lines at that size. */
export function fitLines(widths100: number[], space100: number, o: FitOptions): { size: number; lines: Line[] } {
  const minSize = o.minSize ?? 1;
  const at = (size: number) => {
    const k = size / 100;
    const lines = breakLines(
      widths100.map((w) => w * k),
      space100 * k,
      o.maxWidth,
      o.forced,
    );
    const ok =
      lines.every((l) => l.width <= o.maxWidth + 0.5) &&
      lines.length * o.lineHeight * size <= o.maxHeight + 0.5 &&
      (!o.maxLines || lines.length <= o.maxLines);
    return { ok, lines };
  };
  if (o.noWrapMin !== undefined) {
    const paragraphs = (o.forced?.size ?? 0) + 1;
    const keeps = (size: number) => {
      const r = at(size);
      return r.ok && r.lines.length <= paragraphs ? r : null;
    };
    const top = keeps(o.maxSize);
    if (top) return { size: o.maxSize, lines: top.lines };
    let lo = minSize;
    let hi = o.maxSize;
    let found: { size: number; lines: Line[] } | null = null;
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2;
      const r = keeps(mid);
      if (r) {
        lo = mid;
        found = { size: mid, lines: r.lines };
      } else {
        hi = mid;
      }
    }
    if (found && found.size >= o.noWrapMin) return found;
  }
  let size = o.maxSize;
  let res = at(size);
  if (!res.ok) {
    let lo = minSize;
    let hi = o.maxSize;
    size = minSize;
    res = at(minSize);
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2;
      const r = at(mid);
      if (r.ok) {
        lo = mid;
        size = mid;
        res = r;
      } else {
        hi = mid;
      }
    }
  }
  if (o.balance && res.lines.length > 1) {
    const k = size / 100;
    const widths = widths100.map((w) => w * k);
    const target = res.lines.length;
    let lo = Math.max(...widths);
    let hi = o.maxWidth;
    let best = res.lines;
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2;
      const lines = breakLines(widths, space100 * k, mid, o.forced);
      if (lines.length <= target) {
        best = lines;
        hi = mid;
      } else {
        lo = mid;
      }
    }
    res = { ok: true, lines: best };
  }
  return { size, lines: res.lines };
}

/** Splits a text into words; `breaks[i]` is true when word i starts a new line ("\n"). */
export function tokenize(text: string): { words: string[]; breaks: boolean[] } {
  const words: string[] = [];
  const breaks: boolean[] = [];
  String(text ?? "")
    .split("\n")
    .forEach((line, li) => {
      line
        .split(/\s+/)
        .filter(Boolean)
        .forEach((w, wi) => {
          words.push(w);
          breaks.push(li > 0 && wi === 0);
        });
    });
  return { words, breaks };
}

/** Lowercase, no accents, no punctuation: "¡Diseño!" → "diseno". */
export function normalizeWord(word: string): string {
  return word
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "");
}

/**
 * Marks the words that belong to a highlighted word or phrase (phrases match consecutive words,
 * every occurrence). Returns, per word, the number of its highlight group (-1 = not highlighted);
 * consecutive highlighted words share a group.
 */
export function matchHighlights(words: string[], highlight: string[]): number[] {
  const norm = words.map(normalizeWord);
  const marked = norm.map(() => false);
  (highlight ?? []).forEach((h) => {
    const parts = String(h).split(/\s+/).map(normalizeWord).filter(Boolean);
    if (parts.length === 0) return;
    for (let i = 0; i + parts.length <= norm.length; i++) {
      if (parts.every((p, k) => norm[i + k] === p)) {
        for (let k = 0; k < parts.length; k++) marked[i + k] = true;
      }
    }
  });
  let group = -1;
  return marked.map((m, i) => {
    if (!m) return -1;
    if (i === 0 || !marked[i - 1]) group++;
    return group;
  });
}

export type WordLayoutInput = {
  words: string[];
  breaks?: boolean[];
  font: TextFont;
  /** Extra width per word, in em (padding of a block behind it, for example). */
  extraEm?: number[];
} & Omit<FitOptions, "forced">;

export type WordLayout = {
  size: number;
  lines: Line[];
  /** Width of each word in px at `size` (extra included). */
  widths: number[];
  /** Width of a space in px at `size`. */
  space: number;
};

/** Measures the words and fits them in the box: font size + lines. */
export function computeWordLayout(input: WordLayoutInput, ready: boolean): WordLayout {
  const { words, breaks, font, extraEm, ...fit } = input;
  const widths100 = words.map((w, i) => textWidth100(w, font, ready) + (extraEm?.[i] ?? 0) * 100);
  const space100 = textWidth100(" ", font, ready);
  const forced = new Set<number>();
  breaks?.forEach((b, i) => b && forced.add(i));
  const { size, lines } = fitLines(widths100, space100, { ...fit, forced });
  return { size, lines, widths: widths100.map((w) => (w * size) / 100), space: (space100 * size) / 100 };
}

/** `computeWordLayout`, waiting for the fonts and memoized. */
export function useWordLayout(input: WordLayoutInput): WordLayout {
  const ready = useFontsReady();
  const key = JSON.stringify({ ...input, ready });
  // `key` holds every input.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => computeWordLayout(input, ready), [key]);
}

/** 0 → 1, clamped. */
export function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}
