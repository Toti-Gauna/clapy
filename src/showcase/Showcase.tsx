import { AbsoluteFill } from "remotion";
import { getEntry } from "../registry";
import { getPalette, type PaletteId } from "../system/palettes";
import type { PresetId } from "../system/presets";
import { ClapyProvider } from "../system/provider";

export type ShowcaseProps = {
  entryId: string;
  preset: PresetId;
  palette: PaletteId;
  invert: boolean;
  /** Overrides for the element's own props. */
  props: Record<string, unknown>;
};

/** Renders one catalog element inside the chosen preset and palette. */
export function Showcase({ entryId, preset, palette, invert, props }: ShowcaseProps) {
  const entry = getEntry(entryId);
  const Element = entry.component;
  const p = getPalette(palette, invert);
  return (
    <ClapyProvider preset={preset} palette={palette} invert={invert}>
      <AbsoluteFill style={{ backgroundColor: p.paper }}>
        <Element {...entry.defaultProps} {...props} />
      </AbsoluteFill>
    </ClapyProvider>
  );
}
