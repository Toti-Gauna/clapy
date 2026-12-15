import { useEffect, useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";
import { useDelayRender } from "remotion";
import { alpha, useClapy, type Palette } from "../../system";
import { breakLines, computeWordLayout, textWidth100, tokenize, useFontsReady, type TextFont } from "../text/_shared";

/**
 * Shared helpers for the overlays: line icons drawn on with a stroke, the glass backing and
 * corner placement inside the safe area.
 */

export type IconName =
  | "check"
  | "info"
  | "bell"
  | "star"
  | "bolt"
  | "heart"
  | "play"
  | "link"
  | "pin"
  | "at"
  | "chat"
  | "camera"
  | "globe"
  | "music"
  | "user"
  | "arrow-up"
  | "arrow-down";

/** A circle as a path that starts at the top and runs clockwise (so it draws like a pen). */
const circle = (cx: number, cy: number, r: number) => `M ${cx} ${cy - r} a ${r} ${r} 0 1 1 0 ${2 * r} a ${r} ${r} 0 1 1 0 ${-2 * r}`;

const starPath = (() => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? 9.6 : 4.3;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${(12 + Math.cos(a) * r).toFixed(2)} ${(12.6 + Math.sin(a) * r).toFixed(2)}`;
  });
  return `M ${pts.join(" L ")} Z`;
})();

/** Line icons in a 24×24 box, drawn with a round stroke. Each one is a list of strokes. */
export const ICONS: Record<IconName, string[]> = {
  check: [circle(12, 12, 9.4), "M7.7 12.4 L10.7 15.4 L16.5 9.2"],
  info: [circle(12, 12, 9.4), "M12 11.2 V16.8", "M12 7.6 V7.7"],
  bell: ["M5.2 16.6 H18.8 L17.2 14.4 V10.6 A5.2 5.2 0 0 0 6.8 10.6 V14.4 Z", "M10 19.6 A2.1 2.1 0 0 0 14 19.6", "M12 3.4 V5.3"],
  star: [starPath],
  bolt: ["M13.4 2.6 L5.4 13.4 H11.3 L10.1 21.4 L18.4 10.6 H12.5 Z"],
  heart: ["M12 20 C12 20 4.4 15.4 4.4 9.8 A4.3 4.3 0 0 1 12 7.3 A4.3 4.3 0 0 1 19.6 9.8 C19.6 15.4 12 20 12 20 Z"],
  play: [circle(12, 12, 9.4), "M10.2 8.6 V15.4 L15.8 12 Z"],
  link: ["M10.3 13.7 A3.9 3.9 0 0 0 15.8 13.7 L18.6 10.9 A3.9 3.9 0 0 0 13.1 5.4 L11.8 6.7", "M13.7 10.3 A3.9 3.9 0 0 0 8.2 10.3 L5.4 13.1 A3.9 3.9 0 0 0 10.9 18.6 L12.2 17.3"],
  pin: ["M12 21.2 C12 21.2 5.4 15 5.4 10 A6.6 6.6 0 0 1 18.6 10 C18.6 15 12 21.2 12 21.2 Z", circle(12, 10, 2.4)],
  at: [circle(12, 12, 3.6), "M15.6 12 V13.4 A2.6 2.6 0 0 0 20.8 13.4 V12 A8.8 8.8 0 1 0 17.4 18.9"],
  chat: ["M4.6 5.4 H19.4 A1.6 1.6 0 0 1 21 7 V15.4 A1.6 1.6 0 0 1 19.4 17 H10 L5.6 20.6 V17 H4.6 A1.6 1.6 0 0 1 3 15.4 V7 A1.6 1.6 0 0 1 4.6 5.4 Z"],
  camera: ["M3.5 8.6 A1.6 1.6 0 0 1 5.1 7 H7.7 L9.3 4.6 H14.7 L16.3 7 H18.9 A1.6 1.6 0 0 1 20.5 8.6 V17.9 A1.6 1.6 0 0 1 18.9 19.5 H5.1 A1.6 1.6 0 0 1 3.5 17.9 Z", circle(12, 13, 3.6)],
  globe: [circle(12, 12, 9.2), "M2.8 12 H21.2", "M12 2.8 C14.6 5.3 15.9 8.4 15.9 12 C15.9 15.6 14.6 18.7 12 21.2 C9.4 18.7 8.1 15.6 8.1 12 C8.1 8.4 9.4 5.3 12 2.8 Z"],
  music: ["M9 17.5 V5.8 L19 3.5 V15.2", circle(6.6, 17.5, 2.4), circle(16.6, 15.2, 2.4)],
  user: [circle(12, 8.2, 3.8), "M4.6 20.4 A7.4 7.4 0 0 1 19.4 20.4"],
  "arrow-up": ["M12 19.4 V4.8", "M5.9 10.9 L12 4.8 L18.1 10.9"],
  "arrow-down": ["M12 4.6 V19.2", "M5.9 13.1 L12 19.2 L18.1 13.1"],
};

export const ICON_NAMES = Object.keys(ICONS) as IconName[];

/** An icon whose strokes draw on as `progress` goes from 0 to 1 (one after the other, overlapping). */
export function DrawIcon({
  name,
  size,
  color,
  progress = 1,
  stroke = 2.2,
}: {
  name: IconName;
  size: number;
  color: string;
  progress?: number;
  stroke?: number;
}) {
  const paths = ICONS[name] ?? ICONS.info;
  const n = paths.length;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "block", overflow: "visible", flexShrink: 0 }}
    >
      {paths.map((d, i) => {
        const local = Math.max(0, Math.min(1, (progress - i / (n + 1)) / (2 / (n + 1))));
        return (
          <path
            key={i}
            d={d}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - local}
            opacity={local > 0.001 ? 1 : 0}
          />
        );
      })}
    </svg>
  );
}

/** Frosted backing for small overlays (backdrop blur: keep it on small elements). */
export function glass(palette: Palette, u: number, strength = 0.62): CSSProperties {
  return {
    backgroundColor: alpha(palette.paper, strength),
    backdropFilter: `blur(${20 * u}px) saturate(1.4)`,
    WebkitBackdropFilter: `blur(${20 * u}px) saturate(1.4)`,
    border: `${Math.max(1, 1.5 * u)}px solid ${alpha(palette.ink, 0.22)}`,
  };
}

export type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

/** Absolute position at a corner of the safe area. */
export function cornerStyle(corner: Corner, safe: { top: number; right: number; bottom: number; left: number }): CSSProperties {
  const top = corner.startsWith("top");
  const left = corner.endsWith("left");
  return {
    position: "absolute",
    [top ? "top" : "bottom"]: top ? safe.top : safe.bottom,
    [left ? "left" : "right"]: left ? safe.left : safe.right,
  };
}

/** Initials of a name, for avatar circles ("Martina Sol" → "MS"). */
export function initials(name: string): string {
  const parts = String(name ?? "")
    .replace(/^@/, "")
    .split(/\s+/)
    .filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? "?").slice(0, 2)).toUpperCase();
}

/**
 * Word-wraps `text` at `size` px into at most `maxLines` lines no wider than `maxWidth`.
 * When it does not fit, the last line keeps the rest of the text (render it with an ellipsis).
 * `width` is the widest line, so boxes can hug their text.
 */
export function wrapText(
  text: string,
  f: TextFont,
  size: number,
  maxWidth: number,
  ready: boolean,
  maxLines = 2,
): { lines: string[]; width: number } {
  const words = String(text ?? "")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return { lines: [], width: 0 };
  const k = size / 100;
  const widths = words.map((w) => textWidth100(w, f, ready) * k);
  const broken = breakLines(widths, textWidth100(" ", f, ready) * k, maxWidth);
  const lines = broken.map((l) => l.items.map((i) => words[i]).join(" "));
  const width = Math.min(maxWidth, Math.max(...broken.map((l) => l.width)));
  if (lines.length <= maxLines) return { lines, width };
  return { lines: [...lines.slice(0, maxLines - 1), lines.slice(maxLines - 1).join(" ")], width: maxWidth };
}

/** Style for one pre-wrapped line: never wraps again, cuts with an ellipsis if it must. */
export const LINE: CSSProperties = { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" };

/**
 * Biggest size (up to `maxSize`) at which `text` fits in `maxLines` lines of `maxWidth` px.
 * Returns the size, the lines and the width of the widest one.
 */
export function fitText(
  text: string,
  f: TextFont,
  o: { maxWidth: number; maxSize: number; maxLines?: number; minSize?: number; balance?: boolean },
  ready: boolean,
): { size: number; lines: string[]; width: number } {
  const { words, breaks } = tokenize(text);
  if (words.length === 0) return { size: o.maxSize, lines: [], width: 0 };
  const lay = computeWordLayout(
    {
      words,
      breaks,
      font: f,
      maxWidth: o.maxWidth,
      maxHeight: Infinity,
      lineHeight: 1,
      maxSize: o.maxSize,
      minSize: o.minSize,
      maxLines: o.maxLines ?? 2,
      balance: o.balance,
    },
    ready,
  );
  return {
    size: lay.size,
    lines: lay.lines.map((l) => l.items.map((i) => words[i]).join(" ")),
    width: Math.max(...lay.lines.map((l) => l.width)),
  };
}

/** A rectangle in fractions of the frame (0 to 1); x and y are its top left corner. */
export type FrameRect = { x: number; y: number; w: number; h: number };

export const sameRect = (a: FrameRect | undefined, b: FrameRect) =>
  !!a && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

/**
 * For catalog demos only: finds an element of a demo stand-in inside `root` (FakeScreen's "Abrir"
 * button is ".fs-open") and returns its box in fractions of the frame, so the demo keeps pointing
 * at it whatever layout the preset gives the stand-in. Null when it is not there (for example in a
 * transparent export, where the stand-ins render nothing).
 */
export function useDemoAnchor(root: RefObject<HTMLElement | null>, selector: string): FrameRect | null {
  const { width, height } = useClapy();
  const ready = useFontsReady();
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender(`Clapy: midiendo ${selector} para la demo`));
  const [measured, setMeasured] = useState<{ key: string; rect: FrameRect | null } | null>(null);
  const key = `${width}x${height}`;
  useLayoutEffect(() => {
    if (!ready) return;
    const el = root.current;
    if (!el) {
      setMeasured({ key, rect: null });
      return;
    }
    // Remotion can mount the composition in a zero-size container first: wait until it has a size.
    const started = Date.now();
    let raf = 0;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) {
        if (Date.now() - started < 4000) raf = requestAnimationFrame(measure);
        else setMeasured({ key, rect: null });
        return;
      }
      const b = el.querySelector(selector)?.getBoundingClientRect();
      const rect =
        b && b.width > 0 && b.height > 0
          ? { x: (b.left - r.left) / r.width, y: (b.top - r.top) / r.height, w: b.width / r.width, h: b.height / r.height }
          : null;
      setMeasured({ key, rect });
    };
    measure();
    return () => cancelAnimationFrame(raf);
  }, [ready, root, selector, key]);
  const done = measured !== null;
  useEffect(() => {
    if (done) continueRender(handle);
  }, [done, handle, continueRender]);
  useEffect(() => () => continueRender(handle), [handle, continueRender]);
  return measured?.rect ?? null;
}
