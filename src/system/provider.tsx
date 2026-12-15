import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useVideoConfig } from "remotion";
import { FONT } from "./fonts";
import { getPalette, type Palette, type PaletteId } from "./palettes";
import { closestPreset, PRESETS, type PresetId } from "./presets";

type ClapyContextValue = { presetId: PresetId; palette: Palette };

const ClapyContext = createContext<ClapyContextValue | null>(null);

/** Sets the preset (size + safe area) and the palette for everything inside. */
export function ClapyProvider({
  preset = "yt-1080p",
  palette = "amarillo-negro",
  invert = false,
  children,
}: {
  preset?: PresetId;
  palette?: PaletteId;
  invert?: boolean;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ presetId: preset, palette: getPalette(palette, invert) }), [preset, palette, invert]);
  return <ClapyContext.Provider value={value}>{children}</ClapyContext.Provider>;
}

export type Orientation = "landscape" | "portrait" | "square";

/**
 * Everything an element needs to adapt to any resolution:
 * - `u`: the scale unit (and `ut`, the same for type: a bit bigger in portrait). 1u = 1px when the short side is 1080px (Full HD, vertical Full HD,
 *   square). In 4K 1u = 2px, in 720p 1u ≈ 0.67px. Size everything in `u`.
 * - `safe` / `box`: the safe area in px, and the rectangle inside it.
 * - `orientation`: change the layout (e.g. stack instead of side by side) in portrait.
 * - `palette`, `font`.
 */
export function useClapy() {
  const config = useVideoConfig();
  const ctx = useContext(ClapyContext);
  const { width, height } = config;
  const preset = PRESETS[ctx?.presetId ?? closestPreset(width, height)];
  const palette = ctx?.palette ?? getPalette("amarillo-negro");
  const vmin = Math.min(width, height);
  const vmax = Math.max(width, height);
  const u = vmin / 1080;
  const aspect = width / height;
  const orientation: Orientation = aspect > 1.05 ? "landscape" : aspect < 0.95 ? "portrait" : "square";
  const safe = {
    top: preset.safe.top * height,
    right: preset.safe.right * width,
    bottom: preset.safe.bottom * height,
    left: preset.safe.left * width,
  };
  const box = {
    x: safe.left,
    y: safe.top,
    width: width - safe.left - safe.right,
    height: height - safe.top - safe.bottom,
  };
  // Text reads smaller on a phone held upright: give type a little more room off the landscape.
  const ut = u * (orientation === "portrait" ? 1.25 : orientation === "square" ? 1.1 : 1);
  return {
    ...config,
    preset,
    palette,
    font: FONT,
    u,
    /** Unit for type: like `u`, but 25 % bigger in portrait and 10 % in square. */
    ut,
    vmin,
    vmax,
    aspect,
    orientation,
    isPortrait: orientation === "portrait",
    isLandscape: orientation === "landscape",
    isSquare: orientation === "square",
    safe,
    box,
    /** Size in units → px. */
    px: (n: number) => n * u,
  };
}

export type ClapyLayout = ReturnType<typeof useClapy>;
