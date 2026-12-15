import { TransitionSeries, type TransitionPresentation, type TransitionPresentationComponentProps, type TransitionTiming } from "@remotion/transitions";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { continueRender, delayRender, random, useVideoConfig } from "remotion";
import { DemoScene } from "../../demo";
import { luminance, Sfx, type Palette, type SfxName } from "../../system";

/**
 * Shared helpers for Clapy transitions.
 *
 * Every transition is a custom @remotion/transitions presentation. TransitionSeries renders the
 * exiting scene first and the entering scene after it, so the ENTERING side is on top: overlay
 * graphics (blocks, bars, rings) live in the entering presentation, after its scene, and cover both.
 * The entering presentation also stays mounted (at progress 1) for the rest of its scene, so it is
 * where the sound effects go (frame 0 = first frame of the transition).
 */

export type Point = { x: number; y: number };
export type Direction = "left" | "right" | "up" | "down";
export type PresentationProps<P extends Record<string, unknown>> = TransitionPresentationComponentProps<P>;
export type Side = PresentationProps<Record<string, unknown>>["presentationDirection"];

// ---------------------------------------------------------------------------------------------
// Math

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of `p` between `a` and `b` (0 → 1, clamped), with an optional easing curve. */
export function seg(p: number, a: number, b: number, ease: (t: number) => number = (t) => t): number {
  return ease(clamp((p - a) / Math.max(1e-6, b - a)));
}
/** A 0 → 1 → 0 bump between `a` and `b` (peak in the middle). */
export function bump(p: number, a: number, b: number): number {
  const t = seg(p, a, b);
  return Math.sin(t * Math.PI);
}
/** Deterministic random number in [0, 1) for any list of keys (Remotion's `random`). */
export const rnd = (...keys: Array<number | string>) => random(keys.join(":"));
/** Rounds a size to an odd number of pixels (≥ 3), so a block has a center pixel. */
export const oddPx = (v: number) => Math.max(3, 2 * Math.round((v - 1) / 2) + 1);
/** Distance from a point to the farthest corner of the frame. */
export function farthestCorner(x: number, y: number, w: number, h: number): number {
  return Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y));
}
/** Unit vector of a direction of movement. */
export function dirVector(d: Direction): { x: number; y: number } {
  return d === "left" ? { x: -1, y: 0 } : d === "right" ? { x: 1, y: 0 } : d === "up" ? { x: 0, y: -1 } : { x: 0, y: 1 };
}
/** Rounds to one decimal, to keep clip paths short. */
export const r1 = (v: number) => Math.round(v * 10) / 10;

/** A list of rectangles [x, y, w, h] as one path (union), for `clip-path: path(...)`. */
export function rectsPath(rects: Array<[number, number, number, number]>): string {
  let d = "";
  for (const [x, y, w, h] of rects) d += `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}z`;
  return d;
}
/** A list of points as a CSS polygon. */
export function polygonCss(points: Array<[number, number]>): string {
  return `polygon(${points.map(([x, y]) => `${r1(x)}px ${r1(y)}px`).join(", ")})`;
}
/** Clip path that hides everything. */
export const CLIP_NONE = "polygon(0px 0px, 0px 0px, 0px 0px)";

// ---------------------------------------------------------------------------------------------
// Palette

/** Colors for blocks and particles: accents + ink (+ paper as "holes"). Duo palettes: ink and paper. */
export function blockColors(p: Palette): string[] {
  return p.kind === "duo" ? [p.ink, p.ink, p.paper] : [...p.accents, p.ink, p.paper];
}
/** The brighter of paper and ink. */
export function brightest(p: Palette): string {
  return luminance(p.paper) > luminance(p.ink) ? p.paper : p.ink;
}
/** The darker of paper and ink. */
export function darkest(p: Palette): string {
  return luminance(p.paper) > luminance(p.ink) ? p.ink : p.paper;
}
/** True when the background is dark, so a soft glow reads as light. */
export function darkPaper(p: Palette): boolean {
  return luminance(p.paper) < 0.2;
}
/** A palette color (`#rrggbb`) as [r, g, b] from 0 to 1, for SVG filter tables. */
export function rgb01(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Linear-light RGB (0–1) of a `#rrggbb` color. */
function lin01(hex: string): [number, number, number] {
  const [r, g, b] = rgb01(hex).map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return [r, g, b];
}

/**
 * Luminance range where the duotone filter switches from its dark to its light color, centered
 * halfway between the palette's paper and ink: the same split `onColor` uses to pick text colors,
 * so a figure and its background always land on opposite sides. Duo palettes get a soft range
 * (smooth anti-aliased edges); multi palettes a narrow one, so accents snap to one side instead of
 * turning into muddy blends.
 */
export function duoRamp(p: Palette): [number, number] {
  const a = luminance(p.paper);
  const b = luminance(p.ink);
  const mid = (a + b) / 2;
  const half = (Math.abs(b - a) / 2) * (p.kind === "duo" ? 0.5 : 0.12);
  return [mid - half, mid + half];
}

/**
 * Filter primitives that turn the input into a hard two-color print (exact palette colors): pixels
 * with a luminance under `ramp[0]` (see duoRamp) take `dark`, those over `ramp[1]` take `light`,
 * and the few in between (anti-aliased edges) blend. Alpha is forced to 1. `input`/`result` name
 * the primitives. Works in linear light internally, whatever the filter's color space.
 */
export function DuotonePrimitives({
  input,
  result,
  dark,
  light,
  ramp = [0.18, 0.22],
}: {
  input: string;
  result: string;
  dark: string;
  light: string;
  ramp?: [number, number];
}) {
  const d = lin01(dark);
  const l = lin01(light);
  const N = 129;
  const [lo, hi] = ramp;
  const table = (c: 0 | 1 | 2) =>
    Array.from({ length: N }, (_, i) => {
      const f = clamp((i / (N - 1) - lo) / Math.max(1e-3, hi - lo));
      return r1e4(d[c] + (l[c] - d[c]) * f);
    }).join(" ");
  return (
    <>
      <feColorMatrix
        in={input}
        type="matrix"
        colorInterpolationFilters="linearRGB"
        values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
        result={`${result}-gray`}
      />
      <feComponentTransfer in={`${result}-gray`} colorInterpolationFilters="linearRGB" result={result}>
        <feFuncR type="table" tableValues={table(0)} />
        <feFuncG type="table" tableValues={table(1)} />
        <feFuncB type="table" tableValues={table(2)} />
        <feFuncA type="discrete" tableValues="1 1" />
      </feComponentTransfer>
    </>
  );
}

const r1e4 = (v: number) => Math.round(v * 1e4) / 1e4;

// ---------------------------------------------------------------------------------------------
// Ids, canvas

/** A unique id that is safe inside `url(#...)`. */
export function useSafeId(prefix: string): string {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

/** A canvas the size of the frame, redrawn whenever `deps` change. */
export function useCanvas(draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    draw(ctx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

export const FILL: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

// ---------------------------------------------------------------------------------------------
// Pixelate filter (SVG). Every pixel reads the color at the center of its block, through a
// displacement map made of one sawtooth "ramp" tile repeated over the frame. It is cheap (no blur, no
// morphology), so it also works in 4K. The tile is an SVG gradient in a data URL: red falls from left
// to right, green from top to bottom (displacement data, not visible colors).

const RAMP_URL = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" preserveAspectRatio="none">' +
    '<defs><linearGradient id="x" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="rgb(255,0,0)"/><stop offset="1" stop-color="rgb(0,0,0)"/></linearGradient>' +
    '<linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgb(0,255,0)"/><stop offset="1" stop-color="rgb(0,0,0)"/></linearGradient></defs>' +
    '<rect width="64" height="64" fill="url(#x)"/><rect width="64" height="64" fill="url(#y)" style="mix-blend-mode:screen"/></svg>',
)}`;

const imageLoads = new Map<string, Promise<void>>();
/** Decodes an image URL once per page (errors count as loaded, so a render never hangs). */
function loadImage(url: string): Promise<void> {
  let job = imageLoads.get(url);
  if (!job) {
    job = new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = url;
    });
    imageLoads.set(url, job);
  }
  return job;
}

/** Holds the render until `url` (an feImage source) is decoded. */
export function useImageReady(url: string) {
  const [handle] = useState(() => delayRender(`Clapy: filter image`));
  useEffect(() => {
    let done = false;
    loadImage(url).then(() => {
      if (!done) continueRender(handle);
      done = true;
    });
    return () => {
      if (!done) continueRender(handle);
      done = true;
    };
  }, [handle, url]);
}

/** Holds the render until the pixelate ramp image is decoded (once per page). */
export function usePixelateReady() {
  useImageReady(RAMP_URL);
}

/** Origin of a block grid so that every block center falls inside the frame (no empty edge). */
export function gridOrigin(size: number, cell: number): number {
  const rest = size % cell;
  return rest === 0 ? 0 : -Math.floor((cell - rest) / 2);
}

/** `<filter>` that pixelates an element into `cell`-px blocks (cell: odd integer). */
export function PixelateFilter({ id, cell, width, height }: { id: string; cell: number; width: number; height: number }) {
  // The tile must start on a whole pixel inside the filter region; feTile repeats it both ways.
  const ox = gridOrigin(width, cell);
  const oy = gridOrigin(height, cell);
  const tx = ox < 0 ? ox + cell : ox;
  const ty = oy < 0 ? oy + cell : oy;
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feImage href={RAMP_URL} x={tx} y={ty} width={cell} height={cell} preserveAspectRatio="none" result="ramp" />
      <feTile in="ramp" result="map" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale={cell} xChannelSelector="R" yChannelSelector="G" result="blocks" />
      {/* When the render is scaled (docs previews, players), an edge block can sample outside the
          element and come out transparent: the sharp source shows there instead of a gap. */}
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="blocks" />
      </feMerge>
    </filter>
  );
}

/** An invisible <svg> that only holds filter definitions. */
export function FilterDefs({ children }: { children: ReactNode }) {
  return (
    <svg width={0} height={0} style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} aria-hidden>
      <defs>{children}</defs>
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------
// Zoom blur (SVG). Several copies of the element, each magnified a little more around a center,
// averaged together. The magnification comes from a displacement map: one full-frame image where
// red grows left to right and green top to bottom, both 0.5 at the center. Same cost profile as the
// pixelate filter (no blur kernels), and it never duplicates the scene's React tree (or its audio).

/** Displacement map for a zoom blur around (cx, cy); `reach` must be ≥ the distance to every edge. */
export function zoomRampUrl(width: number, height: number, cx: number, cy: number, reach: number): string {
  const w = Math.round(width);
  const h = Math.round(height);
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">` +
      `<defs><linearGradient id="x" gradientUnits="userSpaceOnUse" x1="${r1(cx - reach)}" y1="0" x2="${r1(cx + reach)}" y2="0"><stop offset="0" stop-color="rgb(0,0,0)"/><stop offset="1" stop-color="rgb(255,0,0)"/></linearGradient>` +
      `<linearGradient id="y" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(cy - reach)}" x2="0" y2="${r1(cy + reach)}"><stop offset="0" stop-color="rgb(0,0,0)"/><stop offset="1" stop-color="rgb(0,255,0)"/></linearGradient></defs>` +
      `<rect width="${w}" height="${h}" fill="url(#x)"/><rect width="${w}" height="${h}" fill="url(#y)" style="mix-blend-mode:screen"/></svg>`,
  )}`;
}

/**
 * `<filter>` that blurs an element radially: `copies` versions magnified from 1 up to `magnify`
 * around the center of the ramp (`url` from zoomRampUrl with the same `reach`), averaged.
 * Every copy is taken from the source and folded into a running average: a chain, not a tree.
 * (Copies of copies would reuse intermediate results, and Chrome recomputes those at 4K: much slower.)
 */
export function ZoomBlurFilter({
  id,
  url,
  width,
  height,
  reach,
  magnify,
  copies = 8,
}: {
  id: string;
  url: string;
  width: number;
  height: number;
  reach: number;
  magnify: number;
  copies?: number;
}) {
  const n = Math.max(2, Math.round(copies));
  // Sampling point = P + scale * (P - C) / (2 * reach); a magnified copy needs it closer to C.
  const full = 2 * reach * (1 / Math.max(1, magnify) - 1);
  const nodes: ReactNode[] = [];
  for (let i = 1; i < n; i++) {
    nodes.push(
      <feDisplacementMap key={`d${i}`} in="SourceGraphic" in2="zmap" scale={r1((full * i) / (n - 1))} xChannelSelector="R" yChannelSelector="G" result={`z${i}`} />,
      <feComposite
        key={`c${i}`}
        operator="arithmetic"
        in={i === 1 ? "SourceGraphic" : `a${i - 1}`}
        in2={`z${i}`}
        k2={i / (i + 1)}
        k3={1 / (i + 1)}
        result={`a${i}`}
      />,
    );
  }
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feImage href={url} x={0} y={0} width={Math.round(width)} height={Math.round(height)} preserveAspectRatio="none" result="zmap" />
      {nodes}
    </filter>
  );
}

// ---------------------------------------------------------------------------------------------
// Sound

export type Cue = { name: SfxName; at: number; volume?: number };

/** Plays the transition's sound effects once, from the entering side (frame 0 = start of the transition). */
export function TransitionSfx({ side, enabled, cues }: { side: Side; enabled: boolean; cues: Cue[] }) {
  if (!enabled || side !== "entering") return null;
  return (
    <>
      {cues.map((c, i) => (
        <Sfx key={`${c.name}-${i}`} name={c.name} at={Math.round(c.at)} volume={c.volume ?? 0.8} />
      ))}
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Demo

export const DEMO_TOTAL = 90;

/** Start and length of the transition inside the catalog demo (scene A → transition → scene B, 3 s). */
export function demoWindow(transitionFrames: number, total = DEMO_TOTAL) {
  const a = Math.ceil((total + transitionFrames) / 2);
  const start = a - transitionFrames;
  return { a, b: total + transitionFrames - a, start, mid: start + Math.round(transitionFrames / 2) };
}

/** Catalog demo of a transition: scene A → transition → scene B, about 3 seconds. */
export function TransitionDemo<P extends Record<string, unknown>>({
  presentation,
  timing,
}: {
  presentation: TransitionPresentation<P>;
  timing: TransitionTiming;
}) {
  const { fps } = useVideoConfig();
  const { a, b } = demoWindow(timing.getDurationInFrames({ fps }));
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={a}>
        <DemoScene label="A" variant={0} title="Escena uno" />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={presentation} timing={timing} />
      <TransitionSeries.Sequence durationInFrames={b}>
        <DemoScene label="B" variant={1} title="Escena dos" />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
}

/** Five frames across the transition window, for the docs strip. */
export function demoTimeline(transitionFrames: number, from = 0.15, to = 0.85): number[] {
  const { start } = demoWindow(transitionFrames);
  return [0, 1, 2, 3, 4].map((k) => start + Math.round(lerp(from, to, k / 4) * transitionFrames));
}

