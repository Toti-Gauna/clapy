import { useId, useLayoutEffect, useRef, type CSSProperties } from "react";
import { random, useCurrentFrame } from "remotion";
import { EASE, luminance, progress, useClapy, type Palette } from "../../system";

/**
 * Shared helpers for the backgrounds. Every background:
 * - paints its own `paper`, so it can go first in any scene;
 * - moves forever without a seam (constant loops or slow noise drift), whatever the length;
 * - has an `intensity` (0 to 1) that keeps it calm behind text.
 */

/** True when the background is darker than the figure color (light figures on a dark ground). */
export function isDarkPaper(p: Palette): boolean {
  return luminance(p.paper) < luminance(p.ink);
}

/** Blend mode that adds light on dark paper and adds ink on light paper. */
export function glowBlend(p: Palette): CSSProperties["mixBlendMode"] {
  return isDarkPaper(p) ? "screen" : "multiply";
}

/** A unique id that is safe inside `url(#...)`. */
export function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Positive modulo (also for negative numbers). */
export function mod(v: number, m: number): number {
  return ((v % m) + m) % m;
}

/** `#rrggbb` → [r, g, b] (0–255), to blend palette colors by hand in a canvas. */
export function rgbOf(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Smooth 0 → 1 between `a` and `b` (GLSL smoothstep). */
export function smoothstep(a: number, b: number, v: number): number {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * A canvas the size of the frame, redrawn on every frame before the screenshot.
 * Use it for dense grids (hundreds or thousands of dots) instead of DOM nodes.
 */
export function FrameCanvas({
  width,
  height,
  draw,
  style,
}: {
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
    draw(ctx, width, height);
  });
  return (
    <canvas
      ref={ref}
      width={Math.max(1, Math.round(width))}
      height={Math.max(1, Math.round(height))}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", ...style }}
    />
  );
}

export type GrainMode = "duo" | "ink" | "paper";

/**
 * Film grain in the palette colors: SVG feTurbulence reseeded every `refresh` frames.
 * It is computed on a small seamless tile (stitchTiles) that repeats over the frame with a random
 * offset per frame, so it stays cheap even in 4K.
 */
export function Grain({
  opacity,
  size = 1,
  refresh = 1,
  seed = 0,
  mode = "duo",
}: {
  opacity: number;
  /** Grain size: 1 = fine film grain, 2 = coarser. */
  size?: number;
  /** New grain every N frames (1 = every frame, 2 = "on twos"). */
  refresh?: number;
  seed?: number;
  mode?: GrainMode;
}) {
  const frame = useCurrentFrame();
  const { u, width, height, palette } = useClapy();
  const id = useSvgId("grain");
  if (opacity <= 0) return null;
  const step = Math.floor(frame / Math.max(1, Math.round(refresh)));
  const tile = Math.max(96, Math.round(240 * u));
  const grainPx = Math.max(0.6, 1.25 * u * Math.max(0.25, size));
  const freq = 1 / grainPx;
  const ox = Math.round(random(`grain-x-${seed}-${step}`) * tile);
  const oy = Math.round(random(`grain-y-${seed}-${step}`) * tile);
  const showInk = mode !== "paper";
  const showPaper = mode !== "ink";
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0, opacity: clamp(opacity, 0, 1), pointerEvents: "none" }}
    >
      <defs>
        <filter id={`${id}-f`} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={freq}
            numOctaves={2}
            seed={(seed * 131 + step) % 100000}
            stitchTiles="stitch"
            result="n"
          />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.2 0 0 0 -2.2" result="aInk" />
          <feFlood floodColor={palette.ink} result="cInk" />
          <feComposite in="cInk" in2="aInk" operator="in" result="gInk" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -4.2 0 0 2" result="aPaper" />
          <feFlood floodColor={palette.paper} result="cPaper" />
          <feComposite in="cPaper" in2="aPaper" operator="in" result="gPaper" />
          <feMerge>
            {showPaper && <feMergeNode in="gPaper" />}
            {showInk && <feMergeNode in="gInk" />}
          </feMerge>
        </filter>
        <pattern
          id={`${id}-p`}
          patternUnits="userSpaceOnUse"
          width={tile}
          height={tile}
          patternTransform={`translate(${ox} ${oy})`}
        >
          <rect width={tile} height={tile} fill="black" filter={`url(#${id}-f)`} />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#${id}-p)`} />
    </svg>
  );
}

/**
 * Showcase title ("Fondo · Aura"): proves the background works behind text.
 * Centered in the safe area, sized to fit any orientation.
 */
export function BgTitle({
  name,
  kicker = "Fondo",
  color,
  anchor = 0.5,
}: {
  name: string;
  kicker?: string;
  color?: string;
  /** Vertical position of the title center inside the safe area: 0 top, 0.5 middle, 1 bottom. */
  anchor?: number;
}) {
  const frame = useCurrentFrame();
  const { u, ut, box, palette, font } = useClapy();
  const t = progress(frame, 0, 20, EASE.out);
  // Unbounded is wide (~0.8 em per letter): keep the name inside the box width.
  const size = Math.min(88 * ut, (box.width * 0.86) / Math.max(4, name.length * 0.82));
  const kickerSize = 20 * ut;
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y + box.height * anchor,
        width: box.width,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 22 * ut,
        color: color ?? palette.ink,
        opacity: t,
        transform: `translateY(calc(-50% + ${(1 - t) * 26 * u}px))`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16 * ut,
          fontFamily: font.mono,
          fontWeight: 700,
          fontSize: kickerSize,
          letterSpacing: "0.42em",
          textTransform: "uppercase",
        }}
      >
        <div style={{ width: 9 * ut, height: 9 * ut, backgroundColor: "currentColor" }} />
        {/* Cancel the trailing letter-spacing so both squares sit at the same distance. */}
        <span style={{ marginRight: "-0.42em" }}>{kicker}</span>
        <div style={{ width: 9 * ut, height: 9 * ut, backgroundColor: "currentColor" }} />
      </div>
      <div
        style={{
          fontFamily: font.display,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: "-0.02em",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        {name}
      </div>
    </div>
  );
}
